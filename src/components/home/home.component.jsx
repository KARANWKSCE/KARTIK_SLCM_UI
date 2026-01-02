import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { createSearchParams, useNavigate } from "react-router";
import "./home.component.css";
import Loader from "../../utils/Loader";
import { WidthContext } from "../../utils/WidthContext";
import { isAdmin, isUser } from "../../Auth/groupAuth";
const API_URL = process.env.REACT_APP_BASE_URL;

const Home = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [selectedGrid, setSelectedGrid] = useState("");
  const [selectedGridId, setSelectedGridId] = useState("");
  const [selectedSwitchingCenterName, setSelectedSwitchingCenterName] =
    useState("");
  const [selectedSwitchingCenterId, setSelectedSwitchingCenterId] =
    useState("");
  const [selectedSC, setSelectedSC] = useState("");
  const [errorMessageVisible, setErrorMessageVisible] = useState(false);
  const [selectedOption, setSelectedOption] = useState("All maps");
  const [voltage, setVoltage] = useState("1");
  const [recent, setRecent] = useState("3");
  const navigate = useNavigate();
  const [division, setDivision] = useState("");
  const [isAdminUser, setIsAdminUser] = useState(false);

  const checboxStyle = {
    3: "80px",
    4: "105px",
    5: "130px",
  };


  const { setActiveWidth } = useContext(WidthContext);
  useEffect(() => {
    setActiveWidth("Home");
  }, [setActiveWidth]);

  useEffect(() => {
    const admin = isAdmin();
    if (admin) {
      setIsAdminUser(true);
    }
    const isValidUser = isUser();
    if (!isValidUser) {
      window.location.href =
        "/SLCMap/error?error=Access Denied. You do not have required permission to access this page";
    } 

    axios
      .get(`${API_URL}/get/Grid/GetGridList`)
      .then((res) => {
        setData(res.data);
        setLoading(false);
      })
      .catch((error) => {
        if (error.response?.status === 404) {
          window.location.href = "/SLCMap/error?error=Data not Found";
        }
        window.location.href = "/SLCMap/error?error=" + error;
      });
  }, [data.length, loading]);

  const handleSearch = () => {
    navigate({
      pathname: "/SLCMap/searchResults",
      search: createSearchParams({
        searchText: searchText.toUpperCase(),
      }).toString(),
    });
  };

  const handleContinue = () => {
    if (selectedSwitchingCenterName) {
      sessionStorage.setItem("originalGridName", selectedGrid);
      if (selectedOption == "All maps") {
        navigate({
          pathname: "/SLCMap/detailCircuitMap",
          search: createSearchParams({
            regionCode: selectedSwitchingCenterId,
            header: selectedSwitchingCenterName,
            voltage: voltage,
            recent: 0,
            gridName: selectedGrid,
            gridID: selectedGridId,
          }).toString(),
        });
      } else if (selectedOption == "Most recent revisons (all voltages)") {
        navigate({
          pathname: "/SLCMap/detailCircuitMap",
          search: createSearchParams({
            regionCode: selectedSwitchingCenterId,
            header: selectedSwitchingCenterName,
            voltage: 1,
            recent: recent,
            gridName: selectedGrid,
            gridID: selectedGridId,
          }).toString(),
        });
      } else if (selectedOption == "Update the Index -- requires password:") {
        navigate({
          pathname: "/SLCMap/circuitUpdate",
          search: createSearchParams({
            regionCode: selectedSwitchingCenterId,
            header: selectedSwitchingCenterName,
            gridName: selectedGrid,
            gridID: selectedGridId,
            division: division,
          }).toString(),
        });
      }
    } else {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
      setErrorMessageVisible(true);
    }
  };

  return (
    <div className="body">
      {data.length ? (
        <div>
          <table id="tblForm">
            <tbody>
              <tr>
                <td className="auto-style6">Enter Line-name to Search</td>
                <td className="auto-style2">
                  <input
                    type="text"
                    aria-label="search"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        handleSearch();
                      }
                    }}
                    style={{ width: "100px" }}
                  />
                  &nbsp;&nbsp;
                  <button
                    onClick={handleSearch}
                    style={{ height: "22px", width: "55px" }}
                  >
                    Search
                  </button>
                  <br />
                </td>
              </tr>
              <tr>
                <td colSpan="2">
                  <br />
                  <center>
                    {errorMessageVisible && (
                      <span
                        className="dataSTRIPRed"
                        style={{ fontWeight: "bold", textAlign: "left" }}
                      >
                        Please select a Switching Center
                      </span>
                    )}
                  </center>
                </td>
              </tr>
              <tr style={{ textAlign: "left" }}>
                <td
                  colSpan="5"
                  style={{
                    color: "Navy",
                    backgroundColor: "#FFFFE0",
                    fontStyle: "italic",
                  }}
                >
                  Please select a Switching Center:
                </td>
              </tr>
              <tr style={{ textAlign: "left" }}>
                {data?.length &&
                  data?.map((elem, i) => (
                    <th
                      key={elem.divisionName + i}
                      className={i === 0 ? "auto-style7" : "auto-style9"}
                    >
                      {elem.divisionName}
                    </th>
                  ))}
              </tr>
            </tbody>
          </table>
          <table aria-hidden='true'>
            <tbody>
              <tr>
                <td style={{ verticalAlign: "Top" }}>
                  {data?.length &&
                    data[0].gridDetails &&
                    data[0].gridDetails.map((elem, i) => (
                      <div key={elem.gridName + i} className="rptIndNWDiv">
                        <table aria-hidden='true'>
                          <tbody>
                            <tr>
                              <td className="auto-style6">
                                <span>{elem.gridName}</span>
                              </td>
                            </tr>
                            <tr>
                              <td
                                className="auto-style8"
                                style={{ textAlign: "left" }}
                              >
                                <div
                                  className="chkBoxListClass"
                                  style={{
                                    height: `${
                                      checboxStyle[elem.switchingCenters.length]
                                    }`,
                                  }}
                                >
                                  <table>
                                    <tbody>
                                      {elem.switchingCenters.map((e, i) => {
                                        
                                        return (
                                          <tr key={e.switchingCenterName + i}>
                                            <td>
                                              <input
                                                id={`SC-${elem.gridName}-${e.switchingCenterName}-${i}`}
                                                type="radio"
                                                value={e.switchingCenterId}
                                                className="rdbSWCenterList"
                                                checked={
                                                  selectedSC ==
                                                  `${elem.gridName}-${e.switchingCenterName}`
                                                }
                                                onChange={() => {
                                                  setErrorMessageVisible(false);
                                                  setSelectedSwitchingCenterName(
                                                    e.switchingCenterName
                                                  );
                                                  setSelectedSwitchingCenterId(
                                                    e.switchingCenterId
                                                  );
                                                  setSelectedSC(
                                                    `${elem.gridName}-${e.switchingCenterName}`
                                                  );
                                                  setSelectedGrid(
                                                    elem.gridName
                                                  );
                                                  setSelectedGridId(
                                                    elem.gridId
                                                  );
                                                  setDivision(
                                                    data[0].divisionName
                                                  );
                                                }}
                                              />
                                              <label
                                                className={
                                                  selectedSwitchingCenterName ==
                                                  e.switchingCenterName
                                                    ? "a"
                                                    : "b"
                                                }
                                                htmlFor={`SC-${elem.gridName}-${e.switchingCenterName}-${i}`}
                                              >
                                                {e.switchingCenterName}
                                              </label>
                                            </td>
                                          </tr>
                                        );
                                      })}
                                    </tbody>
                                  </table>
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    ))}
                </td>
                <td style={{ verticalAlign: "Top" }}>
                  {data.length &&
                    data[1].gridDetails.map((elem, i) => (
                      <div key={elem.gridName + i} className="rptIndNWDiv">
                        <table aria-hidden="true">
                          <tbody>
                            <tr>
                              <td className="auto-style6">
                                <span>{elem.gridName}</span>
                              </td>
                            </tr>
                            <tr>
                              <td
                                className="auto-style8"
                                style={{ textAlign: "left" }}
                              >
                                <div
                                  className="chkBoxListClass"
                                  style={{
                                    height: `${
                                      checboxStyle[
                                        data[0].gridDetails[i].switchingCenters
                                          .length
                                      ]
                                    }`,
                                  }}
                                >
                                  <table aria-hidden="true">
                                    <tbody>
                                      {elem.switchingCenters.map((e, i) => (
                                        <tr key={e.switchingCenterName + i}>
                                          <td>
                                            <input
                                              id={`SC-${elem.gridName}-${e.switchingCenterName}-${i}`}
                                              type="radio"
                                              className="rdbSWCenterList"
                                              checked={
                                                selectedSC ==
                                                `${elem.gridName}-${e.switchingCenterName}`
                                              }
                                              onChange={() => {
                                                setErrorMessageVisible(false);
                                                setSelectedSwitchingCenterName(
                                                  e.switchingCenterName
                                                );
                                                setSelectedSwitchingCenterId(
                                                  e.switchingCenterId
                                                );
                                                setSelectedSC(
                                                  `${elem.gridName}-${e.switchingCenterName}`
                                                );
                                                setSelectedGrid(elem.gridName);
                                                setSelectedGridId(elem.gridId);
                                                setDivision(
                                                  data[1].divisionName
                                                );
                                              }}
                                            />
                                            <label
                                              htmlFor={`SC-${elem.gridName}-${e.switchingCenterName}-${i}`}
                                            >
                                              {e.switchingCenterName}
                                            </label>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    ))}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <Loader size={100} />
      )}
      <table aria-hidden="true" style={{ width: "370px" }}>
        <tbody>
          <tr style={{ textAlign: "left" }}>
            <td
              colSpan="2"
              style={{
                color: "Navy",
                backgroundColor: "#FFFFE0",
                fontStyle: "italic",
              }}
            >
              What would you like to view?
            </td>
          </tr>
          <tr style={{ textAlign: "left" }}>
            <td className="tdstyle2" style={{ width: "300px" }}>
              <input
                type="radio"
                name="Select"
                value="All maps"
                checked={selectedOption === "All maps"}
                onChange={() => setSelectedOption("All maps")}
              />
              All maps
              <br />
              <input
                type="radio"
                name="Select"
                value="Most recent revisons (all voltages)"
                checked={
                  selectedOption === "Most recent revisons (all voltages)"
                }
                onChange={() =>
                  setSelectedOption("Most recent revisons (all voltages)")
                }
              />
              Most recent revisons (all voltages)
              <br />
              {!isAdminUser ? (
                <></>
              ) : (
                <>
                  <input
                    type="radio"
                    name="Select"
                    value="Update the Index -- requires password:"
                    checked={
                      selectedOption ===
                      "Update the Index -- requires password:"
                    }
                    onChange={() =>
                      setSelectedOption(
                        "Update the Index -- requires password:"
                      )
                    }
                  />{''}Update the Index{' '}
                </>
              )}
            </td>
            <td>
              <select
                value={voltage}
                onChange={(e) => setVoltage(e.target.value)}
                style={{ fontSize: "small" }}
              >
                <option value="1">All Voltages</option>
                <option value="500">500 kv</option>
                <option value="220">220 kv</option>
                <option value="161">161 kv</option>
                <option value="115">115 kv</option>
                <option value="66">66 kv</option>
                <option value="55">55 kv</option>
                <option value="33">33 kv</option>
                <option value="0">Idle</option>
              </select>
              <br />
              <select
                value={recent}
                onChange={(e) => setRecent(e.target.value)}
                style={{ fontSize: "small" }}
              >
                <option value="3">3 Month</option>
                <option value="1">1 Month</option>
                <option value="6">6 Month</option>
                <option value="9">9 Month</option>
                <option value="12">12 Month</option>
              </select>
              <br />
              {!isAdminUser ? (
                <></>
              ) : (
                <select style={{ visibility: "hidden" }}></select>
              )}
            </td>
          </tr>
          <tr>
            <td colSpan="2" className="td1">
              <br />
              <button onClick={handleContinue} className="button">
                Continue
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default Home;
