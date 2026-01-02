import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { useSearchParams } from "react-router";
import fileLogo from "../../images/n5.gif";
import { WidthContext } from "../../utils/WidthContext";
import Loader from "../../utils/Loader";
import { isUser } from "../../Auth/groupAuth";
const API_URL = process.env.REACT_APP_BASE_URL;

const DetailCircuitMap = () => {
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

  const [searchParams, setSearchParams] = useSearchParams();
  const regionCode = searchParams.get("regionCode");
  const voltage = searchParams.get("voltage");
  const recent = searchParams.get("recent");
  const header = searchParams.get("header");
  const [loading] = useState(true);
  const [grids, setGrids] = useState([]);
  const [index, setIndex] = useState(searchParams.get("gridIndex") || 1);
  const [isValid, setIsValid] = useState(false);

  const [selectedGrid, setSelectedGrid] = useState(
    searchParams.get("gridName")
  );
  const [selectedGridId, setSelectedGridId] = useState(
    searchParams.get("gridID")
  );

  const [updatedVoltageLines, setUpdatedVoltageLines] = useState([]);

  const [responseData, setResponseData] = useState(null);

  const { setActiveWidth } = useContext(WidthContext);
  useEffect(() => {
    setActiveWidth("DetailCircuitMap");
  }, [setActiveWidth]);

  useEffect(() => {
    const admin = isUser();
    if (!admin) {
      window.location.href =
        "/SLCMap/error?error=Access Denied. You do not have required permission to access this page";
    } else {
      setIsValid(true);
    }
    axios
      .get(`${API_URL}/api/Grid/GetGridNames`)
      .then((res) => {
        if (res.data && res.data?.isSuccess === false) {
          window.location.href = "/SLCMap/error?error=" + res.data?.message;
        } else {
          const temp = [
            {
              gridId: 0,
              gridName: "None",
            },
          ];
          setGrids([...temp, ...res.data]);
          let obj = res.data.findIndex(
            (item) => item.gridId == searchParams.get("gridID")
          );
          setIndex(obj + 1);
        }
      })
      .catch((error) => {
        if (error.response && error.response.status === 404) {
          window.location.href = "/SLCMap/error?error=Data not Found";
        }
        window.location.href = "/SLCMap/error?error=" + error;
      });
  }, [grids.length == 0 && loading]);

  useEffect(() => {
    const originalGridName = sessionStorage.getItem("originalGridName");
    let gridName = "";
    if (selectedGrid == "None") {
      gridName = "";
    } else if (originalGridName !== selectedGrid) {
      gridName = `${originalGridName}, ${selectedGrid}`;
    } else gridName = selectedGrid;
    axios
      .get(`${API_URL}/api/Circuit/GetDetailCircuitMapList`, {
        params: {
          regionCode,
          voltageRating: voltage,
          recent,
          gridName,
          gridID: selectedGridId,
        },
      })
      .then((res) => {
        setResponseData(res.data);
        const updatedLines = filterResponse(res);
        setUpdatedVoltageLines(updatedLines);
      })
      .catch((error) => {
        if (error.response && error.response.status === 404) {
          window.location.href = "/SLCMap/error?error=Data not Found";
        }
        window.location.href = "/SLCMap/error?error=" + error;
      });
  }, [searchParams]);

  const filterResponse = (res) => {
    return voltageLines.filter((line) =>
      res.data.some((map) => map.voltageRating === parseInt(line.key))
    );
  };

  const applyFilter = () => {
    searchParams.set("gridName", selectedGrid);
    searchParams.set("gridID", selectedGridId);
    searchParams.set("gridIndex", index);
    setSearchParams(searchParams);
  };
  const onGridChange = (e) => {
    if (e.target.value) {
      setIndex(e.target.value);
      setSelectedGrid(grids[e.target.value].gridName);
      setSelectedGridId(grids[e.target.value].gridId);
    }
  };

  const viewRecent = () => {
    searchParams.set("recent", 6);
    setSearchParams(searchParams);
  };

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
        key={index}
        className="mGrid"
        id="ctl00_ContentPlaceHolder1_grd200kv"
        style={{
          borderCollapse: "collapse",
          cellSpacing: 0,
          rules: "all",
        }}
      >
        <tbody>
          {index == 0 && (
            <tr
              style={{
                color: "gray",
              }}
            >
              <th className="col">MAP NO.</th>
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
      <h3>
        <span className="dataSTRIPRed">
          No records were found that match your criteria.
        </span>
      </h3>
    );
  } else {
    tableContent = updatedVoltageLines.map((line, index) => (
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
        {renderTable(line.key, index)}
      </div>
    ));
  }

  let content;

  if (!isValid) {
    content = null;
  } else {
    content = (
      <div className="content">
        <div className="TableHeader" style={{ height: "50px" }}>
          <br />
          <span
            data-testid="detail-circuit-map"
            style={{ textTransform: "uppercase" }}
          >
            {header} Jurisdiction of{" "}
            {sessionStorage.getItem("originalGridName")}
          </span>
        </div>
        <div className="TableTAB" style={{ height: "85px", textAlign: "left" }}>
          <br />
          <img
            src={fileLogo}
            style={{ width: "13px", height: "13px" }}
            alt="O"
          />{" "}
          &nbsp; Click Here for a list of the
          <button
            style={{ paddingLeft: "2px" }}
            className="link"
            onClick={() => viewRecent()}
          >
            &nbsp;Most Recent Revisions
          </button>{" "}
          (the last six months).
          <br />
          <br />
          <img
            src={fileLogo}
            style={{ width: "13px", height: "13px" }}
            alt="->"
          />
          <label id="Label3" className="noteTEXT">
            <input type="text" style={{ display: "none" }} />To search for a particular Grid associated with circuit, use the filter and Click on "Apply Filter".{''}
          </label>
          &nbsp;
          <select value={index} onChange={(e) => onGridChange(e)}>
            {grids.map((elem, i) => (
              <option key={elem.gridName + i} value={i}>
                {elem.gridName}
              </option>
            ))}
          </select>
          &nbsp;
          <button
            className="button"
            style={{ height: "23px", width: "83px" }}
            onClick={() => applyFilter()}
          >
            Apply Filter
          </button>
          <br />
        </div>
        <br />
        <div>
          {renderVoltageTable()}
          {tableContent}
        </div>
        <br />
        <br />
        <button
          className="button"
          onClick={() => {
            sessionStorage.removeItem("originalGridName");
            window.location.href = "/SLCMap/home";
          }}
        >
          Return to Main
        </button>
        <br />
        <br />
      </div>
    );
  }
  return <>{content}</>;
};

export default DetailCircuitMap;
