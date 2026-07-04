import { useAuth } from "../../auth/useAuth";
import { Navigate } from "react-router-dom";

//Use later if needed
export const RequireRoles = ({ allowedRoles, children }) => {
  const { authState } = useAuth();

  const userRoles = authState?.idToken?.claims?.groups || [];

  const hasAccess = allowedRoles.some((role) => userRoles.includes(role));

  if (!hasAccess) {
    return <Navigate to="/unauthorized" />;
  }

  return children;
};
