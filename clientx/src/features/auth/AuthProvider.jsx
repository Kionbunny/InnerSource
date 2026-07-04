import { Security } from "@okta/okta-react";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { oktaAuth } from "./oktaConfig";
import { toast, Bounce } from "react-toastify";
import { FaLockOpen } from "react-icons/fa";
import { dark } from "@mui/material/styles/createPalette";
/**
 * AuthProvider wraps your app with Okta's Security context.
 * restoreOriginalUri safely navigates back after sign-in.
 */

const successMsg = () =>
  toast.info(
    <span
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        whiteSpace: "nowrap",
      }}
    >
      <FaLockOpen style={{ color: "#4caf50" }} />
      You are successfully logged in!
    </span>,
    {
      position: "bottom-center",
      autoClose: 2500,
      hideProgressBar: false,
      closeOnClick: false,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: "dark",
      transition: Bounce,
    }
  );

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();

  const restoreOriginalUri = async (_oktaAuth, originalUri) => {
    try {
      const target = originalUri || "/";
      successMsg();
      navigate(target, { replace: true });
    } catch (err) {
      console.error("restoreOriginalUri navigation failed:", err);
      try {
        successMsg();
        navigate("/", { replace: true });
      } catch (err2) {
        console.error("Fallback navigation also failed:", err2);
      }
    }
  };

  return (
    <Security oktaAuth={oktaAuth} restoreOriginalUri={restoreOriginalUri}>
      {children}
    </Security>
  );
};

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export default AuthProvider;
