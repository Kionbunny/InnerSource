import React from "react";
import sampleImage from "../images/sample.png";
import innerSampleImage from "../images/innersample.png";

const Sample = () => {
  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      <div style={{ marginBottom: "20px" }}>
        <div style={{ marginTop: "10px" }}>
          The structure of the{" "}
          <span style={{ fontWeight: "bold" }}>innersource.json</span>
        </div>

        <img
          src={sampleImage}
          alt="Instruction Image"
          style={{ maxWidth: "50%", height: "auto", borderRadius: "8px" }}
        />
      </div>
      <div>
        <div style={{ marginTop: "10px" }}>
          The folder structure of{" "}
          <span style={{ fontWeight: "bold" }}>innersource.json</span>
        </div>

        <img
          src={innerSampleImage}
          alt="Todo Image"
          style={{ maxWidth: "50%", height: "auto", borderRadius: "8px" }}
        />
      </div>
    </div>
  );
};

export default Sample;
