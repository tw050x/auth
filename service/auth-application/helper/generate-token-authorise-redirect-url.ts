import { encrypt } from '../encryption';
import { default as configuration } from '../configuration';
import { default as generateNonce } from './generate-nonce';

type State = {
  [key: string]: unknown;
}

/**
 * Generates a URL to redirect to the token authorise page
 *
 * @param state
 * @returns the URL to redirect to the token authorise endpoint
 */
const generateTokenAuthoriseRedirectUrl = async (state: State): Promise<string> => {
  const encryptedSearchParamState = JSON.stringify(encrypt(JSON.stringify({ ...state, nonce: await generateNonce() })))
  const tokenAuthoriseUrl = new URL('/token/authorise', `http://${configuration.authServiceApplicationServerHost}:${configuration.authServiceApplicationServerPort}`);
  tokenAuthoriseUrl.searchParams.append('state', encryptedSearchParamState);
  return tokenAuthoriseUrl.toString();
}

export default generateTokenAuthoriseRedirectUrl;
