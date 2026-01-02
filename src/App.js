import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import "./App.css";
import Header from "./components/header/Header";
import Footer from "./components/footer/Footer";
import Home from "./components/home/home.component";
import AddCircuit from "../src/components/addCircuit/AddCircuit";
import DetailCircuitMap from "./components/detailCircuitMap/DetailCircuitMap";
import CircuitUpdate from "./components/circuitUpdate/CircuitUpdate";
import CircuitMapDisplay from "./components/circuitMapDisplay/CircuitMapDIsplay";
import UpdatCircuitMap from "./components/updateCircuitMap/UpdateCircuitMap";
import SearchResults from "./components/searchResults/SearchResults";
import ScrollToTop from "./utils/ScrollToTop";
import ErrorPage from "./components/error/Error";
import Upload from "./components/upload/Upload";
import TreeSelect from "./components/upload/TreeSelect";
import { useContext, useState } from "react";
import { WidthContext} from "./utils/WidthContext";
import { Security, LoginCallback } from "@okta/okta-react";
import { OktaAuth } from "@okta/okta-auth-js";
import Auth from "./Auth";
import Config from "./Config";
import AccessDenied from "./components/accessDenied/AccessDenied";



function App() {
  const navigate = useNavigate();
  const [isAuth, setIsAuth] = useState(false);
  const oktaAuth = new OktaAuth({ ...Config.oidc });

  const restoreOriginalUri = async (oktaAuth, originalUri) => {
    if (window.location.pathname.includes("login/callback")) {
      navigate(originalUri || "/", { state: window.location.origin });
    }
  };
  
  const authenticate = (val, userName) => {
    setIsAuth(true);
  };
  const { width } = useContext(WidthContext);

  return (
    <div style={{ height: "100%", marginTop: "30px" }}>
      <center>
        <div
          style={{
            width,
            borderWidth: "medium",
            borderStyle: "solid",
            fontFamily: "Arial",
            fontSize: "12px",
          }}
        >
          <div>
            
          <Security oktaAuth={oktaAuth} restoreOriginalUri={restoreOriginalUri}>
          <Auth setter={authenticate} />
            <Header isAuth={isAuth} />
              <ScrollToTop />
              <Routes>
              <Route path="login/callback" element={<LoginCallback errorComponent={AccessDenied}/>} />
                
                <Route path="/" element={<Navigate to="/SLCMap/home" />} />
                <Route path="/SLCMap/home" element={isAuth && <Home />} />
                <Route
                  path="/SLCMap/detailCircuitMap/:regionCode/:voltage/:recent/:gridName/:gridID/:header"
                  element={isAuth && <DetailCircuitMap />}
                />
                <Route
                  path="/SLCMap/detailCircuitMap"
                  element={isAuth && <DetailCircuitMap />}
                />
                <Route path="/SLCMap/addCircuit" element={isAuth && <AddCircuit />} />
                <Route path="/SLCMap/circuitupdate" element={isAuth && <CircuitUpdate />} />
                <Route
                  path="/SLCMap/circuitMapDisplay"
                  element={isAuth && <CircuitMapDisplay />}
                />
                <Route path="/SLCMap/searchResults" element={isAuth && <SearchResults />} />
                <Route
                  path="/SLCMap/updateCircuitMap"
                  element={isAuth && <UpdatCircuitMap />}
                />
                <Route path="/SLCMap/upload" element={isAuth && <Upload />} />
                <Route path="/SLCMap/treeSelect" element={isAuth && <TreeSelect />} />
                <Route path="/SLCMap/error" element={<ErrorPage />} />
                <Route path="/SLCMap/accessDenied" element={<AccessDenied />} />
                <Route path="/*" element={<Navigate to="/SLCMap/error" />} />
              </Routes>
            </Security>

            <Footer />
          </div>
        </div>
      </center>
    </div>
  );
}

export default App;
