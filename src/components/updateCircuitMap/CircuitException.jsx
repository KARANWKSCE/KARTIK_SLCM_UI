import PropTypes from "prop-types";

const Exception = ({ message }) => {
  return (
    <div className="body">
      <br />
      <h4>
        <span className="lblUserMessage ">{message}</span>
      </h4>
      <div style={{ width: "100%" }}>
        <h3>
          <span className="dataSTRIPRed"></span>
        </h3>
        <button
          className="button"
          onClick={() => (window.location.href = "/SLCMap/home")}
        >
          Return to Main
        </button>
      </div>
    </div>
  );
};

Exception.propTypes = {
  message: PropTypes.string.isRequired,
};

export default Exception;
