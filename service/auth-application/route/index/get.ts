import { default as cors } from "cors";
import { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { default as isAllowedOrigin } from '../../helper/is-allowed-origins';
import { default as logger } from "../../logger";
import { indexDocumentTemplate } from "../../template";

type Factory = () => RequestHandler;

/**
 * Route handler for the index route
 *
 * @param incomingMessage
 * @param serverResponse
 */
export const getIndex: Factory = () =>  async(_, serverResponse) => {
  logger.debug('get request for /generate/nonce');
  serverResponse.status(StatusCodes.OK);
  return void serverResponse.send(indexDocumentTemplate());
}

/**
 * Stack of middleware for the index route
 */
export const getIndexStack: Array<RequestHandler> = [
  cors({
    methods: ['GET', 'OPTIONS'],
    origin: isAllowedOrigin,
  }),
  getIndex(),
];
