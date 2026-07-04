export const getBaseUrl = () => {
  const isDevelopment = process.env.NODE_ENV === "development";
  const isLocalhost = window.location.hostname === "localhost";

  if (isDevelopment && isLocalhost) {
    const port = window.location.port;
    return port === "3001"
      ? process.env.REACT_APP_DEV_ALT_BASE_URL
      : process.env.REACT_APP_DEV_BASE_URL;
  } else {
    return process.env.REACT_APP_BASE_URL;
  }
};

// Google Analytics configuration
export const analyticsConfig = {
  // Use environment variable if available, otherwise fallback to empty string
  // This prevents accidental leakage of tracking ID if env var is missing
  trackingId: process.env.REACT_APP_GA_TRACKING_ID || "",
  

  // Enable/disable analytics entirely
  enabled: Boolean(process.env.REACT_APP_GA_TRACKING_ID),

  // Privacy settings
  anonymizeIp: true,
  respectDoNotTrack: true,

  // Event categories
  categories: {
    PROJECT: "Project",
    USER_INTERACTION: "User Interaction",
    NAVIGATION: "Navigation",
    ACCESS: "Access Request",
  },

  // Event actions
  actions: {
    VIEW: "View",
    CLICK: "Click",
    REQUEST: "Request",
    SEARCH: "Search",
  },
};
