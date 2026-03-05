import { verifyAccessTokenCookie } from "auth-middleware"
import { default as cors } from "cors";
import { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { default as isAllowedOrigins } from "../../helper/is-allowed-origins";
import { default as redirectCredentialLoginUrl } from "../../helper/redirect-to-credential-login-url";
import { default as configuration } from "../../configuration"
import { default as logger } from "../../logger";
import { default as secret } from "../../secret";
import { forbiddenDocumentTemplate, unrecoverableDocumentTemplate } from '../../template'

/**
 * Middleware that will always redirect to the dashboard
 *
 * @param incomingMessage
 * @param serverResponse
 */
export const getAdmin: () => RequestHandler = () => async (incomingMessage, serverResponse) => {
  // Check authentication middleware results
  // - return an error document
  // - return a forbidden document if the user is not authenticated
  // - return a login redirect if we cannot determine if the user is authorized
  if (incomingMessage.authAccessToken.errors.length > 0) {
    incomingMessage.authAccessToken.errors.forEach((error) => logger.error('an error occurred during auth token verification', { error }));
    serverResponse.status(StatusCodes.INTERNAL_SERVER_ERROR);
    return void serverResponse.send(unrecoverableDocumentTemplate())
  }
  if (incomingMessage.authAccessToken.isAuthorized === false) {
    serverResponse.status(StatusCodes.UNAUTHORIZED);
    return void serverResponse.send(forbiddenDocumentTemplate())
  }
  if (incomingMessage.authAccessToken.isAuthorized === null) {
    return void redirectCredentialLoginUrl(incomingMessage, serverResponse);
  }

  // redirect to the dashboard
  serverResponse.status(StatusCodes.MOVED_TEMPORARILY);
  return void serverResponse.redirect('/admin/dashboard');
}

/**
 * Stack of middleware for the index route
 */
export const getAdminStack: Array<RequestHandler> = [
  cors({
    methods: ['GET', 'OPTIONS'],
    origin: isAllowedOrigins,
  }),
  verifyAccessTokenCookie({
    cookieName: configuration.cookieAccessTokenName,
    jwtSecretKey: secret.jwtSecretKey,
    requiredPermissions: [
      'read:service.auth.admin'
    ]
  }),
  getAdmin(),
]
