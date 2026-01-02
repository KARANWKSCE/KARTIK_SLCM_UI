import { createContext, useState } from "react";
import PropTypes from "prop-types";

const WidthContext = createContext();

const WidthProvider = ({ children }) => {
  const childWidths = {
    DetailCircuitMap: "98%",
    SearchResults: "98%",
    Home: "960px",
  };

  const [activeChild, setActiveChild] = useState(null);

  const width = childWidths[activeChild] || "960px";

  const setActiveWidth = (childId) => {
    setActiveChild(childId);
  };

  return (
    <WidthContext.Provider value={{ width, setActiveWidth }}>
      {children}
    </WidthContext.Provider>
  );
};

WidthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
export { WidthContext, WidthProvider };
