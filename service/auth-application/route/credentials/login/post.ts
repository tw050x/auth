import { compare } from "bcryptjs";
import { default as cors } from "cors";
import { RequestHandler, urlencoded } from "express";
import { StatusCodes } from "http-status-codes";
import { sign } from "jsonwebtoken";
import { escape, trim } from "validator";
import { default as zod, ZodError } from "zod";
import { default as generateEncryptedFormState } from '../../../helper/generate-encrypted-form-state';
import { default as generateTokenRefreshRedirectUrl } from '../../../helper/generate-token-refresh-redirect-url';
import { default as isAllowedDomain } from '../../../helper/is-allowed-domain';
import { default as isAllowedOrigin } from '../../../helper/is-allowed-origins';
import { default as configuration } from "../../../configuration";
import { setRefreshableTokenCookie, setTokenRefreshCookie } from "../../../cookie";
import { db } from "../../../database";
import { decrypt } from "../../../encryption";
import { default as logger } from "../../../logger";
import { default as secret } from "../../../secret";
import { loginFormPartialTemplate, invalidReturnUrlPartialTemplate, unknownErrorPartialTemplate } from '../../../template';

const postCredentialsLoginFormFieldsSchema = zod.object({
  email: zod.string().email('An email address is required'),
  password: zod.string().nonempty('A password is required'),

});
const postCredentialsLoginFormHiddenFieldsSchema = zod.object({
  state: zod.string().nonempty()
});

type Factory = () => RequestHandler;

/**
 * Handles the POST request for the `/credentials/login` form page
 *
 * @param incomingMessage
 * @param serverResponse
 */
export const postCredentialsLogin: Factory = () => async (incomingMessage, serverResponse) => {
  logger.debug('post request for /credential/login');

  // validate the form fields
  // return an error if the form fields are invalid
  let hiddenFormData;
  try {
    const result = postCredentialsLoginFormHiddenFieldsSchema.parse(incomingMessage.body);
    hiddenFormData = result.state;
  }
  catch (error) {
    if (error instanceof ZodError) {
      error.errors.forEach(() => logger.error('unable to parse incoming message form fields', { error }));
      serverResponse.status(StatusCodes.BAD_REQUEST);
      return void serverResponse.send(unknownErrorPartialTemplate());
    }
    logger.error('unable to parse incoming message form fields', { error });
    serverResponse.status(StatusCodes.BAD_REQUEST);
    return void serverResponse.send(unknownErrorPartialTemplate());
  }

  // decrypt and parse the state field
  // return an error if it cannot be decrypted
  let decodedAndDecryptedFormState;
  try {
    decodedAndDecryptedFormState = JSON.parse(decrypt(JSON.parse(hiddenFormData)));
  }
  catch (error) {
    logger.error('unable to decrypt return url', { error });
    serverResponse.status(StatusCodes.BAD_REQUEST);
    return void serverResponse.send(unknownErrorPartialTemplate());
  }

  // validate the email and password fields
  // return an error if they are invalid
  let email;
  let password;
  try {
    const result = postCredentialsLoginFormFieldsSchema.parse(incomingMessage.body);
    email = escape(trim(result.email));
    password = escape(trim(result.password));
  }
  catch (error) {
    if (error instanceof ZodError) error.errors.forEach((issue) => logger.error('unable to parse incoming message body field', { issue }));
    else logger.error('unable to parse incoming message body fields', { error });
    serverResponse.status(StatusCodes.BAD_REQUEST);
    return void serverResponse.send(loginFormPartialTemplate({
      email: incomingMessage.body.email,
      state: await generateEncryptedFormState(decodedAndDecryptedFormState),
      validationErrors: [{ message: 'Invalid email or password' }],
    }))
  }

  // get and ensure that the allowed_return_url_domains setting exists
  // return an error if it does not
  const allowedReturnUrlDomains = configuration.authServiceApplicationAllowedReturnUrlDomains.split(',').map((domain) => domain.trim());
  if (Array.isArray(allowedReturnUrlDomains) === false) {
    logger.error('allowed_return_url_domains setting is not an array');
    serverResponse.status(StatusCodes.INTERNAL_SERVER_ERROR);
    return void serverResponse.send(unknownErrorPartialTemplate());
  }

  // check if the return_url is in the allowed_return_url_domains
  // return an error if it is not
  if (isAllowedDomain(decodedAndDecryptedFormState.return_url, allowedReturnUrlDomains) === false) {
    serverResponse.status(StatusCodes.BAD_REQUEST);
    return void serverResponse.send(invalidReturnUrlPartialTemplate());
  }

  // fetch the credentials document from the database
  // if it doesnt exist then return an error
  let credentialDocument;
  try {
    credentialDocument = await db.collection('credentials').findOne({ email });
  }
  catch (error) {
    logger.error('error when finding database document', { error });
    serverResponse.status(StatusCodes.INTERNAL_SERVER_ERROR);
    return void serverResponse.send(unknownErrorPartialTemplate());
  }
  if (credentialDocument === null) {
    serverResponse.status(StatusCodes.BAD_REQUEST);
    return void serverResponse.send(loginFormPartialTemplate({
      email: incomingMessage.body.email,
      state: await generateEncryptedFormState(decodedAndDecryptedFormState),
      validationErrors: [{ message: 'Invalid email or password' }],
    }))
  }

  // compare the password hash with the password using bcryptjs compare
  // if it doesnt match then return an error
  const passwordMatch = await compare(password, credentialDocument.passwordHash);
  if (passwordMatch === false) {
    serverResponse.status(StatusCodes.BAD_REQUEST);
    return void serverResponse.send(loginFormPartialTemplate({
      email: incomingMessage.body.email,
      state: await generateEncryptedFormState(decodedAndDecryptedFormState),
      validationErrors: [{ message: 'Invalid email or password' }],
    }))
  }

  // create a refresh token and set as a cookie alongside the isAuthenticated cookie
  const refreshToken = sign({ sub: credentialDocument.user_id }, secret.jwtSecretKey, { expiresIn: '7d' });
  setRefreshableTokenCookie(incomingMessage, serverResponse, 'true');
  setTokenRefreshCookie(incomingMessage, serverResponse, refreshToken);

  // TODO once an id_token is created send the user to the /token/authorise endpoint to generate an access_token
  // TODO once an access_token is created send the user to the return_url

  // send the user to the /token/refresh endpoint to (re)generate an id_token
  const tokenRefreshUrl = await generateTokenRefreshRedirectUrl(decodedAndDecryptedFormState);

  if (incomingMessage.headers['hx-request'] === 'true') {
    serverResponse.setHeader('HX-Redirect', tokenRefreshUrl);
    serverResponse.status(StatusCodes.MOVED_TEMPORARILY);
    return void serverResponse.send();
  }
  else return void serverResponse.redirect(tokenRefreshUrl);
}

/**
 * The stack for the post request for the login form page
 */
export const postCredentialsLoginStack: Array<RequestHandler> = [
  cors({
    methods: ['OPTIONS', 'POST'],
    origin: isAllowedOrigin,
  }),
  urlencoded({
    extended: true
  }),
  postCredentialsLogin(),
];
