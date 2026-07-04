/**
 * Google Analytics utility functions for tracking events and page views
 */

import { analyticsConfig } from "../config/envConfig";

// Send a custom event to Google Analytics
function sendGAEvent(eventCategory, eventAction, eventLabel, eventValue) {
  if (window.gtag) {
    window.gtag("event", eventAction, {
      event_category: eventCategory,
      event_label: eventLabel || null,
      value: eventValue || null,
    });
  } else {
    console.warn("Google Analytics not loaded");
  }
}

// Track page views
function sendGAPageView(pagePath) {
  console.log("Using GA Tracking ID:", analyticsConfig.trackingId);
  if (window.gtag) {
    window.gtag("config", analyticsConfig.trackingId, {
      page_path: pagePath,
    });
  } else {
    console.warn("Google Analytics not loaded");
  }
}

// Track user interactions like button clicks
function trackButtonClick(buttonName, additionalInfo) {
  sendGAEvent("User Interaction", "Button Click", buttonName, additionalInfo);
}

// Track project views
function trackProjectView(projectName) {
  sendGAEvent("Project", "View", projectName);
}

// Track project card views (when viewing from listing)
function trackProjectCardView(projectName) {
  sendGAEvent("Project", "Card View", projectName);
}

// Track project detail views (when viewing full project page)
function trackProjectDetailView(projectName) {
  sendGAEvent("Project", "Detail View", projectName);
}

// Track access requests
function trackAccessRequest(projectName) {
  sendGAEvent("Project", "Access Request", projectName);
}

// Track search actions
function trackSearch(searchTerm, resultCount) {
  sendGAEvent("User Interaction", "Search", searchTerm, resultCount);
}

export {
  sendGAEvent,
  sendGAPageView,
  trackButtonClick,
  trackProjectView,
  trackProjectCardView,
  trackProjectDetailView,
  trackAccessRequest,
  trackSearch,
};
