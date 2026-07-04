import { OktaAuth } from "@okta/okta-auth-js";

// Determine the redirect URI based on the environment
const REDIRECT_URI =
  window.location.hostname === "localhost"
    ? process.env[
        `REACT_APP_DEV${
          window.location.port === "3001" ? "_ALT" : ""
        }_REDIRECT_URI`
      ]
    : process.env.REACT_APP_OKTA_REDIRECT_URI;

const ISSUER = process.env.REACT_APP_OKTA_ISSUER;
const CLIENT_ID = process.env.REACT_APP_OKTA_CLIENT_ID;

// Okta configuration settings
export const oktaConfig = {
  issuer: ISSUER,
  clientId: CLIENT_ID,
  redirectUri: REDIRECT_URI,
  postLogoutRedirectUri: window.location.origin + "/login",
  scopes: ["openid", "profile", "email"],
  pkce: true,
  responseType: "code",
  responseMode: "query",
  tokenManager: {
    storage: "localStorage",
    autoRenew: false,
    expireEarlySeconds: 60,
    storageKey: `okta-token-storage`,
    syncStorage: false,
  },
  cookies: {
    secure: true,
    sameSite: "lax",
    sessionCookie: false,
  },
  requestTimeout: 30000,
  transformAuthState: async (oktaAuth, authState) => {
    if (authState?.isAuthenticated) {
      try {
        // Check if a fresh login is required
        const shouldStartFresh =
          sessionStorage.getItem("force_fresh_login") === "true";
        if (shouldStartFresh) {
          sessionStorage.removeItem("force_fresh_login");
          return { ...authState, isAuthenticated: false };
        }
      } catch (e) {
        console.warn("Error in transformAuthState:", e);
      }
    }
    return authState;
  },
};

// Initialize Okta Auth instance
export const oktaAuth = new OktaAuth(oktaConfig);
