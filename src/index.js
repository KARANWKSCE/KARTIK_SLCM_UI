import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { WidthProvider } from "./utils/WidthContext";
import { BrowserRouter as Router } from "react-router-dom";
import axios from "axios";
import { getAuthToken } from "./Auth/isAuth";

axios.interceptors.request.use((config) => {
  config.headers["Authorization"] = `Bearer ${
    getAuthToken()?.accessToken?.accessToken
  }`;
  return config;
});
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      window.location.href =
        "/SLCMap/error?error=" +
        "Your token has expired. Please click on Refresh button on top right to login again";
    }
    return Promise.reject(error);
  }
);

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <WidthProvider>
      <Router>
        <App />
      </Router>
    </WidthProvider>
  </React.StrictMode>
);

reportWebVitals();
