import React, { useState } from "react";
import PropTypes from "prop-types";

const Popup = ({ items, selected, onSubmit, onClose }) => {
  const [selectedItems, setSelectedItems] = useState([...selected]);

  const handleCheckboxChange = (item) => {
    setSelectedItems((prevSelectedItems) =>
      prevSelectedItems.includes(item)
        ? prevSelectedItems.filter((i) => i !== item)
        : [...prevSelectedItems, item]
    );
  };

  return (
    <div className="popup">
      <table aria-hidden="true" style={{ width: "20%", cellPadding: "2px", cellspacing: 0 }}>
        <tbody>
          <tr>
            <td
              style={{
                width: "98%",
                backgroundColor: "#FDEFBF",
                color: "black",
                fontWeight: "bold",
                align: "left",
                valign: "top",
              }}
            >
              <span className="thstylePopup">Select Grid Name</span>
              <table
                id="ctl00_ContentPlaceHolder1_grdAddFiles_ctl02_chkGrid"
                className="thstylePopup"
                style={{ border: "0" }}
              >
                <tbody>
                  {items.map((item, index) => (
                    <tr key={item}>
                      <td>
                        <label>
                          <input
                            type="checkbox"
                            checked={selectedItems.includes(item)}
                            onChange={() => handleCheckboxChange(item)}
                          />
                          {item}
                        </label>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>
          <tr>
            <td
              style={{
                width: "98%",
                backgroundColor: "#FDEFBF",
                color: "White",
                fontWeight: "bold",
              }}
              align="center"
              valign="middle"
            >
              <button className="link" onClick={() => onSubmit(selectedItems)}>
                OK
              </button>
              <button className="link" onClick={onClose}>
                Cancel
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};
Popup.propTypes = {
  items: PropTypes.arrayOf(PropTypes.string).isRequired,
  selected: PropTypes.arrayOf(PropTypes.string).isRequired,
  onSubmit: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default Popup;
