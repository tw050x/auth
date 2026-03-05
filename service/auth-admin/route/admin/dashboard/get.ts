import { verifyAccessTokenCookie } from "auth-middleware"
import { default as cors } from "cors";
import { RequestHandler } from "express";
import { accessTokenCookieVerficationErrorResponse, accessTokenCookieVerficationForbiddenResponse, accessTokenCookieVerficationRedirect } from "../../../middleware/access-token-cookie-verification";
import { default as configuration } from "../../../configuration"
import { default as secret } from "../../../secret";
import { dashboardDocumentTemplate } from "../../../template";

type Factory = () => RequestHandler

/**
 * Returns the dashboard page html
 *
 * @returns void
 */
export const getAdminDashboard: Factory = () => async (_, serverResponse) => {
  return void serverResponse.send(dashboardDocumentTemplate());
}

/**
 *
 */
export const getAdminDashboardStack: Array<RequestHandler> = [
  cors({
    methods: ["GET", "OPTIONS"],
    origin: "*"
  }),
  verifyAccessTokenCookie({
    cookieName: configuration.cookieAccessTokenName,
    jwtSecretKey: secret.jwtSecretKey,
    requiredPermissions: [
      'read:service.auth.admin'
    ]
  }),
  accessTokenCookieVerficationErrorResponse(),
  accessTokenCookieVerficationForbiddenResponse(),
  accessTokenCookieVerficationRedirect(),
  getAdminDashboard(),
]
