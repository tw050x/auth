import { encrypt } from '../encryption';
import { default as generateNonce } from './generate-nonce';

type State = {
  [key: string]: unknown;
}

/**
 * Generates a new form state that contains a unique nonce.
 *
 * Developer Note:
 * This function will override the old nonce if it is passed in the state object.
 * This is to ensure that the nonce is unique and not reused.
 *
 * @returns {Promise<string>} A unique nonce.
 */
const generateEncryptedFormState = async (state: State) => {
  return JSON.stringify(encrypt(JSON.stringify({ ...state, nonce: await generateNonce() })));
}

export default generateEncryptedFormState;
