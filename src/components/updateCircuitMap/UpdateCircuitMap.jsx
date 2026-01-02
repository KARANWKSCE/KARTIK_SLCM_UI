import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate, createSearchParams } from "react-router";
import axios from "axios";
import Loader from "../../utils/Loader";
import "./UpdateCircuitMap.css";
import Popup from "./GridList";
import CircuitChnage from "./CircuitChange";
import Exception from "./CircuitException";
import validate from "../addCircuit/validation";
const API_URL = process.env.REACT_APP_BASE_URL;

const UpdatCircuitMap = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const regionCode = searchParams.get("region");
  const [mapNo, setMapNo] = useState(searchParams.get("map"));
  const [system, setSystem] = useState(searchParams.get("header"));
  const [cktNo, setCktNo] = useState(searchParams.get("circuit"));
  const [lineName, setLineName] = useState("");
  const [lineVoltage, setLineVoltage] = useState(searchParams.get("voltage"));
  const [selectedGrids, setSelectedGrids] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [gridList, setGridList] = useState([]);
  const [responseObj, setResponseObj] = useState({});
  const navigate = useNavigate();
  const [circuitData, setCircuitData] = useState([]);
  const [circuitDataCopy, setCircuitDataCopy] = useState([]);
  const [gridLoader, setGridLoader] = useState(false);
  const [mapLoader, setMapLoader] = useState(false);
  const [circuitLoader, setCircuitLoader] = useState(false);

  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedId, setSelectedId] = useState("");

  const [isCircuitChange, setIsCircuitChange] = useState(false);

  useEffect(() => {
    setGridLoader(true);
    axios
      .get(`${API_URL}/api/Grid/GetGridNames`)
      .then((response) => {
        if (response.data && response.data?.isSuccess === false) {
          window.location.href = "/SLCMap/error?error=" + response.data?.message;
        } else if (response.data && Array.isArray(response.data)) {
          let finalGrid = response.data?.map((grid) => grid.gridName);
          setGridList(finalGrid);
        } else {
          window.location.href = "/SLCMap/error?error=" + response?.message;
        }
        setGridLoader(false);
      })
      .catch((error) => {
        window.location.href = "/SLCMap/error?error=" + error;
      });
  }, [gridList.lenth == 0]);

  useEffect(() => {
    setMapLoader(true);
    setCircuitLoader(false);
    getMapData();
  }, []);

  const getMapData = () => {
    axios
      .get(
        `${API_URL}/api/Map/GetDetailMap?Region=${regionCode}&Voltage=${lineVoltage}&MapNo=${mapNo}`
      )
      .then((res) => {
        if (!res.data?.isSuccess) {
          setMapNo(res.data[0].mapNo);
          setSystem(
            res.data[0].system ? res.data[0].system : searchParams.get("header")
          );
          setCktNo(res.data[0].circuitNo);
          setLineName(res.data[0].lineName);
          setLineVoltage(res.data[0].voltageRating);
          setSelectedGrids(res.data[0].gridToCircuit.split(","));
          setResponseObj(res.data[0]);
        } else {
          window.location.href = "/SLCMap/error?error=" + res.data?.message;
        }
        setMapLoader(false);
        getCircuitData(res.data[0].groupCode);
        setCircuitLoader(true);
      });
  };

  const getCircuitData = (groupCode) => {
    axios
      .get(`${API_URL}/api/Circuit/GetCircuitTable`, {
        circuitTableDTO: {
          groupCode: groupCode,
        },
      })
      .then((res) => {
        if (!res.data?.isSuccess) {
          setCircuitData(res.data);
          setCircuitDataCopy(res.data);
        }
        setCircuitLoader(false);
      })
      .catch((error) => {
        if (error.response && error.response.status === 404) {
          window.location.href = "/SLCMap/error?error=Data not Found";
        }
        window.location.href = "/SLCMap/error?error=" + error;
      });
  };

  const handleChange = (event, index) => {
    const { name, value } = event.target;
    setCircuitData((prevData) =>
      prevData.map((item, i) =>
        index === i ? { ...item, [name]: value } : item
      )
    );
  };

 const exception = null

  const handleUpdate = () => {
    setMapNo(searchParams.get("map").trim());
    let isError = validate(
      regionCode,
      lineVoltage,
      searchParams.get("map").trim(),
      cktNo,
      lineName,
      system,
      selectedGrids
    );
    if (isError) {
      setErrorMessage(isError);
    } else {
      setErrorMessage(null);
      axios
        .put(`${API_URL}/api/Circuit/UpdateCircuit`, {
          circuitDTO: {
            regionCode: regionCode,
            voltageRating: lineVoltage,
            mapNo: searchParams.get("map").trim(),
            circuitNo: cktNo,
            lineName,
            system,
            gridToCircuit: selectedGrids.toString(),
            groupCode: "groupCode",
          },
        })
        .then((res) => {
          if (res.data && res.data?.isSuccess === false) {
            window.location.href = "/SLCMap/error?error=" + res.data?.message;
          } else if (res.data?.isSuccess) {
            // if (searchParams.get("circuit") !== cktNo) {
            //   setIsCircuitChange(true);
            // }
            searchParams.set("header", system);
            setUpdateSuccessMsg("*** MAP LINE UPDATE COMPLETE ***");
            setSearchParams(searchParams);
            getMapData();
          }
        })
        .catch((error) => {
          if (error.response && error.response.status === 404) {
            window.location.href = "/SLCMap/error?error=Data not Found";
          }
          window.location.href = "/SLCMap/error?error=" + error;
        });
    }
  };

  const handleReset = () => {
    setMapNo(responseObj.mapNo);
    setSystem(
      responseObj.system ? responseObj.system : searchParams.get("header")
    );
    setCktNo(responseObj.circuitNo);
    setLineName(responseObj.lineName);
    setLineVoltage(responseObj.voltageRating);
    setSelectedGrids(responseObj.gridToCircuit?.split(","));
  };

  const deleteMapFile = (circuit) => {
    const confirmation = window.confirm("Do you want to DELETE this map file?");
    if (confirmation) {
      axios
        .delete(`${API_URL}/api/Map/DeleteFile`, {
          data: {
            fileName: circuit.fileName,
            division: searchParams.get("division"),
            region: searchParams.get("header"),
            circuitNo: cktNo.trim(),
            fileType: circuit.fileType.trim(),
            regionCode,
            voltageRating: lineVoltage.toString(),
            mapNo: mapNo.trim(),
            fileID: circuit.fileID,
          },
        })
        .then((res) => {
          if (res.data?.isSuccess) {
            window.location.reload();
          } else {
            setUpdateSuccessMsg(null);
            setUpdateErrorMsg(
              res.data?.message ? res.data.message : "Something went wrong"
            );
          }
        })
        .catch((error) => {
          setUpdateSuccessMsg(null);
          setUpdateErrorMsg("Something went wrong");
        });
    }
  };

  const [errorCircuitId, setErrorCircuitId] = useState(null);
  const updateSelectedGrid = (newSelectedGrid) => {
    setIsPopupOpen(false);
    if (newSelectedGrid.length) {
      setErrorCircuitId(null);
      setCircuitData((prevData) =>
        prevData.map((item, i) =>
          selectedId === i
            ? { ...item, gridToMap: newSelectedGrid.toString() }
            : item
        )
      );
      // updateCircuitMap(circuitData[selectedId], selectedId, newSelectedGrid);
    } else {
      setErrorCircuitId(selectedId);
      setUpdateErrorMsg(
        `Please select Grid for Map file ${circuitData[selectedId].fileName}`
      );
    }
  };
  const validateDate = (dateString) => {
    const regex =
      /^(19|20)\d\d[- /.](0?[1-9]|1[012])[- /.](0?[1-9]|[12]\d|3[01])$/;

    if (!regex.test(dateString)) {
      return false;
    } else return true;
  };

  const [updateSuccessMsg, setUpdateSuccessMsg] = useState(null);
  const [updateErrorMsg, setUpdateErrorMsg] = useState(null);

  const updateCircuitMap = (circuit, index, newGrid) => {
    if (validateDate(circuit.revDT.split("T")[0])) {
      axios
        .put(`${API_URL}/api/Map/UpdateFile`, {
          circuitFileDTO: {
            fileName: circuit.fileName,
            newDate: circuit.revDT,
            oldDate: circuitDataCopy[index].revDT,
            revDT: circuit.revDT,
            gridToMap: newGrid ? newGrid.toString() : circuit.gridToMap,
            fileID: circuit.fileID,
            groupCode: circuitDataCopy[index].groupCode,
            oldFileName: circuitDataCopy[index].fileName,
            regionCode: regionCode,
            regionName: searchParams.get("header"),
            voltageRating: lineVoltage,
            mapNo,
            circuitNo: cktNo,
            lineName,
            system: /^ *$/.test(system) ? searchParams.get("header") : system,
            gridToCircuit: selectedGrids.toString(),
            division: searchParams.get("division"),
          },
        })
        .then((res) => {
          window.scrollTo({
            top: 0,
            behavior: "smooth",
          });
          if (newGrid) {
            setUpdateErrorMsg(null);
            setUpdateSuccessMsg(null);
            return;
          }
          if (res.data?.isSuccess) {
            setUpdateSuccessMsg(res.data?.message);
            setUpdateErrorMsg(null);
            getCircuitData(circuitDataCopy[index].groupCode);
          } else {
            setUpdateSuccessMsg(null);
            setUpdateErrorMsg(res.data?.message);
          }
        })
        .catch((error) => {
          if (error.response && error.response.status === 404) {
            window.location.href = "/SLCMap/error?error=Data not Found";
          }
          window.location.href = "/SLCMap/error?error=" + error;
        });
    } else {
      setUpdateErrorMsg(
        `INVALID DATE: ${
          circuit.revDT.split("T")[0]
        } Is not a valid date format`
      );
    }
  };
  return (
    <div className="content">
      {isPopupOpen && (
        <Popup
          items={gridList}
          selected={errorCircuitId == null ? selectedItems : []}
          onSubmit={(value) => updateSelectedGrid(value)}
          onClose={() => setIsPopupOpen(false)}
        />
      )}
      {exception ? (
          <Exception message={exception} />
      ) : (
        <>
          <div className="TableHeader" style={{ height: "50px" }}>
            <br />
            <span>
              {searchParams.get("division")}&nbsp;{searchParams.get("header")}{" "}
              Switching Center Circuit Map Update
            </span>
          </div>
          {isCircuitChange ? (
            <CircuitChnage
              newCktNo={cktNo}
              onClose={() => {
                setIsCircuitChange(false);
                searchParams.set("circuit", cktNo);
                setSearchParams(searchParams);
              }}
            />
          ) : (
            <div className="body" style={{ height: "100%" }}>
              {!(gridLoader && mapLoader && circuitLoader) ? (
                <div className="panelStyle" style={{ height: "100%" }}>
                  <table aria-hidden="true" width="100%">
                    <colgroup>
                      <col span="1" style={{ width: "25%" }} />
                      <col span="1" style={{ width: "50%" }} />
                      <col span="1" style={{ width: "25%" }} />
                    </colgroup>

                    <tbody>
                      <tr>
                        <td style={{ textAlign: "center" }} colSpan="3">
                          <br />
                          <p className="breadcrumb" style={{ margin: 0 }}>
                            To make circuit line changes: Use the{" "}
                            <b>"Update Line"</b> button located next to the{" "}
                            <b>Reset</b> button
                          </p>
                          <p className="breadcrumb" style={{ margin: 0 }}>
                            To make map file changes: Use the <b>"Update"</b>{" "}
                            button located next to the <b>Delete</b> button
                          </p>
                          <br />
                        </td>
                      </tr>
                      <tr>
                        <td></td>
                        <td>
                          <table aria-hidden="true"
                            width="95%"
                            align="center"
                            border="1"
                            style={{
                              backgroundColor: "white",
                              textAlign: "center",
                              borderCollapse: "collapse",
                            }}
                          >
                            <tbody>
                              <tr>
                                <td className="tdstyle1" align="left">
                                  Map No :
                                </td>
                                <td
                                  style={{ width: "55%", textAlign: "left" }}
                                  align="left"
                                >
                                  <input
                                    data-testid="mapNo"
                                    type="text"
                                    value={mapNo}
                                    onChange={(e) => setMapNo(e.target.value)}
                                    maxLength="5"
                                    style={{
                                      width: "45%",
                                      borderWidth: "1.2px",
                                      border: "1px inset #0d0b0b",
                                    }}
                                  />
                                </td>
                              </tr>
                              <tr>
                                <td className="tdstyle1">System :</td>
                                <td style={{ width: "55%", textAlign: "left" }}>
                                  <input
                                    data-testid="system"
                                    type="text"
                                    value={system}
                                    onChange={(e) => setSystem(e.target.value)}
                                    maxLength="10"
                                    style={{
                                      width: "45%",
                                      borderWidth: "1.2px",
                                      border: "1px inset #0d0b0b",
                                    }}
                                  />
                                </td>
                              </tr>
                              <tr>
                                <td className="tdstyle1">Circuit No :</td>
                                <td style={{ width: "55%", textAlign: "left" }}>
                                  <input
                                    data-testid="cktNo"
                                    type="text"
                                    value={cktNo}
                                    onChange={(e) => setCktNo(e.target.value)}
                                    maxLength="8"
                                    style={{
                                      width: "45%",
                                      borderWidth: "1.2px",
                                      border: "1px inset #0d0b0b",
                                    }}
                                  />
                                </td>
                              </tr>
                              <tr
                                style={{
                                  borderCollapse: "collapse",
                                  border: "1px solid rgb(128, 128, 128)",
                                }}
                              >
                                <td
                                  className="tdstyle1"
                                  data-testid="lineVoltage"
                                >
                                  Line Voltage:
                                </td>
                                <td style={{ width: "60%", textAlign: "left" }}>
                                  <input
                                    type="text"
                                    value={
                                      lineVoltage === 0 ? "Idle" : lineVoltage
                                    }
                                    style={{
                                      width: "45%",
                                      borderWidth: "1.2px",
                                      border: "1px inset #0d0b0b",
                                    }}
                                    readOnly
                                  />
                                </td>
                              </tr>
                              <tr
                                style={{
                                  borderCollapse: "collapse",
                                  border: "1px solid rgb(128, 128, 128)",
                                }}
                              >
                                <td className="tdstyle1" data-testid="lineName">
                                  Line Name :
                                </td>
                                <td style={{ width: "55%", textAlign: "left" }}>
                                  <input
                                    type="text"
                                    value={lineName}
                                    onChange={(e) =>
                                      setLineName(e.target.value)
                                    }
                                    style={{
                                      width: "98%",
                                      borderWidth: "1.2px",
                                      border: "1px inset #0d0b0b",
                                    }}
                                  />
                                </td>
                              </tr>
                              <tr>
                                <td className="tdstyle1">Grids</td>
                                <td>
                                  <div className="scrollableNew">
                                    <div
                                      className="GridStyle"
                                      style={{
                                        overflowY: "scroll",
                                        maxHeight: "180px",
                                        padding: '1px'
                                      }}
                                    >
                                      {gridList.map((grid) => (
                                        <div key={grid} style={{padding: '1px'}}>
                                          <input
                                            type="checkbox"
                                            value={grid}
                                            checked={selectedGrids.includes(
                                              grid.trim()
                                            )}
                                            onChange={(e) => {
                                              if (e.target.checked) {
                                                setSelectedGrids([
                                                  ...selectedGrids,
                                                  e.target.value,
                                                ]);
                                              } else {
                                                setSelectedGrids(
                                                  selectedGrids.filter(
                                                    (item) =>
                                                      item !== e.target.value
                                                  )
                                                );
                                              }
                                            }}
                                          />
                                          <label>{grid}</label>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            </tbody>
                          </table>
                          <br />
                        </td>
                        <td></td>
                      </tr>
                      <tr>
                        <td></td>
                        <td>
                          <div style={{ textAlign: "center" }}>
                            {errorMessage ? (
                              <label
                                className="dataSTRIPRed"
                                style={{ fontWeight: "bold" }}
                              >
                                {errorMessage}
                              </label>
                            ) : (
                              <></>
                            )}
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td></td>
                        <td>
                          <table aria-hidden="true" width="100%">
                            <colgroup>
                              <col span="1" style={{ width: "40%" }} />
                              <col span="1" style={{ width: "20%" }} />
                              <col span="1" style={{ width: "40%" }} />
                            </colgroup>
                            <tbody>
                              <tr>
                                <td style={{ textAlign: "right" }}>
                                  <button
                                    className="button"
                                    onClick={handleUpdate}
                                  >
                                    UPDATE LINE
                                  </button>
                                </td>
                                <td></td>
                                <td style={{ textAlign: "left" }}>
                                  <button
                                    className="button"
                                    onClick={handleReset}
                                  >
                                    RESET
                                  </button>
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </td>
                      </tr>
                      <tr>
                        <td></td>
                        <td align="center">
                          <p
                            style={{
                              paddingLeft: "4px",
                              backgroundColor: "red",
                              color: "yellow",
                            }}
                          >
                            All map file Updates will <b>ONLY</b> be performed
                            using the <b>"SCE NAS Path"</b>
                          </p>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                  <table aria-hidden="true" width="100%">
                    <colgroup>
                      <col span="1" style={{ width: "5%" }} />
                      <col span="1" style={{ width: "90%" }} />
                      <col span="1" style={{ width: "5%" }} />
                    </colgroup>
                    <tbody>
                      {circuitData.length ? (
                        <tr>
                          <td></td>
                          <table
                            align="center"
                            border={1}
                            style={{ backgroundColor: "white", borderCollapse: "collapse" }}
                          >
                            <thead>
                              <tr className="thstyle2" align="center">
                                <th style={{  color: "black" }}>
                                  File Name
                                </th>
                                <th style={{ color: "black" }}>
                                  File Type
                                </th>
                                <th style={{ color: "black" }}>
                                  Rev. Date*
                                </th>
                                <th style={{ color: "black" }}>
                                  File
                                </th>
                                <th style={{ color: "black" }}>
                                  File
                                </th>
                                <th style={{ color: "black" }}>
                                  &nbsp;
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {circuitData.map((circuit, index) => (
                                <tr key={circuit.fileName}>
                                  <td
                                    className="GridItemStyle"
                                    style={{ width: "225px" }}
                                  >
                                    <input
                                      type="text"
                                      name="fileName"
                                      style={{
                                        backgroundColor:
                                          errorCircuitId == selectedId
                                            ? "yellow"
                                            : "white",
                                        width: "95%",
                                        borderWidth: "1.2px",
                                        border: "1px inset #0d0b0b",
                                      }}
                                      value={circuit.fileName}
                                      onChange={(event) =>
                                        handleChange(event, index)
                                      }
                                    />
                                  </td>
                                  <td
                                    className="GridItemStyle"
                                    style={{ width: "120px" }}
                                  >
                                    <input
                                      type="text"
                                      value={circuit.fileType}
                                      style={{
                                        width: "90%",
                                        borderWidth: "1.2px",
                                        border: "1px inset #0d0b0b",
                                      }}
                                      readOnly
                                    />
                                  </td>
                                  <td
                                    className="GridItemStyle"
                                    style={{ width: "120px" }}
                                  >
                                    <input
                                      type="text"
                                      name="revDT"
                                      value={circuit.revDT.split("T")[0]}
                                      onChange={(event) =>
                                        handleChange(event, index)
                                      }
                                      style={{ width: "90%" }}
                                    />
                                  </td>
                                  <td className="" style={{ width: "100px" }}>
                                    <button
                                      className="link"
                                      onClick={() => {
                                        if (errorCircuitId == null) {
                                          updateCircuitMap(circuit, index);
                                        }
                                      }}
                                    >
                                      Update
                                    </button>
                                  </td>
                                  <td className="" style={{ width: "100px" }}>
                                    <button
                                      className="link"
                                      onClick={() => deleteMapFile(circuit)}
                                    >
                                      Delete
                                    </button>
                                  </td>
                                  <td className="" style={{ width: "100px" }}>
                                    <button
                                      className="link"
                                      onClick={() => {
                                        setSelectedId(index);
                                        setSelectedItems(
                                          circuit.gridToMap.split(",")
                                        );
                                        setIsPopupOpen(true);
                                      }}
                                    >
                                      Select Grid
                                    </button>
                                    <p className="new-line">
                                      {selectedId == errorCircuitId
                                        ? ""
                                        : circuit.gridToMap}
                                    </p>
                                  </td>
                                </tr>
                              ))}
                              <tr>
                                <td
                                  align="right"
                                  colSpan="6"
                                  style={{
                                    fontSize: "12px",
                                    visibility: "none",
                                  }}
                                >
                                  <label
                                    style={{
                                      backgroundColor: "white",
                                      display: "inline-block",
                                      width: "100%",
                                      textAlign: "right",
                                    }}
                                  >
                                    * Use date format yyyy-mm-dd, e.g.,
                                    {new Date()
                                      .toLocaleDateString("en-CA")
                                      .replace(/-/g, "-")}
                                  </label>
                                </td>
                              </tr>
                            </tbody>
                          </table>
                          <td></td>
                        </tr>
                      ) : (
                        <tr>
                          <td></td>
                          <table
                            aria-hidden="true"
                            className=""
                            style={{
                              backgroundColor: "white",
                              width: "31%",
                              margin: "auto",
                              borderCollapse: "collapse",
                            }}
                            border={1}
                          >
                            <tbody>
                              <tr>
                                <td colSpan="6">
                                  <div></div>
                                </td>
                              </tr>
                              <tr>
                                <td
                                  align="right"
                                  colSpan="6"
                                  style={{ fontSize: "12px" }}
                                >
                                  <label
                                    style={{
                                      backgroundColor: "white",
                                      display: "inline-block",
                                      width: "100%",
                                      textAlign: "right",
                                    }}
                                  >
                                    * Use date format yyyy-mm-dd, e.g.,
                                    {new Date()
                                      .toLocaleDateString("en-CA")
                                      .replace(/-/g, "-")}
                                  </label>
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </tr>
                      )}
                    </tbody>
                  </table>
                  <table aria-hidden="true" width="100%">
                    <tbody>
                      <br />
                      <br />
                      <tr align="center">
                        {updateErrorMsg ? (
                          <td
                            style={{
                              display: "inline-block",
                              color: "Red",
                              fontSize: "Small",
                              fontWeight: "bold",
                              height: "25px",
                              paddingLeft: "4px",
                            }}
                          >
                            {updateErrorMsg}
                          </td>
                        ) : (
                          <td></td>
                        )}
                        {updateSuccessMsg ? (
                          <td
                            style={{
                              display: "inline-block",
                              fontSize: "Small",
                              fontWeight: "bold",
                              height: "25px",
                              paddingLeft: "4px",
                            }}
                          >
                            {updateSuccessMsg}
                          </td>
                        ) : (
                          <td></td>
                        )}
                      </tr>
                    </tbody>
                  </table>
                  <br />
                  <br />
                  <table aria-hidden="true" style={{ width: "100%" }}>
                    <colgroup>
                      <col span="1" style={{ width: "40%" }} />
                      <col span="1" style={{ width: "10%" }} />
                      <col span="1" style={{ width: "40%" }} />
                    </colgroup>
                    <tbody>
                      <tr>
                        <td style={{ textAlign: "right" }}>
                          <button
                            className="button"
                            onClick={() =>
                              navigate({
                                pathname: "/SLCMap/upload",
                                search: createSearchParams({
                                  region: regionCode,
                                  map: mapNo,
                                  circuit: cktNo,
                                  voltage: lineVoltage,
                                  header: searchParams.get("header"),
                                  groupCode: responseObj.groupCode,
                                  gridName: searchParams.get("gridName"),
                                  division: searchParams.get("division") || "",
                                }).toString(),
                              })
                            }
                          >
                            ADD MAPS
                          </button>
                        </td>
                        <td></td>
                        <td style={{ textAlign: "left" }}>
                          <button
                            className="button"
                            onClick={() =>
                              navigate({
                                pathname: "/SLCMap/circuitUpdate",
                                search: createSearchParams({
                                  regionCode,
                                  header: searchParams.get("header"),
                                  division: searchParams.get("division"),
                                  gridName: searchParams.get("gridName"),
                                }).toString(),
                              })
                            }
                          >
                            RETURN
                          </button>
                        </td>
                      </tr>
                      <br />
                      <br />
                    </tbody>
                  </table>
                </div>
              ) : (
                <Loader size={100}></Loader>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default UpdatCircuitMap;
