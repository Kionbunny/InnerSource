import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import reposData from "../../assets/data/repos.json";
import "../Utils/Facets/Filter.css";
import { useLocation } from "react-router-dom";

import {
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  CircularProgress,
  Grid,
} from "@mui/material";

const Form = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    employeeName: "",
    projects: "",
    hclEmail: "",
    baseLocation: "",
    projectContribution: "",
    primarySkills: "",
    secondarySkills: "",
    weeklyHours: "",
    owner_id: "",
  });
  const location = useLocation();
  const [emailError, setEmailError] = useState("");
  const [projectContributions, setProjectContributions] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Get the base URL for API server
  const getBaseUrl = () => {
    const isLocalhost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";

    if (isLocalhost) {
      // For local development
      return "http://localhost:8091"; // Updated to use port 8091 to match docker-compose configuration
    } else {
      // For production - use the same origin for the backend API
      return window.location.origin;
    }
  };

  const serverUrl = getBaseUrl();

  useEffect(() => {
    fetchProjectContributions();
  }, []);

  const fetchProjectContributions = async () => {
    try {
      const contributions = reposData.map((repo) => ({
        title: repo._InnerSourceMetadata.title,
        owner_id: repo._InnerSourceMetadata.owner_id,
      }));
      setProjectContributions(contributions);
    } catch (error) {
      console.error("Error fetching project contributions:", error);
    }
  };

  const Handlehome = () => {
    navigate("/");
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (e.target.name === "hclEmail") {
      validateEmail(e.target.value);
    }

    if (e.target.name === "projectContribution") {
      const [projectTitle, owner_Id] = e.target.value.split(",");
      setFormData({
        ...formData,
        projectContribution: projectTitle,
        owner_id: owner_Id,
      });
    }
  };

  const validateEmail = (email) => {
    const regex =
      /(?:[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*|"(?:[\x01-\x0f\x21-\x7e\x80-\xff]|\\[[\x01-\x0f\x21-\x7e\x80-\xff]])*")@(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}|\[(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]\.){3}(?:[0-9]{1,3})\]))(?::([0-9]{1,5}))?$/;
    const isValid =
      regex.test(email) &&
      (email.endsWith("hcl.com") ||
        email.endsWith("hcl.software") ||
        email.endsWith("hcl-software.com"));

    setEmailError(isValid ? "" : "Please enter a valid HCL email address");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const mandatoryFields = [
      "employeeName",
      "projects",
      "projectContribution",
      "primarySkills",
    ];
    const isEmptyField = mandatoryFields.some((field) => !formData[field]);
    if (isEmptyField) {
      toast.error("Please fill in all mandatory fields");
      return;
    }

    if (emailError) {
      toast.error("Please enter a valid HCL email address");
      return;
    }
    setSubmitting(true);
    try {
      // Use serverUrl instead of relative path to ensure the request reaches the correct server
      const response = await fetch(`${serverUrl}/api/submitform`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const responseData = await response.json();

      if (response.status === 200) {
        toast.success(
          "Form submitted successfully! Redirecting to homepage...",
          {
            position: "bottom-center",
            autoClose: 3000,
            style: { fontSize: "1rem" },
          }
        );
        setTimeout(() => navigate("/"), 3000);
      } else if (response.status === 400) {
        toast.warn(
          responseData.error ||
            "Duplicate submission detected. Please try again.",
          {
            position: "bottom-center",
            autoClose: 5000,
            style: { fontSize: "1.4rem" },
          }
        );
      } else {
        toast.error(
          responseData.error || "Error during submission. Please try again.",
          {
            position: "bottom-center",
            autoClose: 5000,
            style: { fontSize: "1.4rem" },
          }
        );
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error("Network error during submission. Please try again later.", {
        position: "bottom-center",
        autoClose: 5000,
        style: { fontSize: "1.4rem" },
      });
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="formContainer">
      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <TextField
              id="employeeName"
              name="employeeName"
              label="Employee Name"
              variant="outlined"
              fullWidth
              margin="normal"
              value={formData.employeeName}
              onChange={handleChange}
              required
              InputProps={{
                style: { borderRadius: "25px", fontSize: "14px" },
              }}
              InputLabelProps={{
                style: { fontSize: "14px" },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              id="projects"
              name="projects"
              label="Projects"
              variant="outlined"
              fullWidth
              margin="normal"
              value={formData.projects}
              onChange={handleChange}
              required
              InputProps={{
                style: { borderRadius: "25px", fontSize: "14px" },
              }}
              InputLabelProps={{
                style: { fontSize: "14px" },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              id="hclEmail"
              name="hclEmail"
              label="HCL Email"
              variant="outlined"
              fullWidth
              margin="normal"
              value={formData.hclEmail}
              onChange={handleChange}
              error={!!emailError}
              helperText={emailError}
              required
              InputProps={{
                style: { borderRadius: "25px", fontSize: "14px" },
              }}
              InputLabelProps={{
                style: { fontSize: "14px" },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              id="baseLocation"
              name="baseLocation"
              label="Base Location"
              variant="outlined"
              fullWidth
              margin="normal"
              value={formData.baseLocation}
              onChange={handleChange}
              required
              InputProps={{
                style: { borderRadius: "25px", fontSize: "14px" },
              }}
              InputLabelProps={{
                style: { fontSize: "14px" },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth margin="normal" required>
              <InputLabel
                id="projectContributionLabel"
                style={{ fontSize: "14px" }}
              >
                Project Contribution
              </InputLabel>
              <Select
                labelId="projectContributionLabel"
                id="projectContribution"
                name="projectContribution"
                label="Project Contribution"
                value={
                  formData.projectContribution
                    ? `${formData.projectContribution},${formData.owner_id}`
                    : ""
                }
                onChange={handleChange}
                renderValue={(selected) => {
                  const [projectTitle] = selected.split(",");
                  return projectTitle;
                }}
                sx={{ borderRadius: "25px", fontSize: "14px" }}
              >
                {projectContributions.map((contribution) => (
                  <MenuItem
                    key={contribution.owner_id}
                    value={`${contribution.title},${contribution.owner_id}`}
                  >
                    {contribution.title}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              id="primarySkills"
              name="primarySkills"
              label="Primary Skills"
              variant="outlined"
              fullWidth
              margin="normal"
              value={formData.primarySkills}
              onChange={handleChange}
              required
              InputProps={{
                style: { borderRadius: "25px", fontSize: "14px" },
              }}
              InputLabelProps={{
                style: { fontSize: "14px" },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              id="secondarySkills"
              name="secondarySkills"
              label="Secondary Skills"
              variant="outlined"
              fullWidth
              margin="normal"
              value={formData.secondarySkills}
              onChange={handleChange}
              InputProps={{
                style: { borderRadius: "25px", fontSize: "14px" },
              }}
              InputLabelProps={{
                style: { fontSize: "14px" },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth margin="normal" required>
              <InputLabel id="weeklyHoursLabel" style={{ fontSize: "14px" }}>
                Weekly Hours you can contribute
              </InputLabel>
              <Select
                labelId="weeklyHoursLabel"
                id="weeklyHours"
                name="weeklyHours"
                value={formData.weeklyHours}
                label="Weekly Hours you can contribute"
                onChange={handleChange}
                sx={{ borderRadius: "25px", fontSize: "14px" }}
              >
                <MenuItem value="" disabled>
                  Select Weekly Hours
                </MenuItem>
                <MenuItem value="Less than 4 hours">Less than 4 hours</MenuItem>
                <MenuItem value="4-8 hours">4-8 hours</MenuItem>
                <MenuItem value="8-12 hours">8-12 hours</MenuItem>
                <MenuItem value="12-20 hours">12-20 hours</MenuItem>
                <MenuItem value="More than 20 hours">
                  More than 20 hours
                </MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        <div className="buttonContainer">
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={submitting}
            sx={{
              borderRadius: "20px",
              padding: "8px 35px",
              fontSize: "14px",
              backgroundColor: "#15727a",
              "&:hover": {
                backgroundColor: "#03646c",
              },
            }}
          >
            {submitting ? <CircularProgress size={24} /> : "Submit"}
          </Button>
          <Button
            type="button"
            variant="outlined"
            color="secondary"
            onClick={Handlehome}
            sx={{
              borderRadius: "20px",
              padding: "8px 35px",
              fontSize: "14px",
              borderColor: "grey",
              color: "grey",
              "&:hover": {
                borderColor: "red",
                color: "red",
              },
            }}
          >
            Cancel
          </Button>
        </div>
      </form>
      <ToastContainer />
    </div>
  );
};
export default Form;
