import { randomBytes } from 'crypto';
import { Document } from 'mongodb';
import { db } from '../database';

/**
 * Generates a unique nonce. Ensuring that the nonce does not already exist in the database.
 *
 * @returns {Promise<string>} A unique nonce.
 */
const generateNonce = async () => {
  let nonce: string;
  let existingNonce: Document | null;

  // Generate a unique nonce
  // Ensure the nonce does not already exist in the database
  do {
    nonce = randomBytes(16).toString('hex');
    existingNonce = await db.collection('nonces').findOne({ value: nonce });
  }
  while (existingNonce !== null);

  // Store the nonce in the database and return the nonce
  await db.collection('nonces').insertOne({ createdAt: new Date(), value: nonce });
  return nonce;
}

export default generateNonce;
