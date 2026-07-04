import React, { useState, useCallback, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/hooks/useAuth";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./LoginPage.css";
import { FaSpinner, FaUser } from "react-icons/fa";
import banner from "../../assets/images/banner.png";

// Constants
const EMAIL_DOMAIN = "@hcl-software.com";
const LOGIN_TIMEOUT_MS = 8000;
const SUCCESS_REDIRECT_DELAY_MS = 1000;

const LoginPage = () => {
  const { login, isAuthenticated } = useAuth(); // ✅ Use AuthProvider
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  // UI state
  const [email, setEmail] = useState("");
  const [isEmailValid, setIsEmailValid] = useState(true);
  const [emailError, setEmailError] = useState("");
  const [authError, setAuthError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoginSuccess, setIsLoginSuccess] = useState(false);
  const [isLongLoading, setIsLongLoading] = useState(false);
  const [timeoutId, setTimeoutId] = useState(null);

  // ✅ Email validation
  const validateEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      setIsEmailValid(false);
      setEmailError("Invalid email format");
      return false;
    }
    if (!value.endsWith(EMAIL_DOMAIN)) {
      setIsEmailValid(false);
      setEmailError("Please use your HCL Software email address");
      return false;
    }
    setIsEmailValid(true);
    setEmailError("");
    return true;
  };

  // ✅ Login handler
  const handleLogin = useCallback(async () => {
    if (!validateEmail(email)) return;
    localStorage.setItem("email", email); // Store email for later use
    setIsLoading(true);
    setAuthError(null);

    // Store email temporarily
    sessionStorage.setItem("login_email", email);

    try {
      // Set long loading fallback
      const loginTimeoutId = setTimeout(() => {
        setIsLongLoading(true);
        toast.warning("Authentication is taking longer than expected.", {
          position: "bottom-center",
          autoClose: false,
        });
      }, LOGIN_TIMEOUT_MS);

      setTimeoutId(loginTimeoutId);

      // ✅ Use your AuthProvider login method
      await login({ originalUri: from });

      // We don't wait here — Okta will redirect to callback, and authState updates
    } catch (error) {
      setIsLoading(false);
      setIsLongLoading(false);
      setAuthError(error);
      clearTimeout(timeoutId);
      toast.error(getErrorMessage(error), {
        position: "bottom-center",
        autoClose: 5000,
      });
    }
  }, [email, from, login, timeoutId]);

  // ✅ Watch for successful login
  useEffect(() => {
    if (isAuthenticated) {
      setIsLoginSuccess(true);
      toast.success("Login successful. Redirecting...", {
        position: "bottom-center",
        autoClose: 2000,
      });

      setTimeout(() => {
        navigate(from, { replace: true });
      }, SUCCESS_REDIRECT_DELAY_MS);
    }
  }, [isAuthenticated, navigate, from]);

  const retryLogin = () => {
    setAuthError(null);
    setIsLoading(false);
  };

  const emergencyContinue = () => {
    setIsLoginSuccess(true);
    navigate("/", { replace: true });
  };

  const handleRetryAuthentication = () => {
    clearTimeout(timeoutId);
    toast.dismiss();
    setIsLoading(false);
    setIsLongLoading(false);
    setTimeout(() => handleLogin(), 500);
  };

  const getErrorMessage = (error) => {
    if (error?.errorCode === "E0000015") {
      return "You do not have permission to access this feature.";
    } else if (error?.error_description?.includes("redirect_uri")) {
      return `Redirect URI error: ${error.error_description}`;
    } else if (error?.name === "AuthApiError") {
      return `Authentication API error: ${error.errorSummary || error.message}`;
    } else if (error?.message?.includes("Network error")) {
      return "Network error. Please check your connection.";
    } else if (
      error?.message?.includes("timeout") ||
      error?.message?.includes("504")
    ) {
      return "Request timed out. Please try again.";
    }
    return "Authentication failed. Please try again.";
  };

  return (
    <div className="login-page">
      <div className="login-navbar">
        <div className="login-navbar-brand">
          <span className="login-brand-text">HCLSoftware</span>
          <span className="login-heading"> | InnerSource Project Portal</span>
        </div>
      </div>

      <div className="login-background">
        <img src={banner} alt="Background" className="login-bg-image" />
        <div className="login-bg-overlay"></div>
      </div>

      <div className={`login-card ${isLoginSuccess ? "success" : ""}`}>
        <div className="card-glow"></div>

        <div className="login-header">
          <h2>Sign In</h2>
          <p>Access the InnerSource Project Portal</p>
          <p className="login-domain-note">
            <small>Please use your company email address</small>
          </p>
        </div>

        <div className="login-animation">
          <div
            className={`circle-container ${isLoginSuccess ? "success" : ""}`}
          >
            {isLoginSuccess ? (
              <div className="checkmark">✓</div>
            ) : (
              <>
                <div className="circle circle-1"></div>
                <div className="circle circle-2"></div>
                <div className="circle circle-3"></div>
                <div className="user-icon-center">
                  <FaUser />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Show Email input */}
        {!isLoginSuccess && !authError && (
          <div className="login-input-group">
            <input
              type="email"
              name="email"
              autoComplete="email"
              className={`login-input ${!isEmailValid ? "invalid" : ""}`}
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              autoFocus
            />
            {!isEmailValid && <p className="login-error">{emailError}</p>}
          </div>
        )}

        {/* Error message */}
        {!isLoginSuccess && authError && (
          <div className="login-error-container">
            <p className="login-error">
              There was a problem signing you in. Please try again.
            </p>
            <button className="retry-button" onClick={retryLogin}>
              Try Again
            </button>
          </div>
        )}

        {/* Buttons */}
        {!isLoginSuccess && !authError && (
          <div className="login-buttons">
            <button
              className={`okta-button ${isLoading ? "loading" : ""}`}
              onClick={handleLogin}
              disabled={isLoading || !email}
            >
              {isLoading ? (
                <>
                  <FaSpinner className="spinner" />
                  <span>Signing in...</span>
                </>
              ) : (
                "Sign in with Okta"
              )}
            </button>

            {isLongLoading && (
              <div className="timeout-recovery">
                <p>Authentication is taking longer than expected.</p>
                <div className="recovery-actions">
                  <button
                    className="retry-button"
                    onClick={handleRetryAuthentication}
                  >
                    Retry Authentication
                  </button>
                  <button
                    className="continue-button"
                    onClick={emergencyContinue}
                  >
                    Continue to Homepage
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {isLoginSuccess && (
          <div className="success-message">
            <p>Successfully authenticated!</p>
            <button
              className="manual-redirect-button"
              onClick={() => navigate("/")}
            >
              Click here if not redirected automatically
            </button>
          </div>
        )}

        <div className="login-info">
          <p>Single Sign-On Authentication</p>
          <p className="login-secure-text">
            <small>Secure enterprise login</small>
          </p>
        </div>
      </div>

      <ToastContainer />
    </div>
  );
};

export default LoginPage;
