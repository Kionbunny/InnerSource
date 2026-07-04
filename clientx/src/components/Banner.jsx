import React from "react";
import "./Banner.css";
import bannerImage from "../assets/images/banner.png";

const Banner = ({ text = "Welcome to the InnerSource Project Portal" }) => {
  return (
    <div className="banner-container">
      <img src={bannerImage} alt="Banner" className="banner-image" />
      <div className="banner-text">{text}</div>
    </div>
  );
};

export default Banner;
