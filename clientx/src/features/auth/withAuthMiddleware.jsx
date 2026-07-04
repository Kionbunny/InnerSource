import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";

/** Behavior:
 * - While authState is initializing (null) it returns a Loading UI (no flashes).
 * - If not authenticated, it renders a <Navigate /> to /login with `state.from`.
 * - If authenticated, it renders the wrapped component with forwarded props.
 */
export const withAuthMiddleware = (
  WrappedComponent,
  { loadingComponent = null } = {}
) => {
  const WithAuth = (props) => {
    const { authState, isAuthenticated } = useAuth();
    const location = useLocation();

    // Auth is still initializing
    if (authState === null) {
      // Show provided loadingComponent or a sane default
      return loadingComponent ?? <div>Loading authentication…</div>;
    }

    // If not authenticated, redirect to login page and include original location
    if (!isAuthenticated) {
      return <Navigate to="/login" replace state={{ from: location }} />;
    }

    return <WrappedComponent {...props} />;
  };

  WithAuth.propTypes = {
    // allow any props to be forwarded
  };

  // for debugging in React devtools
  //   const wrappedName =
  //     WrappedComponent.displayName || WrappedComponent.name || "Component";
  //   WithAuth.displayName = `withAuthMiddleware(${wrappedName})`;

  return WithAuth;
};

export default withAuthMiddleware;
