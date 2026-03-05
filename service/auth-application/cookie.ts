import { IncomingMessage, ServerResponse } from "node:http";
import { default as Cookies } from "cookies";
import { addHours, addDays, differenceInSeconds, subDays } from "date-fns";
import { default as configuration } from "./configuration";
import { default as logger } from "./logger";

/**
 * Sets headers to clear the "access token" cookie
 *
 * @param incomingMessage
 * @param serverResponse
 * @throws Error
 * @returns void
 */
export const clearTokenAccessCookie = (incomingMessage: IncomingMessage, serverResponse: ServerResponse) => {

  // fetch the cookie settings
  const cookieName = configuration.cookieAccessTokenName;
  const cookieDomain = configuration.cookieAccessTokenDomain;
  if (typeof cookieName !== 'string') return void logger.error('missing cookie settings');
  if (typeof cookieDomain !== 'string') return void logger.error('missing cookie settings');

  // clear the cookie
  const cookies = new Cookies(incomingMessage, serverResponse, {
    secure: true,
  });
  cookies.set(cookieName, '', {
    domain: cookieDomain,
    httpOnly: false,
    maxAge: subDays(new Date(), 1).getTime(),
    path: '/',
    sameSite: 'strict',
    secure: true,
  });
}

/**
 * Sets headers to clear the "identity token" cookie
 *
 * @param incomingMessage
 * @param serverResponse
 * @throws Error
 * @returns void
 */
export const clearTokenIdentityCookie = (incomingMessage: IncomingMessage, serverResponse: ServerResponse) => {

  // fetch the cookie settings
  const cookieName = configuration.cookieIdentityTokenName;
  const cookieDomain = configuration.cookieIdentityTokenDomain;
  if (typeof cookieName !== 'string') return void logger.error('missing cookie settings');
  if (typeof cookieDomain !== 'string') return void logger.error('missing cookie settings');

  // clear the cookie
  const cookies = new Cookies(incomingMessage, serverResponse, {
    secure: true,
  });
  cookies.set(cookieName, '', {
    domain: cookieDomain,
    httpOnly: false,
    maxAge: subDays(new Date(), 1).getTime(),
    path: '/token/authorise',
    sameSite: 'strict',
    secure: true,
  });
}

/**
 * Sets headers to clear the "refresh token" cookie
 *
 * @param incomingMessage
 * @param serverResponse
 * @throws Error
 * @returns void
 */
export const clearTokenRefreshCookie = (incomingMessage: IncomingMessage, serverResponse: ServerResponse) => {

  // fetch the cookie settings
  const cookieName = configuration.cookieRefreshTokenName;
  const cookieDomain = configuration.cookieRefreshTokenDomain;
  if (typeof cookieName !== 'string') return void logger.error('missing cookie settings');
  if (typeof cookieDomain !== 'string') return void logger.error('missing cookie settings');

  // clear the cookie
  const cookies = new Cookies(incomingMessage, serverResponse, {
    secure: true,
  });
  cookies.set(cookieName, '', {
    domain: cookieDomain,
    httpOnly: true,
    maxAge: subDays(new Date(), 1).getTime(),
    path: '/token/refresh',
    sameSite: 'strict',
    secure: true,
  });
}

/**
 * Sets headers to clear the "is authenticated" boolean cookie
 *
 * @param incomingMessage
 * @param serverResponse
 * @throws Error
 * @returns void
 */
export const clearTokenRefreshableCookie = (incomingMessage: IncomingMessage, serverResponse: ServerResponse) => {

  // fetch the cookie settings
  const cookieName = configuration.cookieRefreshableTokenName;
  const cookieDomain = configuration.cookieRefreshableTokenDomain;
  if (typeof cookieName !== 'string') return void logger.error('missing cookie settings');
  if (typeof cookieDomain !== 'string') return void logger.error('missing cookie settings');

  // clear the cookie
  const cookies = new Cookies(incomingMessage, serverResponse, {
    secure: true,
  });
  cookies.set(cookieName, '', {
    domain: cookieDomain,
    httpOnly: false,
    maxAge: subDays(new Date(), 1).getTime(),
    path: '/',
    sameSite: 'lax',
    secure: true,
  });
}

/**
 * Set an "access token" in a secure cookie that is:
 * - not restricted by path, and
 * - on this server's root domain and all subdomains.
 *
 * @param incomingMessage
 * @param serverResponse
 * @returns void
 */
export const setTokenAccessCookie = (incomingMessage: IncomingMessage, serverResponse: ServerResponse, value: string) => {

  // fetch the cookie settings
  const cookieName = configuration.cookieAccessTokenName;
  const cookieDomain = configuration.cookieAccessTokenDomain;
  if (typeof cookieName !== 'string') return void logger.error('missing cookie settings');
  if (typeof cookieDomain !== 'string') return void logger.error('missing cookie settings');

  const cookies = new Cookies(incomingMessage, serverResponse, {
    secure: true,
  });
  const currentDate = new Date();
  const expiryDate = addHours(currentDate, 3);
  const maxAgeInSeconds = differenceInSeconds(expiryDate, currentDate);
  const maxAgeInMilliseconds = maxAgeInSeconds * 1000;
  cookies.set(cookieName, value, {
    domain: cookieDomain,
    httpOnly: false,
    maxAge: maxAgeInMilliseconds,
    path: '/',
    sameSite: 'strict',
    secure: true,
  });
}

/**
 * Set an "identity token" in a secure httpOnly cookie that is:
 * - restricted to the /token/authorise path, and
 * - on this server's host domain.
 *
 * @param incomingMessage
 * @param serverResponse
 * @throws Error
 * @returns void
 */
export const setTokenIdentityCookie = (incomingMessage: IncomingMessage, serverResponse: ServerResponse, value: string) => {

  // fetch the cookie settings
  const cookieName = configuration.cookieIdentityTokenName;
  const cookieDomain = configuration.cookieIdentityTokenDomain;
  if (typeof cookieName !== 'string') return void logger.error('missing cookie settings');
  if (typeof cookieDomain !== 'string') return void logger.error('missing cookie settings');

  // set the cookie
  const cookies = new Cookies(incomingMessage, serverResponse, {
    secure: true,
  });
  const currentDate = new Date();
  const expiryDate = addDays(currentDate, 7);
  const maxAgeInSeconds = differenceInSeconds(expiryDate, currentDate);
  const maxAgeInMilliseconds = maxAgeInSeconds * 1000;
  cookies.set(cookieName, value, {
    domain: cookieDomain,
    httpOnly: true,
    maxAge: maxAgeInMilliseconds,
    path: '/token/authorise',
    sameSite: 'strict',
    secure: true,
  });
}

/**
 * Set a "refresh token" in a secure httpOnly cookie that is:
 * - restricted to the /token/refresh path, and
 * - on this server's host domain.
 *
 * @param incomingMessage
 * @param serverResponse
 * @throws Error
 * @returns void
 */
export const setTokenRefreshCookie = (incomingMessage: IncomingMessage, serverResponse: ServerResponse, value: string) => {

  // fetch the cookie settings
  const cookieName = configuration.cookieRefreshTokenName;
  const cookieDomain = configuration.cookieRefreshTokenDomain;
  if (typeof cookieName !== 'string') return void logger.error('missing cookie settings');
  if (typeof cookieDomain !== 'string') return void logger.error('missing cookie settings');

  // set the cookie
  const cookies = new Cookies(incomingMessage, serverResponse, {
    secure: true,
  });
  const currentDate = new Date();
  const expiryDate = addDays(currentDate, 7);
  const maxAgeInSeconds = differenceInSeconds(expiryDate, currentDate);
  const maxAgeInMilliseconds = maxAgeInSeconds * 1000;
  cookies.set(cookieName, value, {
    domain: cookieDomain,
    httpOnly: true,
    maxAge: maxAgeInMilliseconds,
    path: '/token/refresh',
    sameSite: 'strict',
    secure: true,
  });
}

/**
 * Set an "is authenticated" boolean in a secure cookie that is:
 * - not restricted by path, and
 * - on this server's root domain and all subdomains.
 *
 * @param incomingMessage
 * @param serverResponse
 * @throws Error
 * @returns void
 */
export const setRefreshableTokenCookie = (incomingMessage: IncomingMessage, serverResponse: ServerResponse, value: string) => {

  // fetch the cookie settings
  const cookieName = configuration.cookieRefreshableTokenName;
  const cookieDomain = configuration.cookieRefreshableTokenDomain;
  if (typeof cookieName !== 'string') return void logger.error('missing cookie settings');
  if (typeof cookieDomain !== 'string') return void logger.error('missing cookie settings');

  // set the cookie
  const cookies = new Cookies(incomingMessage, serverResponse, {
    secure: true,
  });
  const currentDate = new Date();
  const expiryDate = addDays(currentDate, 7);
  const maxAgeInSeconds = differenceInSeconds(expiryDate, currentDate);
  const maxAgeInMilliseconds = maxAgeInSeconds * 1000;
  cookies.set(cookieName, 'true', {
    domain: cookieDomain,
    httpOnly: false,
    maxAge: maxAgeInMilliseconds,
    path: '/',
    sameSite: 'lax',
    secure: true,
  });
}
