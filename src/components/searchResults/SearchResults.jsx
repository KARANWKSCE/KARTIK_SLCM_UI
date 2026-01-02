import React, { useEffect, useState, useContext } from "react";
import { useSearchParams } from "react-router";
import axios from "axios";
import { WidthContext } from "../../utils/WidthContext";
import Loader from "../../utils/Loader";
import { isUser } from "../../Auth/groupAuth";
const API_URL = process.env.REACT_APP_BASE_URL;

const SearchResults = () => {
  const voltageLines = [
    { key: "500kv", label: "500 kv Lines" },
    { key: "220kv", label: "220 kv Lines" },
    { key: "161kv", label: "161 kv Lines" },
    { key: "115kv", label: "115 kv Lines" },
    { key: "66kv", label: "66 kv Lines" },
    { key: "55kv", label: "55 kv Lines" },
    { key: "33kv", label: "33 kv Lines" },
    { key: "0ut", label: "Idle Lines" },
  ];
  const [searchParams] = useSearchParams();
  const searchText = searchParams.get("searchText");
  const [responseData, setResponseData] = useState([]);
  const [updatedVoltageLines, setUpdatedVoltageLines] = useState([]);
  const [isValid, setIsValid] = useState(false);

  const { setActiveWidth } = useContext(WidthContext);
  useEffect(() => {
    setActiveWidth("SearchResults");
  }, [setActiveWidth]);

  useEffect(() => {
    const admin = isUser();
    if (!admin) {
      window.location.href =
        "/SLCMap/error?error=Access Denied. You do not have required permission to access this page";
    } else {
      setIsValid(true);
    }
    if (searchText) {
      axios
        .get(`${API_URL}/api/Circuit/GetSearchResult?SearchText=Se`)
        .then((res) => {
          if (res.data && res.data?.isSuccess === false) {
            window.location.href = "/SLCMap/error?error=" + res.data?.message;
          } else {
            setResponseData(res.data);
            const updatedLines = voltageLines.filter((line) =>
              res.data.some((map) => map.voltageRating === parseInt(line.key))
            );
            setUpdatedVoltageLines(updatedLines);
          }
        })
        .catch((error) => {
          if (error.response && error.response.status === 404) {
            window.location.href = "/SLCMap/error?error=Data not Found";
          }
          window.location.href = "/SLCMap/error?error=" + error;
        });
    }
  }, [responseData.length == 0]);

  const renderVoltageTable = () => {
    return (
      <table className="dataGrid" style={{ width: "100%" }}>
        <tbody>
          <tr>
            {voltageLines.map((line) => (
              <td key={line.key} className="tdstyle3">
                &nbsp;
                <a
                  id={`a_${line.key}`}
                  href={`#${line.key}`}
                  className="breadcrumbLINK"
                >
                  {line.label}
                </a>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    );
  };

  const renderTable = (voltage, index) => {
    return (
      <table
        key={voltage + index}
        className="mGrid"
        id="ctl00_ContentPlaceHolder1_grd200kv"
        style={{
          borderCollapse: "collapse",
          cellspacing: 0,
          rules: "all",
          border: 1,
        }}
      >
        <tbody>
          {index == 0 && (
            <tr style={{ color: "gray" }}>
              <th className="col">MAP N0.</th>
              <th className="col">CIRCUIT NO.</th>
              <th className="col">LINE NAME</th>
              <th className="col">Circuit Grid Names</th>
              <th className="col">MAP FILES</th>
              <th className="col">Map Grid Names</th>
              <th className="col">TYPE</th>
              <th className="col">REV. DATE</th>
              <th className="col">SYSTEM</th>
            </tr>
          )}
          {responseData
            .filter((map) => map.voltageRating === parseInt(voltage))
            .map((map) =>
              map.detailCircuitMapDTOs.map((elem, i) => (
                <tr key={elem.mapNo + i}>
                  <td className="GridItemStyle4">{elem.mapNo} </td>
                  <td className="GridItemStyle">{elem.circuitNo} </td>
                  <td className="GridItemStyle2">{elem.lineName}</td>
                  <td className="GridItemStyle10">{elem.circuitGridNames}</td>
                  <td className="GridItemStyle3">
                    {" "}
                    <button
                      className="link"
                      onClick={() =>
                        (window.location.href = `/SLCMap/circuitMapDisplay?file=${elem.mapFiles}`)
                      }
                    >
                      {elem.mapFiles}
                    </button>
                  </td>
                  <td className="GridItemStyle10">{elem.mapGridNames}</td>
                  <td className="GridItemStyle4">{elem.type}</td>
                  <td className="GridItemStyle">
                    {new Date(elem.revDate).toLocaleDateString("es-pa")}
                  </td>
                  <td className="GridItemStyle">{elem.system}</td>
                </tr>
              ))
            )}
        </tbody>
      </table>
    );
  };

  let tableContent;

  if (responseData == null) {
    tableContent = <Loader size={100}></Loader>;
  } else if (responseData.length == 0) {
    tableContent = (
      <h3 style={{ backgroundColor: "#FDEFBF" }}>
        <span data-testid="noRecord" className="dataSTRIPRed">
          No records were found that match your criteria.
        </span>
      </h3>
    );
  } else {
    tableContent = (
      <>
        <div>
          {updatedVoltageLines.map((line, index) => (
            <div key={line.key}>
              <div
                className="thstyle"
                style={{ width: "100%", borderWidth: "2px" }}
                id={`div${line.key}`}
              >
                <a href id={line.key} className="breadcrumbLINK">
                  <b>{line.label}</b>
                </a>
              </div>
              {renderTable(line.key, line.key)}
            </div>
          ))}
        </div>
        <br />
      </>
    );
  }

  let searchResults;

  if (searchText) {
    searchResults = (
      <div>
        <div className="TableHeader" style={{ height: "50px" }}></div>
        <div>
          {renderVoltageTable()}
          {tableContent}
        </div>
      </div>
    );
  } else {
    searchResults = (
      <div style={{ width: "100%" }}>
        <h3>
          <span className="dataSTRIPRed">Please enter a valid Line Name.</span>
        </h3>
      </div>
    );
  }

  let content;

  if (!isValid) {
    content = null;
  } else {
    content = (
      <div className="body">
        {searchResults}
        <div style={{ width: "100%", backgroundColor: "#FDEFBF" }}>
          <button
            className="button"
            onClick={() => {
              window.location.href = "/SLCMap/home";
            }}
          >
            Return to Main
          </button>
        </div>
      </div>
    );
  }

  return <>{content}</>;
};

export default SearchResults;
