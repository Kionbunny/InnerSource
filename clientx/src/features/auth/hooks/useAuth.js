// src/auth/hooks/useAuth.js
import { useMemo } from "react";
import { useOktaAuth } from "@okta/okta-react";

export const useAuth = () => {
  const { authState, oktaAuth } = useOktaAuth();

  const isAuthenticated = useMemo(
    () => !!authState?.isAuthenticated,
    [authState]
  );

  const login = async (opts) => {
    try {
      await oktaAuth.signInWithRedirect(opts);
      console.log("Showing login success toast");
    } catch (err) {
      console.error("Login failed:", err);
      throw err;
    }
  };

  const logout = async (opts) => {
    try {
      await oktaAuth.signOut(opts);
    } catch (err) {
      console.error("Logout failed:", err);
      throw err;
    }
  };

  const clearAuthTokens = () => {
    try {
      // Clear token manager
      oktaAuth.tokenManager.clear();

      // Clear Okta storage from both localStorage and sessionStorage
      [localStorage, sessionStorage].forEach((storage) => {
        // Remove specific Okta storage
        storage.removeItem("okta-token-storage");

        // Clear any other okta- prefixed items
        Object.keys(storage)
          .filter((key) => key.startsWith("okta-"))
          .forEach((key) => storage.removeItem(key));
      });

      // Clear user data
      localStorage.removeItem("okta_login_success");
      localStorage.removeItem("userEmail");

      // Force fresh login next time
      sessionStorage.setItem("force_fresh_login", "true");
    } catch (error) {
      console.error("Error clearing auth tokens:", error);
    }
  };

  return {
    login,
    logout,
    isAuthenticated,
    authState,
    oktaAuth,
    clearAuthTokens,
  };
};

export default useAuth;
