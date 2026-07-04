import { fontWeight } from "@mui/system";
import React from "react";

export default function ProjectTimeline({ createdOn, updatedOn }) {
  const containerStyle = {
    marginTop: "20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    borderTop: "2px solid #ccc",
    paddingTop: "15px",
    flexWrap: "nowrap", // keep items in one row
  };

  const itemStyle = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    flexShrink: 0, // prevent items from shrinking too much
    minWidth: "120px", // ensures text doesn’t overlap
    textAlign: "center",
  };

  const dotStyle = (color) => ({
    width: "20px",
    height: "20px",
    borderRadius: "50%",
    backgroundColor: color,
    marginBottom: "4px",
  });

  const lineStyle = {
    flex: 1, // responsive: grows or shrinks
    borderTop: "2px solid #ccc",
    margin: "0 250px", // spacing that shrinks on small screens
  };

  const labelStyle = {
    fontSize: "20px",
    color: "#555",
    fontWeight: "500",
    marginBottom: "2px",
  };

  const dateStyle = {
    fontSize: "20px",
    fontWeight: "600",
    color: "#222",
    whiteSpace: "nowrap", // prevents line break
  };

  return (
    <div style={containerStyle}>
      {/* Created */}
      <div style={itemStyle}>
        <div style={dotStyle("blue")}></div>
        <span style={labelStyle}>Created On</span>
        <span style={dateStyle}>{createdOn}</span>
      </div>

      {/* Line between */}
      <div style={lineStyle}></div>

      {/* Updated */}
      <div style={itemStyle}>
        <div style={dotStyle("green")}></div>
        <span style={labelStyle}>Updated On</span>
        <span style={dateStyle}>{updatedOn}</span>
      </div>
    </div>
  );
}
