import React from "react";
import cardStyles from "../Utils/Cards.module.css";
import { useNavigate } from "react-router-dom";
import Form from "./Form";
import "../HomePage/HomeCard.css";
import "../Navbar/Navbar.css";

const ContributorForm = () => {
  const navigate = useNavigate();

  const handleFormButtonClick = () => {
    navigate("/form");
  };

  return (
    <div className={cardStyles.bg} style={{ overflow: "auto" }}>
      <nav className="navbar">
        <div className="navbar-brand">
          <span className="brand-text">HCLSoftware</span>{" "}
          <span className="heading2">| InnerSource Project Portal</span>
        </div>
      </nav>

      <div
        className="content"
        style={{
          display: "flex",
          justifyContent: "center",
          justifyItems: "center",
        }}
      >
        <div
          className="left-box"
          style={{
            width: "90%",

            backgroundColor: "white",
            padding: "20px",
            boxSizing: "border-box",
            marginTop: "5px",
          }}
        >
          <div className={cardStyles.formheading}>Contributor form</div>
          <Form />
        </div>
      </div>
    </div>
  );
};

export default ContributorForm;
