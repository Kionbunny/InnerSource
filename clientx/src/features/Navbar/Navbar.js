import React, { useState, useEffect } from "react";
import "./Navbar.css";
import { useNavigate } from "react-router-dom";
import {
  FaNotesMedical,
  FaRegQuestionCircle,
  FaSearch,
  FaTimes,
  FaPowerOff,
} from "react-icons/fa";
import { MdDashboard } from "react-icons/md";
import { TiThMenuOutline } from "react-icons/ti";
import { useAuth } from "../auth/hooks/useAuth";

const Navbar = ({ onChange, showSearchBox }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeButton, setActiveButton] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [searchQuery, setSearchQuery] = useState(""); // Track search input value
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();

  // Check if user is admin
  useEffect(() => {
    try {
      // Try to get email from both storage types
      const userEmail = localStorage.getItem("userEmail");
      console.log("Navbar - User Email from localStorage:", userEmail);

      // Check against both localStorage and sessionStorage
      const sessionEmail = sessionStorage.getItem("userEmail");
      console.log("Navbar - User Email from sessionStorage:", sessionEmail);

      // Use the first available email
      const emailToUse = userEmail || sessionEmail;

      // Set default to false if email is null/undefined
      const adminStatus = emailToUse === "innersource.portal@hcl-software.com";
      console.log("Navbar - Is Admin:", adminStatus);

      // Prevent undefined toggle issue
      if (typeof setIsAdmin === "function") {
        setIsAdmin(adminStatus);
      } else {
        console.error("setIsAdmin is not a function:", setIsAdmin);
      }
    } catch (error) {
      console.error("Error checking admin status in Navbar:", error);
      // Default to non-admin if there's any error
      if (typeof setIsAdmin === "function") {
        setIsAdmin(false);
      }
    }
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const placeholderText = showSearchBox ? "Search for Projects" : "Search";

  const handleButtonClick = (buttonName) => {
    setActiveButton(buttonName);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    if (onChange) {
      onChange(e); // Call the parent onChange if it's passed
    }
  };

  const clearSearch = () => {
    setSearchQuery(""); // Clear the search query
  };

  const { logout, clearAuthTokens } = useAuth();
  const handleLogout = async () => {
    try {
      console.log("Logging out user with Okta...");
      logout();
      clearAuthTokens();
      localStorage.removeItem("okta_login_success");
      localStorage.removeItem("userEmail");
    } catch (error) {
      console.error("Error during logout:", error);
      // Fallback: Redirect to login page if there's an error
      window.location.href = "/login";
    }
  };

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768); // Set to true for screens <= 768px (mobile)
    };

    // Initialize on mount
    handleResize();

    // Add event listener on resize
    window.addEventListener("resize", handleResize);

    // Cleanup event listener
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <>
      <nav className="navbar">
        <div
          className="navbar-brand"
          onClick={() => navigate("/")}
          style={{ cursor: "pointer" }}
        >
          <span className="brand-text">HCLSoftware</span>
          <span className="heading2">| InnerSource Project Portal</span>
        </div>

        {/* Show search box and other elements only on non-mobile screens */}
        {!isMobile && showSearchBox && (
          <React.Fragment>
            <div className="search-box">
              <input
                type="text"
                className="search-input"
                placeholder={placeholderText}
                value={searchQuery}
                onChange={handleSearchChange}
              />
              <span
                className="search-icon"
                onClick={searchQuery ? clearSearch : null}
              >
                {searchQuery ? (
                  <FaTimes className="icon" /> // Cross icon when there's text
                ) : (
                  <FaSearch className="icon" /> // Search icon when input is empty
                )}
              </span>
            </div>

            {isAdmin ? (
              <div
                className={`gray-box ${
                  activeButton === "dashboard" ? "active" : ""
                }`}
                onClick={() => {
                  handleButtonClick("dashboard");
                  navigate("/projects-dashboard");
                }}
              >
                <MdDashboard className="icon" />
                Projects Dashboard
              </div>
            ) : (
              <div
                className={`gray-box ${activeButton === "add" ? "active" : ""}`}
                onClick={() => {
                  handleButtonClick("add");
                  navigate("/onboard");
                }}
              >
                <FaNotesMedical className="icon" />
                Add New Project
              </div>
            )}

            <div
              className={`gray-box ${activeButton === "help" ? "active" : ""}`}
              onClick={() => {
                handleButtonClick("help");
                window.open(
                  process.env.PUBLIC_URL + "/innersource_getting_started.pdf",
                  "_blank"
                );
              }}
            >
              <FaRegQuestionCircle className="icon" />
              Getting Started
            </div>

            <div
              className={`gray-box`}
              onClick={() => {
                handleLogout(); // Call the proper logout function
              }}
            >
              <FaPowerOff className="icon" />
              Logout
            </div>
          </React.Fragment>
        )}

        {/* Show the menu icon on mobile screens */}
        {isMobile && (
          <div className="menu-icon" onClick={toggleMenu}>
            {/* {isMenuOpen ? "Close Menu" : "hi"} */}
            <TiThMenuOutline />
          </div>
        )}

        {/* Optionally render the menu when it's open */}
        {isMobile && isMenuOpen && (
          <div className={`mobile-menu ${isMenuOpen ? "open" : ""}`}>
            <div className="search-box">
              <input
                type="text"
                className="search-input"
                placeholder={placeholderText}
                value={searchQuery}
                onChange={handleSearchChange}
              />
              <span
                className="search-icon"
                onClick={searchQuery ? clearSearch : null}
              >
                {searchQuery ? (
                  <FaTimes className="icon" /> // Cross icon when there's text
                ) : (
                  <FaSearch className="icon" /> // Search icon when input is empty
                )}
              </span>
            </div>
            {isAdmin ? (
              <div
                className="gray-box"
                onClick={() => {
                  handleButtonClick("dashboard");
                  navigate("/projects-dashboard");
                  toggleMenu(); // Close menu after navigation
                }}
              >
                <MdDashboard className="icon" />
                Projects Dashboard
              </div>
            ) : (
              <div
                className="gray-box"
                onClick={() => {
                  handleButtonClick("add");
                  navigate("/onboard");
                  toggleMenu(); // Close menu after navigation
                }}
              >
                <FaNotesMedical className="icon" />
                Add New Project
              </div>
            )}
            <div
              className="gray-box"
              onClick={() => {
                handleButtonClick("help");
                window.open(
                  process.env.PUBLIC_URL + "/innersource_getting_started.pdf",
                  "_blank"
                );
                toggleMenu(); // Close menu after navigation
              }}
            >
              <FaRegQuestionCircle className="icon" />
              Getting Started
            </div>
            <div
              className="gray-box"
              onClick={() => {
                handleLogout(); // Call the proper logout function
                toggleMenu(); // Close menu after navigation
              }}
            >
              <FaPowerOff className="icon" />
              Logout
            </div>
          </div>
        )}
      </nav>
    </>
  );
};

export default Navbar;
