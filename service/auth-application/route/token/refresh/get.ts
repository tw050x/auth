import { default as Cookies } from "cookies";
import { default as cors } from "cors";
import { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { sign, verify } from "jsonwebtoken";
import { default as zod, ZodError } from "zod";
import { default as isAllowedDomain } from '../../../helper/is-allowed-domain';
import { default as isAllowedOrigin } from '../../../helper/is-allowed-origins';
import { default as generateTokenAuthoriseRedirectUrl } from '../../../helper/generate-token-authorise-redirect-url';
import { default as configuration } from "../../../configuration";
import { clearTokenRefreshableCookie, clearTokenAccessCookie, clearTokenIdentityCookie, clearTokenRefreshCookie, setTokenIdentityCookie } from "../../../cookie";
import { decrypt } from "../../../encryption";
import { default as logger } from "../../../logger";
import { default as secret } from "../../../secret";
import { unrecoverableDocumentTemplate } from "../../../template";

const getCredentialsLoginQuerySchema = zod.object({
  state: zod.string().nonempty(),
});

type GetTokenRefreshFactory = () => RequestHandler;

/**
 * Handles the GET request for the `/token/refresh` route
 *
 * @param incomingMessage
 * @param serverResponse
 */
export const getTokenRefresh: GetTokenRefreshFactory = () => async (incomingMessage, serverResponse) => {
  logger.debug('get request for /token/refresh');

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
    if (incomingMessage.headers['hx-request'] === 'true') {
      serverResponse.setHeader('HX-Redirect', '/credentials/login');
      serverResponse.status(StatusCodes.MOVED_TEMPORARILY);
      return void serverResponse.send();
    }
    else return void serverResponse.redirect('/credentials/login');
  }

  // decrypt and parse the state parameter
  // return an error if unable to decrypt the state
  let decodedAndDecryptedURLState;
  try {
    decodedAndDecryptedURLState = JSON.parse(decrypt(JSON.parse(urlStateSearchParam)));
  }
  catch (error) {
    logger.error('unable to decrypt and parse url state', { error });
    if (incomingMessage.headers['hx-request'] === 'true') {
      serverResponse.setHeader('HX-Redirect', '/credentials/login');
      serverResponse.status(StatusCodes.MOVED_TEMPORARILY);
      return void serverResponse.send();
    }
    else return void serverResponse.redirect('/credentials/login');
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
    if (incomingMessage.headers['hx-request'] === 'true') {
      serverResponse.setHeader('HX-Redirect', '/credentials/login');
      serverResponse.status(StatusCodes.MOVED_TEMPORARILY);
      return void serverResponse.send();
    }
    else return void serverResponse.redirect('/credentials/login');
  }

  // ensure that the "cookie__refresh_token__name" setting exists
  // return an error if it does not
  const cookieName = configuration.cookieRefreshTokenName;
  if (typeof cookieName !== 'string') {
    logger.error('missing cookie settings');
    return void serverResponse.send(unrecoverableDocumentTemplate());
  }

  // check if the refresh token cookie is set
  // clear auth cookies and redirect to the login page if it is not
  const cookies = new Cookies(incomingMessage, serverResponse);
  const refreshTokenCookie = cookies.get(cookieName);
  if (refreshTokenCookie === undefined) {
    logger.debug('refresh token cookie is not set');
    clearTokenRefreshableCookie(incomingMessage, serverResponse);
    clearTokenAccessCookie(incomingMessage, serverResponse);
    clearTokenIdentityCookie(incomingMessage, serverResponse);
    if (incomingMessage.headers['hx-request'] === 'true') {
      serverResponse.setHeader('HX-Redirect', '/credentials/login');
      serverResponse.status(StatusCodes.MOVED_TEMPORARILY);
      return void serverResponse.send();
    }
    else return void serverResponse.redirect('/credentials/login');
  }

  // verify the refresh token is valid
  // redirect to the login page if it is not
  let payload;
  try {
    payload = verify(refreshTokenCookie, secret.jwtSecretKey);
  }
  catch (error) {
    logger.error('error verifying refresh token', { error });
    clearTokenRefreshableCookie(incomingMessage, serverResponse);
    clearTokenAccessCookie(incomingMessage, serverResponse);
    clearTokenIdentityCookie(incomingMessage, serverResponse);
    clearTokenRefreshCookie(incomingMessage, serverResponse);
    if (incomingMessage.headers['hx-request'] === 'true') {
      serverResponse.setHeader('HX-Redirect', '/credentials/login');
      serverResponse.status(StatusCodes.MOVED_TEMPORARILY);
      return void serverResponse.send();
    }
    else return void serverResponse.redirect('/credentials/login');
  }

  // set identity token cookie
  const idToken = sign({ sub: payload.sub }, secret.jwtSecretKey, { expiresIn: '1d' });
  setTokenIdentityCookie(incomingMessage, serverResponse, idToken);

  // redirect to the /token/authorise endpoint
  const tokenAuthoriseUrl = await generateTokenAuthoriseRedirectUrl(decodedAndDecryptedURLState);

  // return the response
  if (incomingMessage.headers['hx-request'] === 'true') {
    serverResponse.setHeader('HX-Redirect', tokenAuthoriseUrl);
    serverResponse.status(StatusCodes.MOVED_TEMPORARILY);
    return void serverResponse.send();
  }
  else return void serverResponse.redirect(tokenAuthoriseUrl);
}

/**
 * Stack of middleware for the index route
 */
export const getTokenRefreshStack: Array<RequestHandler> = [
  cors({
    methods: ['GET', 'OPTIONS'],
    origin: isAllowedOrigin,
  }),
  getTokenRefresh(),
];
