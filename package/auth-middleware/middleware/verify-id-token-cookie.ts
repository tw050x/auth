import { RequestHandler } from "express";

declare global {
  namespace Express {
    interface Request {
      authIdToken: {
        errors: Array<Error>;
        isAuthenticated: boolean;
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
}

type Factory = (options: FactoryOptions) => RequestHandler;

/**
 * Middleware to verify the access token cookie
 *
 * @param {Object} options - The options for the middleware
 * @param {string} options.cookieName - The name of the access token cookie
 * @param {string} options.jwtSecretKey - The secret key to verify the access token
 * @returns {Function} The middleware function
 */
const verifyAccessTokenCookie: Factory = () => async (incomingMessage, _, nextMiddleware) => {
  incomingMessage.authIdToken = {
    errors: [],
    isAuthenticated: false,
    payload: null,
  }

  // TODO
  // Implement

  // call the next middleware
  return void nextMiddleware();
}

export default verifyAccessTokenCookie
