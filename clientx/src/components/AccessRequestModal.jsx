import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./AccessRequestModal.css";

const AccessRequestModal = ({
  isOpen,
  onClose,
  onSubmit,
  projectName,
  repoUrl,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    git_username: "",
  });

  const [errors, setErrors] = useState({});

  // Determine git username placeholder based on repo URL
  const gitUsernamePlaceholder = useMemo(() => {
    if (!repoUrl) return "Enter your git username";

    if (repoUrl.includes("github.com")) {
      return "Input github username";
    } else if (repoUrl.includes("github01.hclpnp.com")) {
      return "Input github01 username";
    }
    return "Enter your git username";
  }, [repoUrl]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!formData.git_username.trim()) {
      newErrors.git_username = "Git username is required";
    } else if (!/^[a-zA-Z0-9-_]+$/.test(formData.git_username)) {
      newErrors.git_username = "Invalid git username format";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleClose = () => {
    setFormData({
      name: "",
      git_username: "",
    });
    setErrors({});
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-overlay"
          onClick={handleClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          <motion.div
            className="modal-container"
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.8, opacity: 0, y: -50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: -50 }}
            transition={{
              duration: 0.4,
              ease: [0.4, 0, 0.2, 1], // cubic-bezier for smooth easing
            }}
          >
            <div className="modal-header">
              <h2>Request Access to {projectName}</h2>
              <button className="modal-close-btn" onClick={handleClose}>
                &times;
              </button>
            </div>

            <div className="modal-body">
              {/* Warning Message */}
              <div className="warning-box">
                <div className="warning-icon">⚠️</div>
                <div className="warning-text">
                  <strong>Please note:</strong> If you do not have access to
                  gh01 repositories, you'll need to raise a service request
                  through{" "}
                  <a
                    href="https://digitalconnect.hcl-software.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="warning-link"
                  >
                    Digital Connect
                  </a>
                  .
                  <br />
                  <span className="warning-category">
                    Category Path: Application Access Management → Proceed →
                    Fill out the form with appropriate details → Submit
                  </span>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="name">
                    Name <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className={errors.name ? "input-error" : ""}
                  />
                  {errors.name && (
                    <span className="error-message">{errors.name}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="git_username">
                    Git Username <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    id="git_username"
                    name="git_username"
                    value={formData.git_username}
                    onChange={handleChange}
                    placeholder={gitUsernamePlaceholder}
                    className={errors.git_username ? "input-error" : ""}
                  />
                  {errors.git_username && (
                    <span className="error-message">{errors.git_username}</span>
                  )}
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn-cancel"
                    onClick={handleClose}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-submit">
                    Submit Request
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AccessRequestModal;
