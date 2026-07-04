# InnerSource Portal Frontend (`clientx`) – Technical Overview

This document describes the architecture, structure, and key integration points of the `clientx` React frontend for the InnerSource Portal.

---

## 1. Technology Stack

- **Base framework**: React 18, bootstrapped with Create React App (CRA)
- **Routing**: `react-router-dom` v6
- **Authentication**: Okta via `@okta/okta-react` and `@okta/okta-auth-js`
- **UI libraries**:
  - Material UI (MUI) v5 (forms, layout controls)
  - `react-bootstrap` and custom CSS
  - `react-icons` for icons
  - `framer-motion` for animations
- **Notifications**: `react-toastify`
- **HTTP client**: Native `fetch` (no global axios instance in the inspected files)
- **Analytics**: Google Analytics (gtag) with custom wrapper
- **Build tooling**: CRA scripts (`react-scripts`), with increased Node memory limits in `package.json`

---

## 2. High-Level Runtime Flow

1. **Entry point**: `src/index.js`
   - Uses `createRoot` to mount `<App />` into `#root`.
   - Imports global styles from `src/global.css`.

2. **Application shell**: `src/App.jsx`
   - Wraps the app with:
     - `<BrowserRouter>` for client-side routing
     - `<AuthProvider>` for Okta auth context
     - `<ToastContainer>` for global toast notifications
   - Calls `initializeAnalytics()` in a `useEffect` to bootstrap Google Analytics as early as possible.

3. **Routing**: `src/routes/AppRoutes.jsx`
   - Declares all public and protected routes via `react-router-dom` v6 `Routes`/`Route`.
   - **Public routes**:
     - `/login` → `LoginPage`
     - `/login/callback` and `/callback` → `LoginCallback` (Okta OAuth callback)
   - **Protected routes** (wrapped in `<ProtectedRoute>`):
     - `/` → `Homescreen`
     - `/homepage` → redirects to `/`
     - `/projects/:projectTitle` → `ProjectDetail`
     - `/form` → `ContributorForm`
     - `/Navbar` → `Navbar` (for testing/standalone use)
     - `/Instructions` → `Instructions`
     - `/data` → `DataComponent`
     - `/formdetails` → `FormDetails`
     - `/onboard` → `Onboarding`
     - `/projects-dashboard` → `ProjectsDashboard`
   - **Fallback**: `*` → redirects to `/`.

4. **Authentication and route protection**:
   - Okta configuration is handled in `features/auth/oktaConfig.js` (not detailed here, but used by `AuthProvider`).
   - Auth state is accessed via `useOktaAuth()` and wrapped by a custom hook `useAuth()`.
   - Protected access is enforced using `ProtectedRoute` and an optional `withAuthMiddleware` HOC.

---

## 3. Source Structure Overview

Top-level of `clientx/src` (abridged):

- `index.js` – React entry point
- `App.jsx` – App shell, router, auth provider, analytics init
- `App.css`, `global.css` – Global styles
- `assets/`
  - `data/repos.json` – Pre-fetched/embedded GitHub repository metadata used by dashboard and project pages
  - image assets used by project pages
- `components/`
  - Shared UI building blocks (e.g., `AccessRequestModal.jsx`, `Banner.jsx`)
- `config/`
  - `envConfig.js` – Base URL and analytics configuration
- `features/`
  - `HomePage/` – Landing page and cards
  - `LoginPage/` – Login UI and form
  - `Navbar/` – Responsive navigation bar
  - `Onboarding.jsx` – Project onboarding form (MUI-based)
  - `ProjectPage/` – Project details page, stats panel, and related helpers
  - `ProjectCards/` – Project list / card components
  - `ProjectsDashboard.jsx` – Admin dashboard for onboarded projects
  - `Forms/` – Contributor and generic forms
  - `HelpPage/` – Help / instructions content
  - `Utils/` – Facets/filters, dropdowns, card styles
  - `auth/` – Okta-based authentication and route guards
- `routes/`
  - `AppRoutes.jsx` – Central router configuration
- `types/` – (if present) shared TS/JS type definitions
- `utils/`
  - `analytics.js` – GA event helpers
  - `analyticsInit.js` – GA initialization

---

## 4. Authentication & Authorization

### 4.1 AuthProvider (`features/auth/AuthProvider.jsx`)

- Wraps the app in Okta's `<Security>` provider.
- Uses React Router's `useNavigate` to implement `restoreOriginalUri`:
  - Navigates to the original URI after successful login.
  - Shows a success toast using `react-toastify` with a custom icon and dark theme.
  - Includes a fallback: if navigation fails, logs error and navigates to `/`.

### 4.2 Auth hook (`features/auth/hooks/useAuth.js`)

- Wraps `useOktaAuth()` from `@okta/okta-react` and exposes:
  - `authState`, `oktaAuth`, `isAuthenticated`
  - `login(opts)` and `logout(opts)` wrapping Okta redirect flows
  - `clearAuthTokens()` which:
    - Clears Okta token manager
    - Removes `okta-token-storage` and other `okta-*` keys from both `localStorage` and `sessionStorage`
    - Removes `okta_login_success` and `userEmail`
    - Sets a `force_fresh_login` flag in `sessionStorage`

### 4.3 Route Guards

- **ProtectedRoute (`features/auth/ProtectedRoute.jsx`)**:
  - Reads `{ authState, isAuthenticated }` from `useAuth()`.
  - While `authState` is `null`: returns a fallback loader (or `fallback` prop if supplied).
  - If **not** authenticated: `<Navigate>` to `/login` with `state.from` pointing to the current location.
  - If authenticated: renders `children`.

- **withAuthMiddleware HOC (`features/auth/withAuthMiddleware.jsx`)**:
  - Higher-order component to wrap arbitrary components with the same logic as `ProtectedRoute`.
  - Optional `loadingComponent` override for custom loading UI.

- **RequireRoles (`features/auth/RequireRoles.jsx`)** (currently unused in most routes):
  - Demonstrates pattern for role-based gating using `authState.idToken.claims.groups`.
  - If user lacks any `allowedRoles`, returns `<Navigate to="/unauthorized" />`.

### 4.4 Admin Detection

- `Navbar` infers admin status via `userEmail` saved in local and/or session storage.
- Admin user: `innersource.portal@hcl-software.com`.
- Admin gets access to an **"Projects Dashboard"** button; others see an **"Add New Project"** entry instead.

---

## 5. Routing & Major Features

### 5.1 Homescreen & Project Cards

- **File**: `features/HomePage/Homescreen.js` (not fully shown here but part of feature set)
- High-level behavior:
  - Displays list of InnerSource projects, typically driven by `assets/data/repos.json` and/or backend.
  - Uses `Navbar` with search, filtering (via `Utils/Facets/Filter`), and navigation.

### 5.2 Project Details (`ProjectDetails.js`)

- Route: `/projects/:projectTitle`
- Responsibilities:
  - Locates the selected repo from `assets/data/repos.json` by normalizing the `_InnerSourceMetadata.title` to match `:projectTitle`.
  - Uses Google Analytics helpers:
    - `trackProjectDetailView(title)` when page loads.
    - `trackAccessRequest(title)` on access-request submission.
  - Renders:
    - **Navbar** with back-to-home behavior.
    - **ProjectBanner**: hero section with project logo and metadata.
    - "About" section formatting `metadata.motivation` using regex splitting into numbered points.
    - "Project Owner(s)" section, supporting single string or array of owners.
    - "Skills" section listing skills tags.
    - (Optional) "Top Contributors" section – currently commented out for performance/UX reasons.
  - Sidebar (`aside`) displays:
    - `StatsPanel` (repository metrics, contribution stats).
    - "View Repository" link with GitHub icon and tooltip text.
    - "Request Access" CTA button (with framer-motion animations) that:
      - Opens `AccessRequestModal` on click.
      - Sends access request to backend on form submit.

#### Access Request Flow

1. User clicks **"Request Access"** → `isModalOpen = true`.
2. `AccessRequestModal` collects `name` and `git_username`.
3. On submit:
   - Shows a styled `toast.loading("Sending access request...")`.
   - Normalizes project name.
   - Calls **`/api/requestAccess`** (relative path) with body:
     ```json
     {
       "email": localStorage.getItem("email"),
       "projectName": normalizedTitle,
       "name": formData.name,
       "git_username": formData.git_username
     }
     ```
   - Interprets HTTP status:
     - `200` → success toast
     - `409` → "Access request already exists" warning toast
     - Other → generic error toast
   - On network error → center-positioned error toast and console logging.

> **Note**: On Azure, the `/api` prefix is reverse-proxied by nginx (see backend/nginx configuration) to the Node.js backend.

### 5.3 Projects Dashboard (`ProjectsDashboard.jsx`)

- Route: `/projects-dashboard` (admin only via Navbar)
- Main behaviors:
  - Loads projects **locally** from `assets/data/repos.json` (no API call for listing).
  - Transforms each repo into a normalized shape for table display and email templates.
  - Displays a table with project details (title, owner, tech, product name, repo URL, date, actions).

- **Boarding pass email flow**:
  - Primary endpoint: `POST {serverUrl}/api/send-boarding-pass`
  - Fallback endpoint (if primary fails): `POST http://localhost:3001/api/send-boarding-pass`
  - Uses `AbortSignal.timeout(10000)` to bound request time.
  - On success: shows success toast and logs response.
  - On failure:
    - Displays a detailed error toast with message and suggestion to check server on port `8091`.
    - Shows an info toast about file-based fallback in the backend (test-output directory).

- There are also controls for refreshing from local `repos.json` and for navigating back home.

### 5.4 Onboarding (`Onboarding.jsx`)

- Route: `/onboard`
- Functionality:
  - Collects a new project request via a form (title, description, skills, features, owner email, repo URL, technology, product name, optional product team).
  - Validates:
    - Required fields present.
    - `owner` email ends with a valid HCL domain (`hcl.com`, `hcl.software`, `hcl-software.com`).
  - POSTs to backend using environment-aware `serverUrl`:
    - `POST {serverUrl}/api/send-onboarding-request` (notification)
    - `POST {serverUrl}/api/onboarddata` (database storage)
  - Uses MUI `TextField`, `Button`, `Grid` for layout and styling.
  - Provides clear success and error toasts and navigates back to `/` after successful submission.

### 5.5 Navbar (`Navbar.js`)

- Appears on Homescreen and some feature pages.
- Features:
  - Responsive layout with `isMobile` toggle and hamburger menu for small screens.
  - Search box (delegates to parent via `onChange` prop) with clear button when text is present.
  - Admin and non-admin variants:
    - **Admin**: "Projects Dashboard" button
    - **Non-admin**: "Add New Project" (`/onboard`)
  - "Getting Started" button: opens a static PDF from `public/innersource_getting_started.pdf`.
  - "Logout" button: uses `useAuth()` to call `logout` and `clearAuthTokens` and clears local user state.

---

## 6. Configuration & Environment

### 6.1 envConfig (`config/envConfig.js`)

- `getBaseUrl()`:
  - If `NODE_ENV === "development"` **and** running on `localhost`:
    - Returns `REACT_APP_DEV_ALT_BASE_URL` if port is `3001`.
    - Else returns `REACT_APP_DEV_BASE_URL`.
  - Otherwise returns `REACT_APP_BASE_URL`.
- `analyticsConfig`:
  - `trackingId` from `REACT_APP_GA_TRACKING_ID` (or empty string if unset).
  - `enabled` is derived boolean from presence of tracking ID.
  - Defines shared event categories/actions for analytics.

### 6.2 Analytics Initialization (`utils/analyticsInit.js`)

- `initializeAnalytics()`:
  - Guards against missing `trackingId` and Do Not Track browser setting.
  - Intended to be disabled in development unless `REACT_APP_ENABLE_ANALYTICS_IN_DEV` is explicitly set.
  - Dynamically appends `<script src="https://www.googletagmanager.com/gtag/js?id=...">` to `<head>`.
  - Initializes `window.dataLayer` and `window.gtag`.
  - Calls `gtag("config", trackingId, ...)` to start tracking page views.

### 6.3 Analytics helpers (`utils/analytics.js`)

- Provides small wrapper functions around `window.gtag`:
  - `sendGAEvent(category, action, label, value)`
  - `sendGAPageView(pagePath)`
  - `trackButtonClick(buttonName, additionalInfo)`
  - `trackProjectView(projectName)`
  - `trackProjectCardView(projectName)`
  - `trackProjectDetailView(projectName)`
  - `trackAccessRequest(projectName)`
  - `trackSearch(searchTerm, resultCount)`

These are used by pages like `ProjectDetails.js` to record key user actions.

---

## 7. Backend Integration Points

The frontend communicates with backend services via `fetch` calls and relative `/api` paths, with environment-aware base URLs where applicable.

Key endpoints observed:

- `POST {serverUrl}/api/send-onboarding-request` – onboarding notification (Onboarding form)
- `POST {serverUrl}/api/onboarddata` – persist onboarding data
- `POST {serverUrl}/api/send-boarding-pass` – send "boarding pass" email to project owner
- `POST http://localhost:3001/api/send-boarding-pass` – fallback for local development
- `POST /api/requestAccess` – request project repository access from `ProjectDetails` modal

On Azure, a reverse proxy (nginx) is used so that frontend calls `/api/...` and nginx forwards to the backend container.

---

## 8. Error Handling & UX Patterns

- **Toasts**: The app uses `react-toastify` for most user feedback:
  - Success toasts on successful submissions and actions.
  - Error toasts on network or server failures.
  - Informational toasts for fallback behaviors (e.g., boarding pass saved to file on server when email fails).
- **Form validation**:
  - Onboarding form validates presence of mandatory fields and HCL email format.
- **Loading states**:
  - `ProjectsDashboard` and `ProjectDetails` show explicit loading text while fetching or transforming data.
  - `ProtectedRoute` and `withAuthMiddleware` show a simple "Loading authentication…" message while auth is initializing.

---

## 9. Extending the Frontend

### 9.1 Adding a New Protected Route

1. Create a React component under `src/features/...`, e.g. `src/features/Reports/ReportsPage.jsx`.
2. Import it and wrap with `ProtectedRoute` in `AppRoutes.jsx`:

```jsx
import ReportsPage from "../features/Reports/ReportsPage";
// ...
<Route
  path="/reports"
  element={
    <ProtectedRoute>
      <ReportsPage />
    </ProtectedRoute>
  }
/>
```

### 9.2 Calling Backend APIs

- Prefer using a single base URL helper (`getBaseUrl()` from `envConfig`) where possible.
- For local development, the patterns used elsewhere are:
  - Use `window.location.origin` in non-local or deployed environments.
  - Use explicit `http://localhost:8091` (backend service) for local backend.
- Keep error handling consistent with existing patterns:
  - Wrap `fetch` in `try/catch`.
  - Show user-friendly toast messages on failures.

### 9.3 Adding Analytics for a New Feature

- Use helpers from `utils/analytics.js`, e.g.:

```js
import { trackButtonClick } from "../utils/analytics";

const handleClick = () => {
  trackButtonClick("NewFeatureButton", "Some extra context");
};
```

- Ensure analytics is configured via environment variables before relying on metrics.

---

## 10. Summary

The `clientx` frontend is a React 18 + CRA application that:

- Uses Okta for SSO and authenticated routing.
- Presents InnerSource project data from a pre-fetched JSON asset and backend APIs.
- Provides a rich project details page with analytics and access-request flows.
- Includes an onboarding form and an admin-focused projects dashboard for managing InnerSource projects.
- Integrates Google Analytics in a privacy-aware and environment-aware manner.

This document should serve as a starting point for engineers onboarding to the frontend, and as a reference when adding new routes, features, or integrations.
