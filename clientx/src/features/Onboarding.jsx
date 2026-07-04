import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { TextField, Button, CircularProgress, Grid } from "@mui/material";
import cardStyles from "./Utils/Cards.module.css";
import "./HomePage/HomeCard.css";
import "./Navbar/Navbar.css";

// Initial form state
const initialFormState = {
  title: "",
  description: "",
  skills: "",
  features: "",
  owner: "",
  repoUrl: "",
  technology: "",
  productName: "",
  productTeam: "", // Optional field
};

// Common text field styles
const textFieldStyles = {
  borderRadius: "25px",
  fontSize: "14px",
  width: "80%",
};

const Onboarding = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialFormState);
  const [submitting, setSubmitting] = useState(false);

  // Get the base URL for API calls based on environment
  const serverUrl =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
      ? "http://localhost:8091"
      : window.location.origin;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    // Check required fields
    const mandatoryFields = [
      "title",
      "description",
      "skills",
      "features",
      "owner",
      "repoUrl",
      "technology",
      "productName",
    ];

    if (mandatoryFields.some((field) => !formData[field])) {
      toast.error("Please fill in all mandatory fields");
      return false;
    }

    // Validate email format
    const validDomains = ["hcl.com", "hcl.software", "hcl-software.com"];
    const isValidEmail =
      formData.owner.includes("@") &&
      validDomains.some((domain) => formData.owner.endsWith(domain));

    if (!isValidEmail) {
      toast.error("Please enter a valid HCL email address for the owner");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setSubmitting(true);

    try {
      // Send onboarding request notification
      const requestResponse = await fetch(
        `${serverUrl}/api/send-onboarding-request`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        }
      );

      if (!requestResponse.ok) {
        let errorMessage = "Failed to send request notification";
        try {
          const errorData = await requestResponse.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (parseError) {
          console.error("Error parsing error response:", parseError);
        }

        throw new Error(errorMessage);
      }

      // Save to database if notification was successful
      const dbResponse = await fetch(`${serverUrl}/api/onboarddata`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!dbResponse.ok) {
        console.warn(
          "Database storage may have failed, but request notification was sent"
        );
      }

      // Show success message and navigate home
      toast.success(
        "Project onboarding request submitted successfully! A notification has been sent to the InnerSource team.",
        {
          position: "bottom-center",
          autoClose: 3000,
        }
      );

      setTimeout(() => navigate("/"), 3000);
    } catch (error) {
      console.error("Error in form submission:", error);
      toast.error(
        error.message || "Server connection error. Please try again later.",
        {
          position: "bottom-center",
          autoClose: 5000,
        }
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Render a text field with consistent styling
  const renderTextField = (id, label, required = true) => (
    <TextField
      id={id}
      name={id}
      label={label}
      variant="outlined"
      fullWidth
      margin="normal"
      value={formData[id]}
      onChange={handleChange}
      required={required}
      InputProps={{ style: textFieldStyles }}
      InputLabelProps={{ style: { fontSize: "14px" } }}
    />
  );

  return (
    <div className={cardStyles.bg} style={{ overflow: "auto" }}>
      <nav className="navbar">
        <div className="navbar-brand">
          <span className="brand-text">HCLSoftware</span>{" "}
          <span className="heading2">| InnerSource Project Portal</span>
        </div>
      </nav>

      <div>
        <h1
          style={{
            textAlign: "center",
            fontSize: "30px",
            fontWeight: "bold",
            color: "#333",
          }}
        >
          Onboard a new Project
        </h1>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            width: "100%",
          }}
        >
          <form onSubmit={handleSubmit} style={{ width: "80%" }}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                {renderTextField("title", "Title")}
              </Grid>
              <Grid item xs={12} sm={6}>
                {renderTextField("description", "Description")}
              </Grid>
              <Grid item xs={12} sm={6}>
                {renderTextField("skills", "Skills")}
              </Grid>
              <Grid item xs={12} sm={6}>
                {renderTextField("features", "Features")}
              </Grid>
              <Grid item xs={12} sm={6}>
                {renderTextField("owner", "Owner")}
              </Grid>
              <Grid item xs={12} sm={6}>
                {renderTextField("repoUrl", "URL of repo")}
              </Grid>
              <Grid item xs={12} sm={6}>
                {renderTextField("technology", "Technology used")}
              </Grid>
              <Grid item xs={12} sm={6}>
                {renderTextField("productName", "Product Name")}
              </Grid>
              <Grid item xs={12} sm={6}>
                {renderTextField(
                  "productTeam",
                  "Product Team (optional)",
                  false
                )}
              </Grid>
            </Grid>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: "10px",
                marginTop: "20px",
              }}
            >
              <Button
                type="submit"
                variant="contained"
                disabled={submitting}
                sx={{
                  borderRadius: "20px",
                  padding: "8px 35px",
                  fontSize: "14px",
                  backgroundColor: "#15727a",
                  "&:hover": { backgroundColor: "#03646c" },
                }}
              >
                {submitting ? <CircularProgress size={24} /> : "Submit"}
              </Button>

              <Button
                type="button"
                variant="outlined"
                color="secondary"
                onClick={() => navigate("/")}
                sx={{
                  borderRadius: "20px",
                  padding: "8px 35px",
                  fontSize: "14px",
                  borderColor: "grey",
                  color: "grey",
                  "&:hover": { borderColor: "red", color: "red" },
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
          <ToastContainer />
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
