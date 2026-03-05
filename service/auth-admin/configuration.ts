import { existsSync, readFileSync } from "node:fs";
import { resolve } from 'node:path';

const authDatabaseNameFilePath = resolve(__dirname, '.configuration/auth-database.name');
const authDatabaseUriFilePath = resolve(__dirname, '.configuration/auth-database.uri');
const authServiceAdminAllowedOriginsFilePath = resolve(__dirname, '.configuration/auth-service.admin.allowed-origins');
const authServiceAdminLogLevelFilePath = resolve(__dirname, '.configuration/auth-service.admin.log.level');
const authServiceAdminLogPathFilePath = resolve(__dirname, '.configuration/auth-service.admin.log.path');
const authServiceAdminServerHostFilePath = resolve(__dirname, '.configuration/auth-service.admin.server.host');
const authServiceAdminServerPortFilePath = resolve(__dirname, '.configuration/auth-service.admin.server.port');
const authServiceApplicationCredentialsLoginFilePath = resolve(__dirname, '.configuration/auth-service.application.credentials-login-url');
const cookieAccessTokenNameFilePath = resolve(__dirname, '.configuration/cookie.access-token.name');

if (existsSync(authDatabaseNameFilePath) === false) throw new Error('auth-database.name file not found');
if (existsSync(authDatabaseUriFilePath) === false) throw new Error('auth-database.uri file not found');
if (existsSync(authServiceAdminAllowedOriginsFilePath) === false) throw new Error('auth-service.admin.allowed-origins file not found');
if (existsSync(authServiceAdminLogLevelFilePath) === false) throw new Error('auth-service.admin.log.level file not found');
if (existsSync(authServiceAdminLogPathFilePath) === false) throw new Error('auth-service.admin.log.path file not found');
if (existsSync(authServiceAdminServerHostFilePath) === false) throw new Error('auth-service.admin.server.host file not found');
if (existsSync(authServiceAdminServerPortFilePath) === false) throw new Error('auth-service.admin.server.port file not found');
if (existsSync(authServiceApplicationCredentialsLoginFilePath) === false) throw new Error('auth-service.application.credentials-login-url file not found');
if (existsSync(cookieAccessTokenNameFilePath) === false) throw new Error('cookie.access-token.domain file not found');

export const authDatabaseName = readFileSync(authDatabaseNameFilePath, "utf-8").trim();
export const authDatabaseUri = readFileSync(authDatabaseUriFilePath, "utf-8").trim();
export const authServiceAdminAllowedOrigins = readFileSync(authServiceAdminAllowedOriginsFilePath, "utf-8").trim();
export const authServiceAdminLogLevel = readFileSync(authServiceAdminLogLevelFilePath, "utf-8").trim();
export const authServiceAdminLogPath = readFileSync(authServiceAdminLogPathFilePath, "utf-8").trim();
export const authServiceAdminServerHost = readFileSync(authServiceAdminServerHostFilePath, "utf-8").trim();
export const authServiceAdminServerPort = readFileSync(authServiceAdminServerPortFilePath, "utf-8").trim();
export const authServiceApplicationCredentialsLoginUrl = readFileSync(authServiceApplicationCredentialsLoginFilePath, "utf-8").trim();
export const cookieAccessTokenName = readFileSync(cookieAccessTokenNameFilePath, "utf-8").trim();

export default {
  authDatabaseName,
  authDatabaseUri,
  authServiceAdminAllowedOrigins,
  authServiceAdminLogLevel,
  authServiceAdminLogPath,
  authServiceAdminServerHost,
  authServiceAdminServerPort,
  authServiceApplicationCredentialsLoginUrl,
  cookieAccessTokenName,
}
