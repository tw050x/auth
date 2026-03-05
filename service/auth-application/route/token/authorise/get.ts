import { default as Cookies } from "cookies";
import { default as cors } from "cors";
import { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { sign, verify } from "jsonwebtoken";
import { ObjectId } from "mongodb";
import { default as zod, ZodError } from "zod";
import { default as isAllowedDomain } from '../../../helper/is-allowed-domain';
import { default as isAllowedOrigin } from '../../../helper/is-allowed-origins';
import { default as configuration } from "../../../configuration";
import { clearTokenAccessCookie, clearTokenIdentityCookie, setTokenAccessCookie } from "../../../cookie";
import { db } from "../../../database";
import { decrypt } from "../../../encryption";
import { default as logger } from "../../../logger";
import { default as secret } from "../../../secret";
import { unrecoverableDocumentTemplate } from "../../../template";

const getCredentialsLoginQuerySchema = zod.object({
  state: zod.string().nonempty(),
});

type GetTokenAuthoriseFactory = () => RequestHandler;

/**
 * Handles the GET request for the `/token/authorise` route
 *
 * @param incomingMessage
 * @param serverResponse
 */
export const getTokenAuthorise: GetTokenAuthoriseFactory = () => async (incomingMessage, serverResponse) => {
  logger.debug('get request for /token/authorise');

  // validate the query parameters
  // return an error if the query parameters are invalid
  let urlStateSearchParam;
  try {
    const result = getCredentialsLoginQuerySchema.parse(incomingMessage.query);
    urlStateSearchParam = result.state;
  }
  catch (error) {
    if (error instanceof ZodError) error.errors.forEach((issue) => logger.error('unable to parse incoming message query parameter', { issue }));
    else logger.error('unable to parse incoming message query parameters', { error });
    return void serverResponse.redirect('/credentials/login');
  }

  // decrypt and parse the state parameter
  // return an error if unable to decrypt the state
  let decodedAndDecryptedURLState;
  try {
    decodedAndDecryptedURLState = JSON.parse(decrypt(JSON.parse(urlStateSearchParam)));
  }
  catch (error) {
    logger.error('unable to decrypt and parse url state', { error });
    return void serverResponse.redirect('/credentials/login');
  }

  // ensure that the "allowed_return_url_domains" setting exists
  // return an error if it does not

  const allowedReturnUrlDomains = configuration.authServiceApplicationAllowedReturnUrlDomains.split(',').map((domain) => domain.trim());
  if (Array.isArray(allowedReturnUrlDomains) === false) {
    logger.error('allowed_return_url_domains setting is not an array');
    serverResponse.status(StatusCodes.INTERNAL_SERVER_ERROR);
    return void serverResponse.send(unrecoverableDocumentTemplate());
  }

  // check the return url domain against the allowed return url domains
  // return an error if the return url domain is not allowed
  if (isAllowedDomain(decodedAndDecryptedURLState.return_url, allowedReturnUrlDomains) === false) {
    return void serverResponse.redirect('/credentials/login');
  }

  // ensure that the "cookie__identity_token__name" setting exists
  // return an error if it does not
  const identityTokenCookieName = configuration.cookieIdentityTokenName;
  if (typeof identityTokenCookieName !== 'string') {
    logger.error('missing cookie settings');
    return void serverResponse.send(unrecoverableDocumentTemplate());
  }

  // check if the identity token cookie is set
  // clear auth cookies and redirect to the login page if it is not
  const cookies = new Cookies(incomingMessage, serverResponse);
  const identityTokenCookie = cookies.get(identityTokenCookieName);
  if (identityTokenCookie === undefined) {
    clearTokenAccessCookie(incomingMessage, serverResponse);
    return void serverResponse.redirect('/token/refresh');
  }

  // verify the identity token is valid
  // redirect to the login page if it is not
  let identityTokenPayload;
  try {
    identityTokenPayload = verify(identityTokenCookie, secret.jwtSecretKey);
  }
  catch (error) {
    logger.error('error verifying identity token', { error });
    clearTokenAccessCookie(incomingMessage, serverResponse);
    clearTokenIdentityCookie(incomingMessage, serverResponse);
    if (incomingMessage.headers['hx-request'] === 'true') {
      serverResponse.setHeader('HX-Redirect', '/credentials/login');
      serverResponse.status(StatusCodes.MOVED_TEMPORARILY);
      return void serverResponse.send();
    }
    else return void serverResponse.redirect('/credentials/login');
  }

  // ensure the payload is an object
  // return an error if the payload is not an object
  if (typeof identityTokenPayload === 'string') {
    logger.error('invalid identity token');
    return void serverResponse.send(unrecoverableDocumentTemplate());
  }

  // ensure that the sub claim exists in the identity token
  // return an error if it does not
  if (typeof identityTokenPayload.sub !== 'string') {
    logger.error('missing sub claim in identity token');
    return void serverResponse.send(unrecoverableDocumentTemplate());
  }

  // fetch the user permissions
  // return an error if unable to fetch the user permissions
  let permissionsDocuments;
  try {
    permissionsDocuments = await db.collection('permissions').find({ user_id: new ObjectId(identityTokenPayload.sub), enabled: true }).toArray();
  }
  catch (error) {
    logger.error('unable to fetch user permissions', { error });
    return void serverResponse.send(unrecoverableDocumentTemplate());
  }

  // set an access token cookie
  const accessTokenPayload = {
    rol: permissionsDocuments.map((document) => document.key),
    sub: identityTokenPayload.sub
  }
  const accessToken = sign(accessTokenPayload, secret.jwtSecretKey, { expiresIn: '3h' });
  setTokenAccessCookie(incomingMessage, serverResponse, accessToken);

  // redirect to the return url
  if (incomingMessage.headers['hx-request'] === 'true') {
    serverResponse.setHeader('HX-Redirect', decodedAndDecryptedURLState.return_url);
    serverResponse.status(StatusCodes.MOVED_TEMPORARILY);
    return void serverResponse.send();
  }
  else return void serverResponse.redirect(decodedAndDecryptedURLState.return_url);
}

/**
 * Stack of middleware for the index route
 */
export const getTokenAuthoriseStack: Array<RequestHandler> = [
  cors({
    methods: ['GET', 'OPTIONS'],
    origin: isAllowedOrigin,
  }),
  getTokenAuthorise(),
];
