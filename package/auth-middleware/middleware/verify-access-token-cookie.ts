import { default as Cookies } from "cookies";
import { RequestHandler } from "express";
import { verify } from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      authAccessToken: {
        errors: Array<Error>;
        isAuthorized: boolean | null;
        payload: null | {
          rol?: Array<string>;
          sub?: string;
        }
      }
    }
  }
}

type FactoryOptions = {
  cookieName: string;
  jwtSecretKey: string;
  requiredPermissions: Array<string>;
}

type Factory = (options: FactoryOptions) => RequestHandler;

/**
 * A factory to create middleware to verify the access token cookie
 *
 * @param {Object} options - The options for the middleware
 * @param {string} options.cookieName - The name of the access token cookie
 * @param {string} options.jwtSecretKey - The secret key to verify the access token
 * @param {Array<string>} options.requiredPermissions - The required permissions for the access token
 * @returns {Function} The middleware function
 */
const verifyAccessTokenCookie: Factory = (options) => async (incomingMessage, serverResponse, nextMiddleware) => {
  incomingMessage.authAccessToken = {
    errors: [],
    isAuthorized: null,
    payload: null,
  }

  // retrieve the access token name from settings
  // skip the rest of the middleware if the names are not strings
  const cookies = new Cookies(incomingMessage, serverResponse);
  const accessTokenName = options.cookieName;
  if (typeof accessTokenName !== 'string') {
    incomingMessage.authAccessToken.errors.push(new Error('access token name is not a string'));
    return void nextMiddleware();
  }

  // check if there is an access token cookie
  // skip the rest of the middleware if it is missing
  const accessTokenCookie = cookies.get(accessTokenName);
  if (accessTokenCookie === undefined) {
    return void nextMiddleware();
  }

  // verify the access token
  // skip the rest of the middleware if the access token is invalid
  let accessTokenPayload;
  try {
    accessTokenPayload = verify(accessTokenCookie, options.jwtSecretKey);
  }
  catch (error) {
    incomingMessage.authAccessToken.errors.push(new Error('unable to verify access token cookie'));
    return void nextMiddleware();
  }

  // ensure the access token payload is an object
  // skip the rest of the middleware if the payload is not an object
  if (typeof accessTokenPayload === 'string') {
    incomingMessage.authAccessToken.errors.push(new Error('access token payload is not an object'));
    return void nextMiddleware();
  }

  // ensure the access token payload has the required properties
  // skip the rest of the middleware if the properties are missing
  if (Array.isArray(accessTokenPayload.rol) === false) {
    incomingMessage.authAccessToken.errors.push(new Error('access token payload rol is not an array'));
    return void nextMiddleware();
  }

  // ensure the access token payload has the required role
  // skip the rest of the middleware if the role is missing
  let hasAllPermissions = true;
  for (const requiredPermission of options.requiredPermissions) {
    if (accessTokenPayload.rol.includes(requiredPermission) === true) continue;
    else hasAllPermissions = false;
  }
  if (hasAllPermissions === true) incomingMessage.authAccessToken.isAuthorized = true;
  else incomingMessage.authAccessToken.isAuthorized = false;

  // set the user object on the request
  // set the isAuthenticated property to true
  incomingMessage.authAccessToken.payload = {
    rol: accessTokenPayload.rol,
    sub: accessTokenPayload.sub,
  }

  // call the next middleware
  return void nextMiddleware();
}

export default verifyAccessTokenCookie
