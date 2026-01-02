import React, { useEffect } from "react";
import edisonBottomLogo from "../../images/Edisonbottomlogo.bmp";

const Footer = () => {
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

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      const timeOptions = { hour: '2-digit', minute: '2-digit' };
      const dateOptions = { month: 'short', day: '2-digit', year: 'numeric' };
      const formattedTime = now.toLocaleTimeString('en-US', timeOptions);
      const formattedDate = now.toLocaleDateString('en-US', dateOptions).replace(',', '');
      document.getElementById("lblTime").textContent = formattedTime;
      document.getElementById("lblDate").textContent = formattedDate;
    };

    updateDateTime();
    const interval = setInterval(updateDateTime, 60000);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <div
        style={{
          paddingTop: "20px",
          textAlign: "center",
          width: "70%",
          fontFamily: "Arial",
          fontWeight: "bold",
          fontSize: "12px",
        }}
      >
        <b>FOR SCE INTERNAL USE ONLY</b>
        <br />
        <hr style={{ width: "50%" }} />
      </div>
      <div style={{ float: "left", width: "15%", clear: "left" }}></div>
      <div style={{ textAlign: "center", fontFamily: "Arial", width: "70%" }}>
        <br />
        Content managed by <a href="mailto:daniel.uriu@sce.com">
          Daniel Uriu
        </a>{" "}
        PAX 52428
        <br />
        Site maintained by{" "}
        <a href="mailto:Infosys_TD_MiscApps_Support@sce.com">
          IT Application Services
        </a>
        <br />
        Page generated at <span id="lblTime"></span> on{" "}
        <span id="lblDate"></span>
        <br />
        Copyright ©2013 by Edison International - ALL RIGHTS RESERVED
      </div>
      <div
        style={{
          display: "flex",
          marginLeft: "auto",
          width: "15%",
          textAlign: "right",
        }}
      >
        <img
          src={edisonBottomLogo}
          alt="Edison Bottom Logo"
          width="113px"
          height="45px"
          style={{ borderStyle: "none" }}
        />
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
      </div>
    </>
  );
};

export default Footer;
