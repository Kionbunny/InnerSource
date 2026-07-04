import React, { useState } from "react";
import cardStyles from "../Utils/Cards.module.css";
import banner from "../../assets/images/banner.png";
import Back from "../../assets/images/Back.png";
import { MdOutlineStarRate } from "react-icons/md";
import { RiGitForkLine } from "react-icons/ri";
import { MdInfoOutline } from "react-icons/md";

const CardDetail = ({
  selectedRepo,
  getImageForLanguage,
  onBackButtonClick,
}) => {
  const [isClicked, setIsClicked] = useState(false);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const options = { year: "numeric", month: "long", day: "numeric" };
    return date.toLocaleDateString("en-US", options);
  };

  const getImageForRepo = (repoName) => {
    try {
      return require(`../../assets/images/${repoName}.jpg`);
    } catch (err) {
      // Return a default image if the specific image isn't found
      return require("../../assets/images/smiley.jpg");
    }
  };

  return (
    <div className={cardStyles.cardContainer1}>
      <div className={cardStyles.card1} key={selectedRepo.id}>
        <div className={cardStyles.cardContent}>
          <div className={cardStyles.banner}>
            <img src={banner} alt="Banner" className={cardStyles.bannerImage} />
            <div className={cardStyles.centerBoxes}>
              <div className={cardStyles.boxWithBorder}>
                <img
                  src={getImageForRepo(selectedRepo.name)}
                  alt={`${selectedRepo.name} logo`}
                  className={cardStyles.repoImage}
                />
              </div>
              <div className={cardStyles.boxWithBorder2}>
                {selectedRepo._InnerSourceMetadata.title}
              </div>
            </div>
          </div>
          {selectedRepo._InnerSourceMetadata && (
            <div>
              <div className={cardStyles.boxContainer}>
                <div id="About" className={cardStyles.box1}>
                  <div className={cardStyles.repoName2}>
                    {" "}
                    {selectedRepo._InnerSourceMetadata.title}
                    <div
                      style={{
                        fontSize: "0.8rem",
                        color: "#050505",
                        marginTop: "2px",
                      }}
                    >
                      Project SPOC/s :{" "}
                      {Array.isArray(selectedRepo._InnerSourceMetadata.owner_id)
                        ? selectedRepo._InnerSourceMetadata.owner_id.join(", ")
                        : selectedRepo._InnerSourceMetadata.owner_id}
                    </div>
                  </div>{" "}
                </div>
                <div className={cardStyles.box2}>
                  <div className={cardStyles.statsContainer}>
                    {/* Hide language image and stats items on mobile */}
                    {selectedRepo._InnerSourceMetadata.language && (
                      <div className="tooltipContainer">
                        <img
                          alt={selectedRepo._InnerSourceMetadata.language}
                          src={getImageForLanguage(
                            selectedRepo._InnerSourceMetadata.language
                          )}
                          className={cardStyles.languageLogo}
                          title={`Tech Stack: ${selectedRepo._InnerSourceMetadata.language}`}
                        />
                        <span className="tooltip4">
                          Tech Stack:{" "}
                          {selectedRepo._InnerSourceMetadata.language}
                        </span>
                      </div>
                    )}
                    <div className={`${cardStyles.statItem} tooltipContainer`}>
                      <MdOutlineStarRate
                        title={`Stars : ${selectedRepo.stargazers_count}`}
                        size={20}
                      />
                      <div>{selectedRepo.stargazers_count}</div>
                      <span className="tooltip3">
                        Stars: {selectedRepo.stargazers_count}
                      </span>
                    </div>
                    <div className={`${cardStyles.statItem} tooltipContainer`}>
                      <RiGitForkLine
                        title={`Forks: ${selectedRepo.commit_count}`}
                        size={20}
                      />
                      <div>{selectedRepo.commit_count}</div>
                      <span className="tooltip3">
                        Forks: {selectedRepo.commit_count}
                      </span>
                    </div>
                    <div className={`${cardStyles.statItem} tooltipContainer`}>
                      <MdInfoOutline
                        title={`Open Issue Count: ${selectedRepo.open_issues_count}`}
                        size={20}
                      />
                      <div>{selectedRepo.open_issues_count}</div>
                      <span className="tooltip3">
                        Open Issues: {selectedRepo.open_issues_count}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className={cardStyles.description2}>
                {isClicked
                  ? selectedRepo._InnerSourceMetadata.motivation
                  : selectedRepo._InnerSourceMetadata.motivation}
              </div>

              <div id="Skills Required">
                <p style={{ fontSize: "2.5vh", marginTop: "5px" }}>
                  <strong>Skills:</strong>
                </p>
                <div className={cardStyles.skillsContainer}>
                  {selectedRepo._InnerSourceMetadata.skills.map(
                    (skill, index) => (
                      <div key={index} className={cardStyles.skillItem}>
                        {skill}
                      </div>
                    )
                  )}
                </div>
              </div>
              <div id="Skills Required">
                <p style={{ fontSize: "2.5vh", marginTop: "5px" }}>
                  <strong>Contribution Wanted:</strong>
                </p>
                <div className={cardStyles.skillsContainer}>
                  {selectedRepo._InnerSourceMetadata.contributions.map(
                    (contribution, index) => (
                      <div key={index} className={cardStyles.skillItem}>
                        {contribution}
                      </div>
                    )
                  )}
                </div>
              </div>
              <div id="Documentation">
                <p style={{ fontSize: "2.5vh", marginTop: "-2px" }}>
                  <strong>Documentation:</strong>
                </p>
                <p style={{ fontSize: "2vh", marginTop: "-10px" }}>
                  <a
                    href={selectedRepo._InnerSourceMetadata.docs}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {selectedRepo._InnerSourceMetadata.docs}
                  </a>
                </p>
              </div>
              <div
                id="Contributor"
                style={{ display: "flex", marginTop: "-10px" }}
              >
                <div style={{ marginRight: "20px" }}>
                  <p style={{ fontSize: "2vh" }}>
                    <strong>Created At:</strong>
                  </p>
                  <p style={{ fontSize: "2vh", marginTop: "-5px" }}>
                    {formatDate(selectedRepo.created_at)}
                  </p>
                </div>
                <div>
                  <p style={{ fontSize: "2vh" }}>
                    <strong>Updated At:</strong>
                  </p>
                  <p style={{ fontSize: "2vh", marginTop: "-5px" }}>
                    {formatDate(selectedRepo.updated_at)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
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
        <button className={cardStyles.backButton} onClick={onBackButtonClick}>
          <img
            src={Back}
            alt="Back"
            style={{ width: "30px", height: "30px" }}
          />
          <span className="tooltipback">Click to Back</span>
        </button>
      </div>
    </div>
  );
};

export default CardDetail;
