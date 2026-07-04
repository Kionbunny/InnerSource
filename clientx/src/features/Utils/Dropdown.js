import React, { useState, useRef, useEffect } from "react";
// import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { IoMdArrowDropdownCircle } from "react-icons/io";
import "./Filter.css";

const Dropdown = ({ label, options, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState(options[0].label); // Default to the first option
  const dropdownRef = useRef(null);

  const toggleDropdown = () => setIsOpen(!isOpen);

  const handleOptionClick = (option) => {
    setSelectedOption(option.label);
    onChange(option.value);
    setIsOpen(false);
  };

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="custom-dropdown-container" ref={dropdownRef}>
      <label className="dropdown-label">{label}</label>
      <div className="custom-dropdown">
        <div className="custom-dropdown-header" onClick={toggleDropdown}>
          {selectedOption}
          <IoMdArrowDropdownCircle
            className={`dropdown-arrow ${isOpen ? "open" : ""}`}
          />
        </div>
        {isOpen && (
          <ul className="custom-dropdown-menu">
            {options.map((option, index) => (
              <li
                key={index}
                className="custom-dropdown-item"
                onClick={() => handleOptionClick(option)}
              >
                {option.label}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Dropdown;
