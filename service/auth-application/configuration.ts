import { existsSync, readFileSync } from "node:fs";
import { resolve } from 'node:path';

const authDatabaseNameFilePath = resolve(__dirname, '.configuration/auth-database.name');
const authDatabaseUriFilePath = resolve(__dirname, '.configuration/auth-database.uri');
const authServiceApplicationAllowedOriginsFilePath = resolve(__dirname, '.configuration/auth-service.application.allowed-origins');
const authServiceApplicationAllowedReturnUrlDomainsFilePath = resolve(__dirname, '.configuration/auth-service.application.allowed-return-url-domains');
const authServiceApplicationLogLevelFilePath = resolve(__dirname, '.configuration/auth-service.application.log.level');
const authServiceApplicationLogPathFilePath = resolve(__dirname, '.configuration/auth-service.application.log.path');
const authServiceApplicationServerHostFilePath = resolve(__dirname, '.configuration/auth-service.application.server.host');
const authServiceApplicationServerPortFilePath = resolve(__dirname, '.configuration/auth-service.application.server.port');
const cookieAccessTokenDomainFilePath = resolve(__dirname, '.configuration/cookie.access-token.domain');
const cookieAccessTokenNameFilePath = resolve(__dirname, '.configuration/cookie.access-token.name');
const cookieIdentityTokenDomainFilePath = resolve(__dirname, '.configuration/cookie.identity-token.domain');
const cookieIdentityTokenNameFilePath = resolve(__dirname, '.configuration/cookie.identity-token.name');
const cookieRefreshTokenDomainFilePath = resolve(__dirname, '.configuration/cookie.refresh-token.domain');
const cookieRefreshTokenNameFilePath = resolve(__dirname, '.configuration/cookie.refresh-token.name');
const cookieRefreshableTokenDomainFilePath = resolve(__dirname, '.configuration/cookie.refreshable-token.domain');
const cookieRefreshableTokenNameFilePath = resolve(__dirname, '.configuration/cookie.refreshable-token.name');

if (existsSync(authDatabaseNameFilePath) === false) throw new Error('auth-database.name file not found');
if (existsSync(authDatabaseUriFilePath) === false) throw new Error('auth-database.uri file not found');
if (existsSync(authServiceApplicationAllowedOriginsFilePath) === false) throw new Error('auth-service.application.allowed-origins file not found');
if (existsSync(authServiceApplicationAllowedReturnUrlDomainsFilePath) === false) throw new Error('auth-service.application.allowed-return-url-domains file not found');
if (existsSync(authServiceApplicationLogLevelFilePath) === false) throw new Error('auth-service.application.log.level file not found');
if (existsSync(authServiceApplicationLogPathFilePath) === false) throw new Error('auth-service.application.log.path file not found');
if (existsSync(authServiceApplicationServerHostFilePath) === false) throw new Error('auth-service.application.server.host file not found');
if (existsSync(authServiceApplicationServerPortFilePath) === false) throw new Error('auth-service.application.server.port file not found');
if (existsSync(cookieAccessTokenDomainFilePath) === false) throw new Error('cookie.access-token.domain file not found');
if (existsSync(cookieAccessTokenNameFilePath) === false) throw new Error('cookie.access-token.name file not found');
if (existsSync(cookieIdentityTokenDomainFilePath) === false) throw new Error('cookie.identity-token.domain file not found');
if (existsSync(cookieIdentityTokenNameFilePath) === false) throw new Error('cookie.identity-token.name file not found');
if (existsSync(cookieRefreshTokenDomainFilePath) === false) throw new Error('cookie.refresh-token.domain file not found');
if (existsSync(cookieRefreshTokenNameFilePath) === false) throw new Error('cookie.refresh-token.name file not found');
if (existsSync(cookieRefreshableTokenDomainFilePath) === false) throw new Error('cookie.refreshable-token.domain file not found');
if (existsSync(cookieRefreshableTokenNameFilePath) === false) throw new Error('cookie.refreshable-token.name file not found');

export const authDatabaseName = readFileSync(authDatabaseNameFilePath, "utf-8").trim();
export const authDatabaseUri = readFileSync(authDatabaseUriFilePath, "utf-8").trim();
export const authServiceApplicationAllowedOrigins = readFileSync(authServiceApplicationAllowedOriginsFilePath, "utf-8").trim();
export const authServiceApplicationAllowedReturnUrlDomains = readFileSync(authServiceApplicationAllowedReturnUrlDomainsFilePath, "utf-8").trim();
export const authServiceApplicationLogLevel = readFileSync(authServiceApplicationLogLevelFilePath, "utf-8").trim();
export const authServiceApplicationLogPath = readFileSync(authServiceApplicationLogPathFilePath, "utf-8").trim();
export const authServiceApplicationServerHost = readFileSync(authServiceApplicationServerHostFilePath, "utf-8").trim();
export const authServiceApplicationServerPort = readFileSync(authServiceApplicationServerPortFilePath, "utf-8").trim();
export const cookieAccessTokenDomain = readFileSync(cookieAccessTokenDomainFilePath, "utf-8").trim();
export const cookieAccessTokenName = readFileSync(cookieAccessTokenNameFilePath, "utf-8").trim();
export const cookieIdentityTokenDomain = readFileSync(cookieIdentityTokenDomainFilePath, "utf-8").trim();
export const cookieIdentityTokenName = readFileSync(cookieIdentityTokenNameFilePath, "utf-8").trim();
export const cookieRefreshTokenDomain = readFileSync(cookieRefreshTokenDomainFilePath, "utf-8").trim();
export const cookieRefreshTokenName = readFileSync(cookieRefreshTokenNameFilePath, "utf-8").trim();
export const cookieRefreshableTokenDomain = readFileSync(cookieRefreshableTokenDomainFilePath, "utf-8").trim();
export const cookieRefreshableTokenName = readFileSync(cookieRefreshableTokenNameFilePath, "utf-8").trim();

export default {
  authDatabaseName,
  authDatabaseUri,
  authServiceApplicationAllowedOrigins,
  authServiceApplicationAllowedReturnUrlDomains,
  authServiceApplicationLogLevel,
  authServiceApplicationLogPath,
  authServiceApplicationServerHost,
  authServiceApplicationServerPort,
  cookieAccessTokenDomain,
  cookieAccessTokenName,
  cookieIdentityTokenDomain,
  cookieIdentityTokenName,
  cookieRefreshTokenDomain,
  cookieRefreshTokenName,
  cookieRefreshableTokenDomain,
  cookieRefreshableTokenName,
}
