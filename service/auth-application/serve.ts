import { resolve } from "node:path";
import { default as express } from "express";
import { getCredentialsLoginStack } from "./route/credentials/login/get";
import { optionsCredentialsLoginStack } from "./route/credentials/login/options";
import { postCredentialsLoginStack } from "./route/credentials/login/post";
import { postGenerateNonceStack } from "./route/generate/nonce/post";
import { getIndexStack } from "./route/index/get";
import { getTokenAuthoriseStack } from "./route/token/authorise/get";
import { getTokenRefreshStack } from "./route/token/refresh/get";
import { default as configuration } from "./configuration";
import { default as logger } from "./logger";

const app = express();

// Settings
app.set('query parser', (queryString: string) => {
  const query = new URLSearchParams(queryString);
  const queryObject: Record<string, string> = {};

  for (const [key, value] of query) {
    try {
      queryObject[key] = decodeURIComponent(value);
    }
    catch (error) {
      logger.error(error);
    }
  }

  return queryObject;
});

// Routes - index
app.get('/', ...getIndexStack);

// Routes - credentials/login
app.get('/credentials/login', ...getCredentialsLoginStack);
app.options('/credentials/login', ...optionsCredentialsLoginStack);
app.post('/credentials/login', ...postCredentialsLoginStack);

// Routes - generate/nonce
app.post('/generate/nonce', ...postGenerateNonceStack);

// Routes - token/authorise
app.get('/token/authorise', ...getTokenAuthoriseStack);

// Routes - token/refresh
app.get('/token/refresh', ...getTokenRefreshStack);

// Static files
app.use('/', express.static(resolve(__dirname, 'public')));

// Start the server
app.listen(
  configuration.authServiceApplicationServerPort,
  () => logger.info(`service is running on port ${configuration.authServiceApplicationServerPort}`)
);
