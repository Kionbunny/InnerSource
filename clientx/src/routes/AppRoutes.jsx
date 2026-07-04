import { Routes, Route, Navigate } from "react-router-dom";
import "../App.css";
import Homescreen from "../features/HomePage/Homescreen";
import ContributorForm from "../features/Forms/ContributorForm";
import Navbar from "../features/Navbar/Navbar";
import Instructions from "../features/HelpPage/Instructions";
import DataComponent from "../features/DataComponent";
import FormDetails from "../features/LoginPage/FormDetails";
import Onboarding from "../features/Onboarding";
import LoginPage from "../features/LoginPage/LoginPage";
import ProjectsDashboard from "../features/ProjectsDashboard";
import "react-toastify/dist/ReactToastify.css";
import ProjectDetail from "../features/ProjectPage/ProjectDetails";
import ProtectedRoute from "../features/auth/ProtectedRoute";
import { LoginCallback } from "@okta/okta-react";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/login/callback" element={<LoginCallback />} />
      <Route path="/callback" element={<LoginCallback />} />

      {/* Protected routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Homescreen />
          </ProtectedRoute>
        }
      />
      <Route path="/homepage" element={<Navigate to="/" replace />} />
      <Route
        path="/projects/:projectTitle"
        element={
          <ProtectedRoute>
            <ProjectDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/form"
        element={
          <ProtectedRoute>
            <ContributorForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/Navbar"
        element={
          <ProtectedRoute>
            <Navbar />
          </ProtectedRoute>
        }
      />
      <Route
        path="/Instructions"
        element={
          <ProtectedRoute>
            <Instructions />
          </ProtectedRoute>
        }
      />
      <Route
        path="/data"
        element={
          <ProtectedRoute>
            <DataComponent />
          </ProtectedRoute>
        }
      />
      <Route
        path="/formdetails"
        element={
          <ProtectedRoute>
            <FormDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/onboard"
        element={
          <ProtectedRoute>
            <Onboarding />
          </ProtectedRoute>
        }
      />
      <Route
        path="/projects-dashboard"
        element={
          <ProtectedRoute>
            <ProjectsDashboard />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
