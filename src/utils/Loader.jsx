import React from "react";
import PropTypes from "prop-types";
import "./Loader.css";
import CircularProgress from '@mui/material/CircularProgress';

const Loader = ({ size }) => {
  const containerStyle = {
    height: `${size}vh`,
  };

  return (
    <div className="loader-container" style={containerStyle}>
      <CircularProgress />
    </div>
  );
};

Loader.propTypes = {
  size: PropTypes.number.isRequired,
};

export default Loader;
