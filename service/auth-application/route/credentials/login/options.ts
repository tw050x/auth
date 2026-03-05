import { default as cors } from "cors";
import { RequestHandler } from "express";
import { default as isAllowedOrigin } from '../../../helper/is-allowed-origins';

/**
 * Handles the OPTIONS request for the `/credentials/login` endpoint
 */
export const optionsCredentialsLoginStack: Array<RequestHandler> = [
  cors({
    methods: ['GET', 'OPTIONS', 'POST'],
    origin: isAllowedOrigin,
  }),
];
