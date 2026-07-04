/**
 * Google Analytics initialization module
 * This module loads the Google Analytics script and initializes tracking
 */

import { analyticsConfig } from "../config/envConfig";

/**
 * Initialize Google Analytics tracking
 * This function should be called as early as possible in the application lifecycle
 */
export function initializeAnalytics() {
  // Don't initialize if tracking ID is missing
  if (!analyticsConfig.trackingId) {
    console.log("Analytics disabled: No tracking ID provided");
    return;
  }

  // Check if Do Not Track is enabled and respect it if configured
  if (
    analyticsConfig.respectDoNotTrack &&
    (navigator.doNotTrack === "1" ||
      navigator.doNotTrack === "yes" ||
      window.doNotTrack === "1")
  ) {
    console.log("Analytics disabled: Respecting Do Not Track setting");
    return;
  }

  // Don't initialize in development unless explicitly enabled
  if (
    process.env.NODE_ENV === "development" &&
    process.env.REACT_APP_ENABLE_ANALYTICS_IN_DEV
  ) {
    console.log(
      "Analytics disabled in development. Set REACT_APP_ENABLE_ANALYTICS_IN_DEV to enable."
    );
    return;
  }

  // Create script element for Google Analytics
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${analyticsConfig.trackingId}`;

  // Handle script loading errors
  script.onerror = () => {
    console.error("Failed to load Google Analytics script");
  };

  // Add script to document
  document.head.appendChild(script);

  // Initialize dataLayer if not already initialized
  window.dataLayer = window.dataLayer || [];

  // Initialize the tracking function
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };

  // Basic gtag configuration
  window.gtag("js", new Date());

  // Configure with the tracking ID from config
  window.gtag("config", analyticsConfig.trackingId, {
    send_page_view: true,
    anonymize_ip: analyticsConfig.anonymizeIp,
  });

  // Don't log the tracking ID in production for security
  if (process.env.NODE_ENV === "development") {
    console.log(
      `Google Analytics initialized with tracking ID: ${analyticsConfig.trackingId}`
    );
  } else {
    console.log("Google Analytics initialized successfully");
  }
}
