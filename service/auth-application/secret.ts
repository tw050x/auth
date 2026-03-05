import { existsSync, readFileSync } from "node:fs";
import { resolve } from 'node:path';

const authDatabasePasswordFilePath = resolve(__dirname, '.secret/auth-database.password');
const authDatabaseUserFilePath = resolve(__dirname, '.secret/auth-database.user');
const encrypterSecretKeyFilePath = resolve(__dirname, '.secret/encrypter.secret-key');
const jwtSecretKeyFilePath = resolve(__dirname, '.secret/jwt.secret-key');

if (existsSync(authDatabasePasswordFilePath) === false) throw new Error('auth-database.password file not found');
if (existsSync(authDatabaseUserFilePath) === false) throw new Error('auth-database.user file not found');
if (existsSync(encrypterSecretKeyFilePath) === false) throw new Error('encrypter.secret-key file not found');
if (existsSync(jwtSecretKeyFilePath) === false) throw new Error('jwt.secret-key file not found');

export const authDatabasePassword = readFileSync(authDatabasePasswordFilePath, "utf-8").trim();
export const authDatabaseUser = readFileSync(authDatabaseUserFilePath, "utf-8").trim();
export const encrypterSecretKey = readFileSync(encrypterSecretKeyFilePath, "utf-8").trim();
export const jwtSecretKey = readFileSync(jwtSecretKeyFilePath, "utf-8").trim();

export default {
  authDatabasePassword,
  authDatabaseUser,
  encrypterSecretKey,
  jwtSecretKey,
}
