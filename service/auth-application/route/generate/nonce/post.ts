import { default as cors } from "cors";
import { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { default as generateNonce } from "../../../helper/generate-nonce";
import { default as isAllowedOrigin } from '../../../helper/is-allowed-origins';
import { default as logger } from "../../../logger";

type PostGenerateNonceFactory = () => RequestHandler;

/**
 * Handles the POST request for the `/generate/nonce` endpoint
 */
export const postGenerateNonce: PostGenerateNonceFactory = () => async (incomingMessage, serverResponse) => {
  logger.debug('post request for /generate/nonce');
  const nonce = await generateNonce();
  serverResponse.status(StatusCodes.OK);
  return void serverResponse.send(nonce);
}

/**
 * The stack for the post request for the login form page
 */
export const postGenerateNonceStack: Array<RequestHandler> = [
  cors({
    methods: ['OPTIONS', 'POST'],
    origin: isAllowedOrigin,
  }),
  postGenerateNonce(),
];
