import { default as Cookies } from "cookies";
import { default as cors } from "cors";
import { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { default as zod, ZodError } from "zod";
import { default as generateEncryptedFormState } from "../../../helper/generate-encrypted-form-state";
import { default as generateTokenRefreshRedirectUrl } from '../../../helper/generate-token-refresh-redirect-url';
import { default as isAllowedDomain } from '../../../helper/is-allowed-domain';
import { default as isAllowedOrigin } from '../../../helper/is-allowed-origins';
import { default as configuration } from "../../../configuration"
import { decrypt } from "../../../encryption";
import { default as logger } from "../../../logger";
import { loginDocumentTemplate, unrecoverableDocumentTemplate } from "../../../template";

const getCredentialsLoginQuerySchema = zod.object({
  state: zod.string().nonempty(),
});

type GetCredentialsLoginFactory = () => RequestHandler;

/**
 * Handles the GET request for the `/credentials/login` page
 *
 * @param incomingMessage
 * @param serverResponse
 * @returns html
 */
export const getCredentialsLogin: GetCredentialsLoginFactory = () => async (incomingMessage, serverResponse) => {
  logger.debug('get request for /credential/login');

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
    serverResponse.status(StatusCodes.BAD_REQUEST);
    return void serverResponse.send(loginDocumentTemplate({
      invalidSearchParameters: true,
    }));
  }

  // decrypt and parse the state parameter
  // return an error if unable to decrypt the state
  let decodedAndDecryptedURLState;
  try {
    decodedAndDecryptedURLState = JSON.parse(decrypt(JSON.parse(urlStateSearchParam)));
  }
  catch (error) {
    logger.error('unable to decrypt and parse url state', { error });
    serverResponse.status(StatusCodes.BAD_REQUEST);
    return void serverResponse.send(loginDocumentTemplate({
      invalidSearchParameters: true,
    }));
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
    logger.debug('return url domain is not allowed', { returnUrl: decodedAndDecryptedURLState.return_url });
    serverResponse.status(StatusCodes.BAD_REQUEST);
    return void serverResponse.send(loginDocumentTemplate({
      invalidSearchParameters: true,
    }));
  }

  // get the refreshable cookie name from the settingss
  // return an unrevoverable error if the setting does not exist
  const refreshableCookieName = configuration.cookieRefreshableTokenName;
  if (typeof refreshableCookieName !== 'string') {
    logger.error('missing cookie settings');
    serverResponse.status(StatusCodes.INTERNAL_SERVER_ERROR);
    return void serverResponse.send(unrecoverableDocumentTemplate());
  }

  // check if the user is already authenticated
  // redirect to the token refresh page if they are
  const cookies = new Cookies(incomingMessage, serverResponse);
  const { salt, ...otherState } = decodedAndDecryptedURLState;
  const isAuthenticatedCookie = cookies.get(refreshableCookieName);
  if (typeof isAuthenticatedCookie === 'string' && isAuthenticatedCookie === 'true') {
    logger.debug('user is already authenticated');
    const tokenRefreshUrl = await generateTokenRefreshRedirectUrl(otherState);
    return void serverResponse.redirect(tokenRefreshUrl);
  }

  // return the login page
  serverResponse.status(StatusCodes.OK);
  return void serverResponse.send(loginDocumentTemplate({
    state: await generateEncryptedFormState(otherState),
  }));
}

/**
 * The stack for the get request for the login form page
 */
export const getCredentialsLoginStack: Array<RequestHandler> = [
  cors({
    methods: ['GET', 'OPTIONS'],
    origin: isAllowedOrigin,
  }),
  getCredentialsLogin()
];
