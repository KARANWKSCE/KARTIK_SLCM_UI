import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router';
import validate from './validation';
import './AddCircuit.css';
import { isAdmin } from '../../Auth/groupAuth';
const API_URL = process.env.REACT_APP_BASE_URL;

const AddCircuit = () => {
  const [mapNo, setMapNo] = useState('');
  const [system, setSystem] = useState('');
  const [cktNo, setCktNo] = useState('');
  const [lineName, setLineName] = useState('');
  const [lineVoltage, setLineVoltage] = useState('500');
  const [selectedGrids, setSelectedGrids] = useState([]);
  const [errorMessageVisible, setErrorMessageVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('Please select a Grid'); 
  const [successMessageVisible, setSuccessMessageVisible] = useState(false);
  const [successMessage, setSuccessMessage] = useState('Success');
  const [gridList, setGridList] = useState([]);
  const [defaultSelectedGrid, setDefaultSelectedGrid] = useState([]);
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const regionCode = queryParams.get('regioncode') || "1";
  const header = queryParams.get('header') || "Devers";
  const grid = queryParams.get("grid") || "";
  const division = queryParams.get("division") || "";
  const voltageList = [{"key": "500" , "Label" : "500 kv"} , {"key": "220" , "Label" : "220 kv"} , {"key": "161" , "Label" : "161 kv"} , {"key": "115" , "Label" : "115 kv"} , {"key": "66" , "Label" : "66 kv"} , {"key": "55" , "Label" : "55 kv"} , {"key": "33" , "Label" : "33 kv"} , {"key": "0" , "Label" : "Idle"}];
  const [isValid , setIsValid] = useState(false)

  useEffect(() => {
    const admin = isAdmin()
        if(!admin){
          window.location.href = "/SLCMap/error?error=Access Denied. You do not have required permission to access this page";
        }else{
          setIsValid(true)
        }
    axios.get(`${API_URL}/api/Grid/GetGridNames`)
      .then((response) => {
        if(response.data && response.data?.isSuccess === false) {
          window.location.href = '/SLCMap/error?error=' + response.data?.message;
        }
        else if (response.data && Array.isArray(response.data)) {
          let finalGrid = response.data?.map(grid => grid.gridName);
          setGridList(finalGrid);
          if(header?.length<11){
            setSystem(header);
          }
          
          setSelectedGrids([...selectedGrids, grid])
          setDefaultSelectedGrid(...defaultSelectedGrid, grid)
        }else{
          window.location.href = '/SLCMap/error?error=' + response?.message;
        }
      })
      .catch((error) => {
        window.location.href = '/SLCMap/error?error=' + error;
      });
  }, []);

  const handleAdd = () => {
    let isError = validate(regionCode, lineVoltage, mapNo, cktNo, lineName, system, selectedGrids);
    if(isError) {
      setErrorMessageVisible(true);
      setErrorMessage(isError);
    } else {
      setErrorMessageVisible(false);
      let joinedGrids = selectedGrids?.join(',');
      let circuit = {
        "circuitDTO": {
          "regionCode": regionCode,
          "voltageRating": lineVoltage,
          "mapNo": mapNo,
          "circuitNo": cktNo,
          "groupCode": "",
          "lineName": lineName,
          "system": system,
          "gridToCircuit": joinedGrids,
          "division" : division ,
          "regionName" : header
        }
      }
      axios.post(`${API_URL}/api/Circuit/AddCircuit`, circuit)
        .then((response) => {
          if(response.data && response.data?.isSuccess === false) {
            window.location.href = '/SLCMap/error?error=' + response.data?.message;
          }else{
            setSuccessMessageVisible(true);
            if(response.data?.message){
              setSuccessMessage(response.data?.message);
            }else{
              setSuccessMessage('Circuit added successfully');
            }
            
          }
          
        })
        .catch((error) => {
          window.location.href = '/SLCMap/error?error=' + error;
        })
      
    }
  };

  const handleReset = () => {
    setMapNo('');
    if(header?.length<11){
      setSystem(header);
    }
    
    setCktNo('');
    setLineName('');
    setLineVoltage('500');
    setSelectedGrids(defaultSelectedGrid);
    setErrorMessageVisible(false);
  };

  return (
    <>
    {!isValid ? (
      <></>
    ) : successMessageVisible ? (
    <div> <h2>{successMessage}</h2>
     <br />
    <button onClick={() => window.location.href = `/SLCMap/circuitUpdate?regionCode=${regionCode}&header=${header}&gridName=${grid}&division=${division}` }>Back to List</button>
    </div> 
    ) : (
    <div className="body" style={{ height: '100%' }}>
      <div className="TableHeader" style={{ height: "50px" }}>
        <br />
        <span id="lblDivision">{division}</span>
        &nbsp;
        <span id="lblRegion">{header}</span>
        &nbsp;
        <span id="lblHeaderText" style={{ paddingLeft: "2px" }}>
        Switching Center - Circuit Add
        </span>
        <br />
      </div>
      <br />
     <div className="panelStyle" style={{ height: '100%' }}>
     <table width="100%" aria-hidden="true" >
       <colgroup>
         <col span="1" style={{ width: '25%' }} />
         <col span="1" style={{ width: '50%' }} />
         <col span="1" style={{ width: '25%' }} />
       </colgroup>
       <tbody>
         <tr>
           <td colSpan="3">
             <br />
             <br />
             <span className="breadcrumb">Enter the new circuit information and press <b>"Add"</b> button below:</span>
             <br />
             <br />
           </td>
         </tr>
         <tr>
           <td></td>
           <td >
             <table width="100%" aria-hidden="true" border="1" style={{ backgroundColor: 'white', textAlign: 'center' , borderCollapse : 'collapse' }}>
               <tbody>
                 <tr>
                   <td className="tdstyle1" style={{ textAlign: 'center', borderWidth:"3.8px", rules:"all" }}>Map No :</td>
                   <td style={{ width: '60%', textAlign: 'left' }}>
                     <input type="text" name="Map" aria-label="Map No :" value={mapNo} onChange={(e) => setMapNo(e.target.value)} maxLength="5" style={{ width: '50%' }} />
                   </td>
                 </tr>
                 <tr>
                   <td className="tdstyle1" style={{ textAlign: 'center', borderWidth:"3.8px", rules:"all"  }}>System :</td>
                   <td style={{ width: '60%', textAlign: 'left' }}>
                     <input type="text" name="System" aria-label="System :" value={system} onChange={(e) => setSystem(e.target.value)} maxLength="10" style={{ width: '50%' }} />
                   </td>
                 </tr>
                 <tr>
                   <td className="tdstyle1" style={{ textAlign: 'center', borderWidth:"3.8px", rules:"all" }}>Circuit No :</td>
                   <td style={{ width: '60%', textAlign: 'left' }}>
                     <input type="text" name="Circuit" aria-label="Circuit No :" value={cktNo} onChange={(e) => setCktNo(e.target.value)} maxLength="8" style={{ width: '50%' }} />
                   </td>
                 </tr>
                 <tr>
                   <td className="tdstyle1" style={{ textAlign: 'center', borderWidth:"3.8px", rules:"all" }}>Line Name :</td>
                   <td style={{ width: '60%', textAlign: 'left' }}>
                     <input type="text" name="Line" aria-label="Line Name :" value={lineName} onChange={(e) => setLineName(e.target.value)} style={{ width: '98%' }} />
                   </td>
                 </tr>
                 <tr>
                   <td className="tdstyle1" style={{ textAlign: 'center', borderWidth:"3.8px", rules:"all" }}>Line Voltage:</td>
                   <td style={{ width: '70%', textAlign: 'left' }}>
                     <select value={lineVoltage} name="voltage" aria-label="Line Voltage:" onChange={(e) => setLineVoltage(e.target.value)}>
                       {voltageList.map((voltage) => (
                          <option key={voltage.key} value={voltage.key}>{voltage.Label}</option> 
                         ))}
                     </select>
                   </td>
                 </tr>
                 <tr>
                   <td className="tdstyle1" style={{ textAlign: 'center', borderWidth:"3.8px", rules:"all" }}>Grids</td>
                   <td>
                     <div className="scrollableNew">
                       <div className="GridStyle" style={{overflowY: 'scroll' , maxHeight: '180px', padding: '1px'}}>
                         {gridList.map((grid) => (
                            <div key={grid} style={{padding: '1px'}}>
                              <input aria-label="gridSelect" type="checkbox" name="grid" value={grid} checked={selectedGrids.includes(grid)} onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedGrids([...selectedGrids, e.target.value]);
                                } else {
                                  setSelectedGrids(selectedGrids.filter((item) => item !== e.target.value));
                                }
                              }} />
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
             <div style={{ textAlign: 'center' }}>
               {errorMessageVisible && <span className="dataSTRIPRed" style={{ fontWeight: 'bold' }}>{errorMessage}</span>}
             </div>
           </td>
           <td></td>
         </tr>
         <tr>
           <td></td>
           <td>
             <table aria-hidden="true" width="100%">
               <colgroup>
                 <col span="1" style={{ width: '40%' }} />
                 <col span="1" style={{ width: '20%' }} />
                 <col span="1" style={{ width: '40%' }} />
               </colgroup>
               <tbody>
                 <tr>
                   <td style={{ textAlign: 'right' }}>
                     <button className="button" onClick={handleAdd}>Add</button>
                   </td>
                   <td></td>
                   <td style={{ textAlign: 'left' }}>
                     <button className="button" onClick={handleReset}>Reset</button>
                   </td>
                 </tr>
               </tbody>
             </table>
           </td>
           <td></td>
         </tr>
         <tr>
           <td></td>
           <td>
             <br />
             <br />
             <center>
            <button className="button" onClick={() => window.location.href = '/SLCMap/home'}>Return to Main</button>
             </center>
           </td>
           <td></td>
         </tr>
       </tbody>
     </table>
   </div>
   </div> )
    }
    </>
    
  );
};

export default AddCircuit;