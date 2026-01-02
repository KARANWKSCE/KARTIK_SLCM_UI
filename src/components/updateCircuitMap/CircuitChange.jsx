import PropTypes from "prop-types";

const CircuitChange = ({ newCktNo, onClose }) => {
  return (
    <div
      id="ctl00_ContentPlaceHolder1_pnlUpdateMsg"
      className="breadcrumb"
      style={{ color: "Red", backgroundColor: "Yellow" }}
    >
      <br />
      <br />
      <br />
      <br />
      <br />
      <br />
      <b>
        Your changes for Circuit No. {/*
  */}<span id="ctl00_ContentPlaceHolder1_lblCktNo" className="breadcrumb">
          <b>{newCktNo}</b>
        </span>{/*
  */}&nbsp;has been recorded.
        <br /> If you changed circuit no. you need to update your indiviual maps
        to complete the circuit no. change process
      </b>
      <br />
      <br />
      <input
        type="submit"
        onClick={() => onClose()}
        value="Continue with Map Updates"
        className="button"
      />
    </div>
  );
};

CircuitChange.propTypes = {
  newCktNo: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default CircuitChange;
