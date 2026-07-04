import React, { useState, useEffect } from "react";
import axios from "axios";
import "./FormDetails.css";
const FormDetails = () => {
  const [formData, setFormData] = useState([]);
  const [loggedIn, setLoggedIn] = useState(false);
  useEffect(() => {
    fetchFormData();
  }, []);

  const fetchFormData = async () => {
    try {
      const response = await axios.get("http://localhost:8090/data");
      console.log("Response data:", response.data);
      setFormData(response.data);
    } catch (error) {
      console.error("Error fetching form data:", error);
    }
  };

  const handleLogin = (username, password) => {
    if (username === "admin" && password === "admin") {
      setLoggedIn(true);
    } else {
      alert("Invalid username or password");
    }
  };

  if (!loggedIn) {
    return (
      <>
        <nav className="navbar">
          <div className="navbar-brand">
            <span className="brand-text">HCLSoftware</span>{" "}
            <span style={{ color: "#28b7b9" }}>
              | InnerSource Project Portal
            </span>
          </div>
        </nav>
        <div className="login-container">
          <h2>Login</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const username = e.target.elements.username.value;
              const password = e.target.elements.password.value;
              handleLogin(username, password);
            }}
          >
            <input
              type="text"
              name="username"
              placeholder="Username"
              className="login-input"
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              className="login-input"
            />
            <button type="submit" className="login-button">
              Login
            </button>
          </form>
        </div>
      </>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <nav className="navbar">
        <div className="navbar-brand">
          <span className="brand-text">HCLSoftware</span>
          <span style={{ color: "#28b7b9" }}>| InnerSource Project Portal</span>
        </div>
      </nav>
      <h2>Form Details</h2>
      <table>
        <thead>
          <tr>
            <th>Index</th>
            <th>Employee Name</th>
            <th>Projects</th>
            <th>HCL Email</th>
            <th>Location</th>
            <th>Project to contribute</th>
            <th>Primary skills </th>
            <th>Secondary skills </th>
            <th>Weekly hours</th>
          </tr>
        </thead>
        <tbody>
          {formData.map((entry, index) => (
            <tr key={index}>
              <td>{entry.id}</td>
              <td>{entry.employeename}</td>
              <td>{entry.projects}</td>
              <td>{entry.hclemail}</td>
              <td>{entry.baselocation}</td>
              <td>{entry.projectcontribution}</td>
              <td>{entry.primaryskills}</td>
              <td>{entry.secondaryskills}</td>
              <td>{entry.weeklyhours}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default FormDetails;
