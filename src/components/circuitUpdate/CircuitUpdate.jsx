import React , {useEffect, useState  } from "react";
import axios from "axios";
import { useLocation } from "react-router";
import Loader from "../../utils/Loader";
import { isAdmin } from "../../Auth/groupAuth";
const API_URL = process.env.REACT_APP_BASE_URL;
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

const CircuitUpdate = () => {
  const [circuitMapList, setCircuitMapList] = useState([]);

  const [updatedVoltageLines, setUpdatedVoltageLines] = useState([]);
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const selectedRegion = queryParams.get("regionCode") || "1";
  const header = queryParams.get("header") || "";
  const grid = queryParams.get("gridName") || "";
  const division = queryParams.get("division") || "";
  const newCircuitURL = `/SLCMap/addCircuit?regioncode=${selectedRegion}&header=${header}&grid=${grid}&division=${division}`;
  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    const admin = isAdmin();
    if (!admin) {
      window.location.href =
        "/SLCMap/error?error=Access Denied. You do not have required permission to access this page";
    } else {
      setIsValid(true);
    }
    let url = `${API_URL}/api/Map/GetMapList`;
    if (selectedRegion) {
      url = `${API_URL}/api/Map/GetMapList?Region=${selectedRegion}`;
    }
    axios
      .get(url)
      .then((response) => {
        if (response.data?.isSuccess === false) {
          window.location.href = "/SLCMap/error?error=" + response.data?.message;
        } else if (response.data && Array.isArray(response.data)) {
          setCircuitMapList(response.data);
          const updatedLines = voltageLines.filter((line) =>
            response.data.some(
              (map) => map.voltageRating === parseInt(line.key)
            )
          );
          setUpdatedVoltageLines(updatedLines);
        } else {
          window.location.href = "/SLCMap/error?error=" + response?.message;
        }
      })
      .catch((error) => {
        if (error.response?.status === 404) {
          window.location.href = "/SLCMap/error?error=Data not Found";
        }
        window.location.href = "/SLCMap/error?error=" + error;
      });
  }, [selectedRegion]);

  const handleDelete = (circuit) => {
    if (
      window.confirm(
        "Are you sure that you want to remove this circuit and all its related files?"
      )
    ) {
      circuit.division = division;
      let requestBody = {
        circuitDTO: circuit,
      };
      axios
        .delete(`${API_URL}/api/Circuit/DeleteCircuit`, { data: requestBody })
        .then((response) => {
          if (response.data?.isSuccess === false) {
            window.location.href =
              "/SLCMap/error?error=" + response.data?.message;
          }
          window.location.reload();
        })
        .catch((error) => {
          window.location.href = "/SLCMap/error?error=" + error;
        });
    }
  };

  const handleUpdate = (map, circuit, voltage) => {
    window.location.href = `/SLCMap/updateCircuitMap?region=${selectedRegion}&header=${header}&map=${map}&circuit=${circuit}&voltage=${voltage}&division=${division}&gridName=${grid}`;
  };

  return (
    <>
      {!isValid ? (
        <></>
      ) : (
        <div className="body" style={{ height: "100%" }}>
          <div className="TableHeader" style={{ height: "50px" }}>
            <br />
            <label id="lblDivision">{division}</label>
            &nbsp;
            <label id="lblRegion">{header}</label>
            &nbsp;
            <span id="lblHeaderText" style={{ paddingLeft: "2px" }}>
              Switching Center Circuit Map Update
            </span>
            <br />
          </div>
          <br />
          <div style={{ textAlign: "left" }}>
            <span className="breadcrumb" style={{ fontWeight: "bold" }}>
              Select record to update:
            </span>
            <br />
          </div>
          <br />
          <div style={{ width: "100%" }}>
            <button
              className="button"
              onClick={() => (window.location.href = "/SLCMap/home")}
            >
              Return to Main
            </button>
          </div>
          <br />
          <div style={{ width: "60%" }}>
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
                <tr align="left">
                  <td colSpan="8" style={{ backgroundColor: "White" }}>
                    <a
                      href={newCircuitURL}
                      className="breadcrumbLINK"
                      style={{ paddingLeft: "30px" }}
                    >
                      <i>New Circuit</i>
                    </a>
                  </td>
                </tr>
              </tbody>
            </table>

            {updatedVoltageLines?.map((line) => (
                <div key={line.key}>
                  <div
                    className="thstyle"
                    style={{ width: "100%", borderWidth: "2px" }}
                    id={`div${line.key}`}
                  >
                    <button
                      id={line.key}
                      className="link"
                      style={{ color: "Gray" }}
                    >
                      <b>{line.label}</b>
                    </button>
                  </div>
                  <table
                    className="mGrid"
                    style={{
                      borderCollapse: "collapse",
                      rules: "all",
                      cellspacing: "0",
                    }}
                  >
                    <thead>
                      <tr
                        style={{
                          fontColor: "Gray",
                          borderWidth: "1.8px",
                          borderStyle: "solid",
                          borderColor: "black",
                        }}
                      >
                        <th
                          style={{
                            width: "120px",
                            borderWidth: "1.5px",
                            borderStyle: "solid",
                          }}
                        >
                          MAP N0.
                        </th>
                        <th
                          style={{
                            width: "120px",
                            borderWidth: "1.5px",
                            borderStyle: "solid",
                          }}
                        >
                          CIRCUIT NO.
                        </th>
                        <th
                          style={{
                            width: "120px",
                            borderWidth: "1.5px",
                            borderStyle: "solid",
                          }}
                        >
                          LINE NAME
                        </th>
                        <th
                          style={{
                            width: "120px",
                            borderWidth: "1.5px",
                            borderStyle: "solid",
                          }}
                        >
                          DELETE
                        </th>
                      </tr>
                    </thead>
                    <tbody
                      style={{
                        borderWidth: "1.8px",
                        rules: "all",
                        borderStyle: "solid",
                        borderCollapse: "collapse",
                      }}
                    >
                      {circuitMapList?.length ? (
                        circuitMapList
                          .filter(
                            (map) => map.voltageRating === parseInt(line.key)
                          )
                          .map((map) =>
                            map.circuitMapDTO.map((circuit, index) => (
                              <tr key={circuit.mapNo + index}>
                                <td
                                  style={{
                                    width: "120px",
                                    borderWidth: "1.5px",
                                    borderStyle: "solid",
                                  }}
                                >
                                  <label>{circuit.mapNo}</label>
                                </td>
                                <td
                                  style={{
                                    width: "120px",
                                    borderWidth: "1.5px",
                                    borderStyle: "solid",
                                  }}
                                >
                                  <button
                                    className="link"
                                    onClick={() =>
                                      handleUpdate(
                                        circuit.mapNo,
                                        circuit.circuitNo,
                                        circuit.voltageRating
                                      )
                                    }
                                    style={{ color: "Gray" }}
                                  >
                                    {circuit.circuitNo}
                                  </button>
                                </td>
                                <td
                                  style={{
                                    width: "220px",
                                    borderWidth: "1.5px",
                                    borderStyle: "solid",
                                  }}
                                >
                                  <button
                                    className="link"
                                    onClick={() =>
                                      handleUpdate(
                                        circuit.mapNo,
                                        circuit.circuitNo,
                                        circuit.voltageRating
                                      )
                                    }
                                    style={{ color: "Gray" }}
                                  >
                                    {circuit.lineName}
                                  </button>
                                </td>
                                <td
                                  style={{
                                    width: "120px",
                                    borderWidth: "1.5px",
                                    borderStyle: "solid",
                                  }}
                                >
                                  <button
                                    className="link"
                                    onClick={() => handleDelete(circuit)}
                                    style={{ color: "Gray" }}
                                  >
                                    Del
                                  </button>
                                </td>
                              </tr>
                            ))
                          )
                      ) : (
                        <Loader />
                      )}
                    </tbody>
                  </table>
                </div>
              ))}
          </div>
          <br />
          <div style={{ width: "100%" }}>
            <button
              className="button"
              onClick={() => (window.location.href = "/SLCMap/home")}
            >
              Return to Main
            </button>
          </div>
          <br />
        </div>
      )}
    </>
  );
};

export default CircuitUpdate;
