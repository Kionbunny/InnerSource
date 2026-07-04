import { Navigate, useLocation } from "react-router-dom";
import PropTypes from "prop-types";
import { useAuth } from "./hooks/useAuth";

const ProtectedRoute = ({ children, fallback = null }) => {
  const { authState, isAuthenticated } = useAuth();
  const location = useLocation();

  if (authState === null) {
    // loginFallback not added in okta dev
    return fallback ?? <div>Loading authentication…</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
};

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
  fallback: PropTypes.node,
};

export default ProtectedRoute;
