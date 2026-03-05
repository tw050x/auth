import { encrypt } from '../encryption';
import { default as configuration } from '../configuration';
import { default as generateNonce } from './generate-nonce';

type State = {
  [key: string]: unknown;
}

/**
 * Generates a URL to redirect to the token refresh page
 *
 * @param state
 * @returns the URL to redirect to the token refresh endpoint
 */
const generateTokenRefreshRedirectUrl = async (state: State): Promise<string> => {
  const encryptedSearchParamState = JSON.stringify(encrypt(JSON.stringify({ ...state, nonce: await generateNonce() })))
  const tokenRefreshUrl = new URL('/token/refresh', `http://${configuration.authServiceApplicationServerHost}:${configuration.authServiceApplicationServerPort}`);
  tokenRefreshUrl.searchParams.append('state', encryptedSearchParamState);
  return tokenRefreshUrl.toString();
}

export default generateTokenRefreshRedirectUrl;
