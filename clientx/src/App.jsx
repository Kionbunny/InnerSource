import { BrowserRouter } from "react-router-dom";
import { useEffect } from "react";
import { AuthProvider } from "./features/auth/AuthProvider";
import AppRoutes from "./routes/AppRoutes";
import { ToastContainer } from "react-toastify";
import { initializeAnalytics } from "./utils/analyticsInit";

const App = () => {
  // Initialize Google Analytics when the app loads
  useEffect(() => {
    initializeAnalytics();
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
      <ToastContainer />
    </BrowserRouter>
  );
};

export default App;
