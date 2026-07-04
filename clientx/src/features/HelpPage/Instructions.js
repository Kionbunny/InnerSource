import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import banner from "../../assets/images/banner.png";
import cardStyles from "../Utils/Cards.module.css";
import Back from "../../assets/images/Back.png";
import imgdescrption from "../../assets/images/imgdescrption.png";
import "../HomePage/HomeCard.css";
import "../Navbar/Navbar.css";

const Instructions = ({ onBackButtonClick }) => {
  const navigate = useNavigate();
  const [bannerInfo, setBannerInfo] = useState({ icon: banner });
  const [fontSize, setFontSize] = useState("4.5vh");
  const [leftPosition, setLeftPosition] = useState("20px");

  const onBackButtonHome = () => {
    navigate("/");
  };

  const updateTextStyle = () => {
    const width = window.innerWidth;
    if (width <= 480) {
      setFontSize("2.5vh");
      setLeftPosition("5px");
    } else if (width <= 768) {
      setFontSize("3vh");
      setLeftPosition("10px");
    } else {
      setFontSize("4.5vh");
      setLeftPosition("20px");
    }
  };

  useEffect(() => {
    updateTextStyle();
    window.addEventListener("resize", updateTextStyle);
    return () => window.removeEventListener("resize", updateTextStyle);
  }, []);

  const downloadInnersourceJson = () => {
    const jsonContent = {
      title: "Name of the Project",
      project_logo:
        "File path of the project logo. e.g., https://github01.hclpnp.com/TCoE/GitHubCopilot-Extension/blob/main/htmlchecker/src/assets/icon.png",
      motivation: "description",
      contributions: ["feature 1", "feature 2", "feature 3", "feature 4"],
      skills: [
        "Skill Used 1",
        "Skill Used 2",
        "Skill Used 3",
        "Skill Used 4",
        "Skill Used 5",
      ],
      owner_id: "Id of the owner of the repository",
      docs: "URL of the project directory or ReadMe.md file",
      language: "Technology Used",
    };

    const blob = new Blob([JSON.stringify(jsonContent, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "innersource.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={cardStyles.bg}>
      <nav className="navbar">
        <div className="navbar-brand">
          <span className="brand-text">HCLSoftware</span>{" "}
          <span className="heading2">| InnerSource Project Portal</span>
        </div>
      </nav>

      <button
        className={cardStyles.gettingStartedButton}
        style={{
          margin: "20px 0 30px 0",
          padding: "12px 28px",
          fontSize: "1.1rem",
          fontWeight: 600,
          borderRadius: "8px",
          background: "#15727a",
          color: "#fff",
          border: "none",
          cursor: "pointer",
          boxShadow: "0 2px 8px rgba(21,114,122,0.15)",
        }}
        onClick={() =>
          window.open(
            process.env.PUBLIC_URL +
              "/assets/data/innersource_getting_started.pdf",
            "_blank"
          )
        }
      >
        Getting Started
      </button>

      <div
        className="banner"
        style={{ position: "relative", maxHeight: "110%" }}
      >
        <img
          src={bannerInfo.icon}
          alt="Banner"
          style={{ width: "100%", height: "15vh" }}
        />
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: leftPosition,
            transform: "translateY(-70%)",
            fontSize: fontSize,
            color: "white",
          }}
        >
          <a>Instruction to add a Projects in InnerSource Portal</a>
        </div>
      </div>

      <div className={cardStyles.container}>
        <h1>
          Mandatory Requirements for Adding a New Project to InnerSource Portal
        </h1>
        <div
          className={cardStyles.instructionsContent}
          style={{ display: "flex", fontSize: "2.1vh" }}
        >
          <div>
            <ol>
              <li>
                The project repository should have a good readme.md in the root
                directory of the project.
              </li>
              <li>
                The project repository should have one image as an icon for the
                project with a maximum size of 200kb and in PNG/JPEG format.
              </li>
              <li>
                A wiki page should be created for the project repository. A wiki
                is where you can store all the details about your project. This
                can include why you've created it, its principles, how to use
                it, and so on.
              </li>
              <li>
                Project team needs to update the following details in
                `innersource.json`{" "}
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    downloadInnersourceJson();
                  }}
                >
                  Click here to download sample innersource.json
                </a>{" "}
                and add the same to the root directory of the project:
                <ul>
                  <li>
                    <span style={{ fontWeight: "bold" }}>Title</span> - Title of
                    the project
                  </li>
                  <li>
                    <span style={{ fontWeight: "bold" }}>project_logo</span> -
                    Path of the project logo (e.g.,
                    "https://github01.hclpnp.com/TCoE/GitHubCopilot-Extension/blob/main/htmlchecker/src/assets/icon.png")
                  </li>
                  <li>
                    <span style={{ fontWeight: "bold" }}>Motivation</span> – A
                    short statement of why this project is InnerSource and why
                    contributors should care.
                  </li>
                  <li>
                    <span style={{ fontWeight: "bold" }}>Contributions</span> -
                    List of types of contributions allowed for the project
                    (e.g., "Bugfixes", "Features", "Enhancement",
                    "Infrastructure").
                  </li>
                  <li>
                    <span style={{ fontWeight: "bold" }}>Skills</span> -
                    Technical skills required to contribute to a particular
                    project (e.g., "Java", "Spring Boot").
                  </li>
                  <li>
                    <span style={{ fontWeight: "bold" }}>owner_Id</span> - owner
                    of the repository (e.g.,
                    "owneridoftherepository@hcl-software.com")
                  </li>
                  <li>
                    <span style={{ fontWeight: "bold" }}>Docs</span> – This will
                    have a reference link to the wiki page created for the
                    project repository.
                  </li>
                  <li>
                    <span style={{ fontWeight: "bold" }}>Language</span> –
                    Programming language of the project.
                  </li>
                </ul>
              </li>
              <li>
                A `contribution.md` should be available for the project in the
                root directory explaining contribution guidelines for the
                project.
              </li>
              <li>
                After making these changes contact the admin of the Innersource
                portal{" "}
                <span
                  style={{
                    fontWeight: "bold",
                    fontWeight: "bold",
                    wordWrap: "break-word",
                    wordBreak: "break-all",
                    whiteSpace: "normal",
                  }}
                >
                  "innersource.portal@hcl-software.com"
                </span>
                .
              </li>
            </ol>
          </div>
          <div style={{ marginLeft: "20px" }}>
            <img
              src={imgdescrption}
              style={{ width: "100%", marginRight: "-550px" }}
            />
          </div>

          <div
            className="tooltipContainer"
            onMouseEnter={(event) =>
              (event.currentTarget.querySelector(".tooltipback").style.opacity =
                "1")
            }
            onMouseLeave={(event) =>
              (event.currentTarget.querySelector(".tooltipback").style.opacity =
                "0")
            }
          >
            <button
              className={cardStyles.backButton}
              onClick={onBackButtonHome}
            >
              <img
                src={Back}
                alt="Back"
                style={{ width: "30px", height: "30px" }}
              />
              <span className="tooltipback">Click to Back</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Instructions;
