import React, { useEffect } from "react";
import edisonLogo from "../../images/Edisonlogo.bmp";
import { useOktaAuth } from "@okta/okta-react";
import Button from "@mui/material/Button";
import { setTrigger, setIsAuthenticated } from "../../Auth/isAuth";
import PropTypes from "prop-types";

const Header = (props) => {
  const {oktaAuth } = useOktaAuth();
  const logout = async () => {
    setTrigger(false);
    setIsAuthenticated(false);
    oktaAuth.signOut();
  }
  const login = async () => {
    setTrigger(false);
    setIsAuthenticated(false);
    oktaAuth.signInWithRedirect();
  }

  useEffect(() => {
    const openWindow = [];

    const closeWindows = () => {
      openWindow.forEach((win) => {
        if (win && !win.closed) {
          win.close();
        }
      });
    };

    window.addEventListener("beforeunload", closeWindows);

    return () => {
      window.removeEventListener("beforeunload", closeWindows);
    };
  }, []);

  return (
    <>
      <div style={{ display: "flex", alignItems: "center" }}>
        <img src={edisonLogo} alt="Edison Logo" style={{ marginRight: "10px" }} />
        <div style={{ backgroundColor: "red", color: "white", textAlign: "center", padding: "5px 0" }}>
          CONFIDENTIAL: CEII INFORMATION
        </div>
        {props.isAuth ? (
          <Button
            variant="outlined"
            size="small"
            className="black-btn"
            onClick={logout}
            style={{ marginLeft: "auto" }}
          >
            Refresh
          </Button>
        ) : (
          <Button
            variant="outlined"
            size="small"
            className="black-btn"
            onClick={login}
            style={{ marginLeft: "auto" }}
          >
            Refresh
          </Button>
        )}
        &nbsp;&nbsp;
      </div>
      <div
        style={{
          backgroundColor: "#FBC357",
          height: "24px",
          textAlign: "center",
          color: "#0E9E0B",
          fontSize: "medium",
          fontWeight: "bold",
        }}
      ></div>
      <div
        style={{
          backgroundColor: "#0E9E0B",
          height: "24px",
          display: "block",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0 10px",
        }}
      >
        <span className="headline" style={{ width: "956px" }}>
          Single Line Circuit Maps
        </span>
        
      </div>
    </>
  );
};

Header.propTypes = {
  isAuth: PropTypes.bool.isRequired,
};

export default Header;
