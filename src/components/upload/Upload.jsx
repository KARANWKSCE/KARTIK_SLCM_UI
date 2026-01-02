import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router';
import axios from 'axios';
import TreeSelect from './TreeSelect';
import CancelIcon from "@mui/icons-material/Cancel";
import ErrorModal from './errorModal';
import { isAdmin } from '../../Auth/groupAuth';
import Loader from '../../utils/Loader';
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import UploadModal from './UploadModal';

const API_URL = process.env.REACT_APP_BASE_URL;


const Upload = () => {
    const [alertMessage, setAlertMessage] = useState('');
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isMaskedVisible, setIsMaskedVisible] = useState(false);
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const regionCode = queryParams.get('region') || "";
    const mapNo = queryParams.get('map') || "";
    const circuitNo = queryParams.get('circuit') || "";
    const lineVoltage = queryParams.get('voltage') || "";
    const header = queryParams.get('header') || "";
    const division = queryParams.get("division") || "";
    const groupCode = queryParams.get("groupCode") || "";
    const gridName = queryParams.get("gridName") || "";

    const [selectedFile, setSelectedFile] = useState("Circuit Map");
    const [gridList, setGridList] = useState([]);
    const [selectedGrids, setSelectedGrids] = useState([]);

    const [treeData, setTreeData] = useState([]);
    const [selectedCheckboxes, setSelectedCheckboxes] = useState([]);

    const [fileGrid, setFileGrid] = useState([]);
    const [selectedFileGrid, setSelectedFileGrid] = useState([]);
    const [sizeGrid , setSizeGrid] = useState([]);
    const [isValid , setIsValid] = useState(false)
    const [showLoader , setShowLoader] = useState(true)
    const [uploadModalFlag, setUploadModalFlag] = useState(false);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

    useEffect(() => {
        const admin = isAdmin()
        if(!admin){
            window.location.href = "/SLCMap/error?error=Access Denied. You do not have required permission to access this page";
        }else{
            setIsValid(true)
        }

        axios.get(`${API_URL}/get/Grid/GetGridNames`)
          .then((response) => {
            if(response.data && response.data?.isSuccess === false) {
                window.location.href = '/SLCMap/error?error=' + response.data?.message;
            }
            else if (response.data && Array.isArray(response.data)) {
              let finalGrid = response.data?.map(grid => grid.gridName);
              setGridList(finalGrid);
              axios.get(`${API_URL}/get/Grid/GetDefaultGrid?switchCenterName=${header}&switchCenterId=${regionCode}`)
              .then((response) => {
                if(response.data && response.data?.isSuccess === false) {
                  window.location.href = '/SLCMap/error?error=' + response.data?.message;
                }
                if(response.data[0]) {
                    setSelectedGrids([...selectedGrids , response.data[0]?.gridName]);
                }
              }).catch((error) => {
                window.location.href = '/SLCMap/error?error=' + error;
              })  
            }else{
              window.location.href = '/SLCMap/error?error=' + response?.message;
            }
        })
        .catch((error) => {
            window.location.href = '/SLCMap/error?error=' + error;
        });
        let tree = []
        axios.get(`${API_URL}/api/Map/GetMapFileTree`).then((response) => {
            if(response.data && response.data?.isSuccess === false) {
                window.location.href = '/SLCMap/error?error=' + response.data?.message;
            }
            else if (response.data && Array.isArray(response.data)) {
                tree = response.data;
                setTreeData(tree)
                setShowLoader(false)
            }else{
            window.location.href = '/SLCMap/error?error=' + response?.message;
            }
        }).catch((error) => {
            window.location.href = '/SLCMap/error?error=' + error;
        });
      }, []);
     const handleCheckboxChange = (event) => {
        let fileObject = {id: event.target.id ,"count" : "1", "name": event.target.value , "size" : event.target.name , "replace" : "no" , "status" : false}
        setSelectedCheckboxes((prevSelected) =>
          prevSelected.includes(event.target.id)
            ? prevSelected.filter((item) => item !== event.target.id)
            : [...prevSelected, event.target.id]
        );
        setSizeGrid((prevSizeGrid) =>
            prevSizeGrid.some((file) => file.id === fileObject.id)
                ? prevSizeGrid.filter((file) => file.id !== fileObject.id)
                : [...prevSizeGrid, fileObject]
        );
      };
      
      const handleClear = () => {
        setSelectedCheckboxes([]);
        setSizeGrid([])
      };
      const handleFileClear = () => {
        setSelectedCheckboxes([]);
        setSizeGrid([])
        setFileGrid([])
        setSelectedFileGrid([])
      };
      const handleAdd = () => {
        if(selectedCheckboxes.length > 0){
          if(selectedCheckboxes.length > 6){
            alert("You can only select up to 6 files to add.");
          }else{
            setUploadModalFlag(false);
            alert("Thanks for your patience, Kindly wait till selected file is loaded")
            let mapDTO = sizeGrid.map(file => ({ fileType : selectedFile ,fileName: file.name, filePath: file.id }));
            let body = {
                "voltageRating": lineVoltage,
                "regionCode": regionCode,
                "circuitNo": circuitNo,
                "region": header,
                "division": division,
                "mapDTO": mapDTO,
                "gridToMap": selectedGrids.join(',')
            };
            axios.post(`${API_URL}/api/Map/IsReplace`, body)
              .then((response) => {
                if (response.data && response.data?.item1?.isSuccess === false) {
                closeModelPopup();
                openModal();
                setModalMessage(response.data?.item1?.message)
                handleFileClear();
                
                } else if(response.data?.item2){
                    let tempFiles = [...sizeGrid];
                    let showWarning = false
                    response.data?.item2?.forEach((resFile) => {
                        if(resFile.replaceFile === "Yes"){
                            if(!showWarning){
                                showAlert(
                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                    <WarningAmberIcon style={{ marginRight: '8px', fontSize: '50px', color: 'orange' }} />
                                    Few Map Files are already available!
                                </div>)
                                showWarning = true
                                setUploadModalFlag(true);
                            }
                        }
                        tempFiles = tempFiles.map((file) =>
                            file.id === resFile.name ? { ...file, replace: resFile.replaceFile , count: resFile.fileCount } : file
                        );
                    });
                    setFileGrid(tempFiles);
                    setSizeGrid(tempFiles)
                    setSelectedFileGrid(tempFiles)
                    closeModelPopup();
                    handleClear()
                    
                  }else{
                    window.location.href = "/SLCMap/error?error="
                  }
              })
              .catch((error) => {
                window.location.href = '/SLCMap/error?error=' + error;
              });

            
            
            
          }   
        } else {
          alert("Please select at least one file to add.");
        }
      } 
        const closeImg = {
            cursor: "pointer",
            float: "right",
            marginTop: "5px",
            width: "30px",
            'margin-right': '15px'
        };
    const showAlert = (message) => {
        setAlertMessage(message);
        setTimeout(() => setAlertMessage(''), 3000);
    };

    const openModelPopup = () => {
        
        setIsModalVisible(true);
        setIsMaskedVisible(true);
    };

    const closeModelPopup = () => {
        setIsModalVisible(false);
        setIsMaskedVisible(false);
    };
    const handleUploadModalClose = () => {
        setIsUploadModalOpen(false);
    }
    const handleUploadModalAccept = () => {
        finalUpload();
        setIsUploadModalOpen(false);
    }
   


    const handleUploadConfirm = () => {
        if(!selectedFileGrid?.length){
            showAlert(
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <WarningAmberIcon style={{ marginRight: '8px', fontSize: '50px', color: 'orange' }} />
                    Please select at least one file to upload
                </div>
            );
        }else{
            if(uploadModalFlag){
                setIsUploadModalOpen(true);
            }else{
                finalUpload();
            }
        }
       

    };
    const finalUpload = () => {
        let mapDTO = selectedFileGrid.map(file => ({ fileType : selectedFile ,fileName: file.name }));
        let body = {
            "voltageRating": lineVoltage,
            "regionCode": regionCode,
            "circuitNo": circuitNo,
            "region": header,
            "division": division,
            "mapNo" : mapNo ,
            "mapDTO": mapDTO,
            "gridToMap": selectedGrids.join(','),
            "groupCode": groupCode
        }
        axios.post(`${API_URL}/api/Map/UploadFile`, body)
        .then((response) => {
            if (response.data && response.data?.isSuccess === false) {
                window.location.href = '/SLCMap/error?error=' + response.data?.message;
            } else {
                alert("Thanks for your patience, Kindly wait till selected file is uploaded")
                showAlert(
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <CheckCircleIcon style={{ marginRight: '8px', fontSize: '50px', color: 'green' }} />
                        Files uploaded successfully!
                    </div>
                );
                const updatedFileGrid = fileGrid.map((file) => {
                    const responseFile = response.data?.find((res) => res.message === file.id);
                    return responseFile ? { ...file, status: responseFile.isSuccess } : file;
                }); 
                console.log("current file grid", fileGrid) 
                console.log("updated file grid", updatedFileGrid)
                console.log("size grid", sizeGrid)                   
                setFileGrid(updatedFileGrid);
                setSelectedFileGrid([]);
            }
        })
        .catch((error) => {
            window.location.href = '/SLCMap/error?error=' + error;
        });
    }

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMessage, setModalMessage] = useState("error")

    const openModal = () => {
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };
    

    return (
        <>
        {!isValid? <></> : 
        <div>
            {isModalOpen && <ErrorModal isOpen = {isModalOpen}  onClose={closeModal}  message={modalMessage}/>}
            {isUploadModalOpen && <UploadModal isOpen={isUploadModalOpen} onClose={handleUploadModalClose} onAccept={handleUploadModalAccept}  />}
            <div className="body" style={{ height: '100%' }}>
            <div className="TableHeader" style={{ height: '50px' }}>
                <br />
                <span style={{ fontSize: '16px' }}>{division}</span>
                <span style={{ paddingLeft: '4px', fontSize: '16px' }}>Add Maps</span>
                <br />
            </div>
            {alertMessage && (
                <div
                    id="alertMessage"
                    style={{
                        display: 'block',
                        position: 'fixed',
                        top: '20px',
                        right: '20px',
                        backgroundColor: '#FFFFFF',
                        padding: '50px',
                        borderRadius: '5px',
                        border: '1px solid black',
                    }}
                >
                    {alertMessage}
                </div>
            )}
            <br />
            <br />
            
            <table aria-hidden="true" border="1" style={{ width: '633px', backgroundColor: 'white', textAlign: 'center', borderCollapse: 'collapse' }}>
                <tbody>
                    <tr>
                        <td className="tdstyle1" style={{ textAlign: 'center', borderWidth:"3.8px", rules:"all" }}>Circuit No :</td>
                        <td style={{ width: '60%', textAlign: 'left' }}>
                            <input type="text" readOnly style={{ width: '35%' }} value={circuitNo} />
                        </td>
                    </tr>
                    <tr>
                        <td className="tdstyle1" style={{ textAlign: 'center', borderWidth:"3.8px", rules:"all" }}>Map No :</td>
                        <td style={{ width: '60%', textAlign: 'left' }}>
                            <input type="text" readOnly style={{ width: '35%' }} value={mapNo} />
                        </td>
                    </tr>
                    <tr>
                        <td className="tdstyle1" style={{ textAlign: 'center', borderWidth:"3.8px", rules:"all" }}>Region :</td>
                        <td style={{ width: '60%', textAlign: 'left' }}>
                            <input type="text" readOnly style={{ width: '35%' }} value={header} />
                        </td>
                    </tr>
                    <tr>
                        <td className="tdstyle1" style={{ textAlign: 'center', borderWidth:"3.8px", rules:"all" }}>Line Voltage:</td>
                        <td style={{ width: '70%', textAlign: 'left' }}>
                            <input type="text" readOnly style={{ width: '35%' }} value={lineVoltage==="0"?"Idle":lineVoltage}/>
                        </td>
                    </tr>
                    <tr>
                        <td className="tdstyle1" style={{ textAlign: 'center',borderWidth:"3.8px", rules:"all" }}>File Type:</td>
                        <td style={{ width: '70%', textAlign: 'left' }}>
                            <select style={{ width: '37%' }} value={selectedFile} onChange={(e) => setSelectedFile(e.target.value)}>
                                <option value="Circuit Map" name="Circuit Map">Circuit Map</option>
                                <option value="Underground" name="Underground">Underground</option>
                                <option value="Emergency" name="Emergency">Emergency</option>
                            </select>
                        </td>
                    </tr>
                    <tr>
                        <td className="tdstyle1" style={{ textAlign: 'center', borderWidth:"3.8px", rules:"all" }}>File to Upload:</td>
                        <td style={{ textAlign: 'left', paddingTop: '5px', paddingBottom: '5px' }}>
                            <div className="itemTemplate">
                                <a href="javacript:void()" onClick={openModelPopup}>
                                    CLICK HERE TO BROWSE
                                </a>
                                {isMaskedVisible && (
                                    <div
                                        className="MaskedDiv"
                                        style={{width: "100%", display: 'full', visibility: 'visible' }}
                                    ></div>
                                )}
                                {isModalVisible && (
                                    <div className="ModalPopup" style={{ display: 'block', visibility: 'visible' }}>
                                        <table aria-hidden="true" width="100%" cellPadding="2" cellSpacing="0" border="0">
                                            <tbody>
                                            
                                                <tr>
                                                    <td
                                                        style={{
                                                            width: '50%',
                                                            backgroundColor: '#FDEFBF',
                                                            color: 'Black',
                                                            fontWeight: 'bold',
                                                        }}
                                                        align="left"
                                                        valign="top"
                                                    >
                                                        <div>
                                                            <CancelIcon
                                                                color="error"
                                                                style={closeImg}
                                                                onClick={() => closeModelPopup()}
                                                            />
                                                        <div
                                                            style={{
                                                                overflowX: 'auto',
                                                                overflowY: 'auto',
                                                                fontFamily: 'Arial',
                                                                height: 'auto',
                                                                maxHeight: '300px',
                                                                minHeight: '250px',
                                                                width: '300px',
                                                            }}
                                                        >
                                                            
                                                            <br/><br/>
                                                            {showLoader ?
                                                            <Loader size={20}></Loader> :
                                                            <TreeSelect
                                                                treeData={treeData}
                                                                selectedCheckboxes={selectedCheckboxes}
                                                                handleCheckboxChange={handleCheckboxChange}
                                                                handleClear={handleClear}
                                                                region = {header}
                                                                voltage = {lineVoltage}
                                                                division = {division}
                                                            />
                                                            }
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td
                                                        style={{
                                                            width: '98%',
                                                            backgroundColor: '#FDEFBF',
                                                            color: 'White',
                                                            fontWeight: 'bold',
                                                        }}
                                                        align="center"
                                                        valign="middle"
                                                    >
                                                        <button onClick={handleAdd}>Ok</button>
                                                        &nbsp;
                                                        <button onClick={()=>handleClear()}>Clear</button>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td className="tdstyle1" style={{ textAlign: 'center', borderWidth:"3.8px", rules:"all" }}>Grids</td>
                        <td>
                     <div className="scrollableNew">
                       <div className="GridStyle" style={{overflowY: 'scroll' , maxHeight: '180px', padding: '1px'}}>
                         {gridList.map((grid) => (
                            <div key={grid} style={{padding: '1px'}}>
                              <input type="checkbox" value={grid} checked={selectedGrids.includes(grid)} onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedGrids([...selectedGrids, e.target.value]);
                                } else {
                                  setSelectedGrids(selectedGrids.filter((item) => item !== e.target.value));
                                }
                              }} />
                              <span>{grid}</span>
                            </div>
                           ))}
                   
                       </div>
                     </div>
                   </td>
                    </tr>
                </tbody>
            </table>
            <br />
            <span
                style={{
                    paddingLeft: '4px',
                    backgroundColor: 'Red',
                    color: 'Yellow',
                }}
            >
                All map file Uploads must be from the SCE NAS Path
            </span>
            <br />
            <br />
            <div style={{ textAlign: 'center' }}>
            {fileGrid?.length > 0 && 
                <div
                    style={{
                        textAlign: 'center',
                        backgroundColor: 'LightGoldenrodYellow',
                        borderColor: 'Tan',
                        borderWidth: '1px',
                        padding: '2px',
                        color: 'Black',
                        width: '90%',
                    }}
                >
                    
                        <table style={{ width: '100%' }}>
                            <thead>
                                <tr style={{ backgroundColor: 'Tan', fontWeight: 'bold' }}>
                                    <th>Select</th>
                                    <th>Count</th>
                                    <th>File Name</th>
                                    <th>Size</th>
                                    <th>Is Replace</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {fileGrid.map((file, index) => (
                                    <tr key={file.name}>
                                        <td>
                                            <input
                                                type="checkbox"
                                                disabled={file.status === true}
                                                checked={selectedFileGrid.includes(file)}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setSelectedFileGrid([...selectedFileGrid, file]);
                                                    } else {
                                                        setSelectedFileGrid(selectedFileGrid.filter((item) => item !== file));
                                                    }
                                                }}
                                            />
                                        </td>
                                        <td>{file.count}</td>
                                        <td>{file.name}</td>
                                        <td>{file.size}</td>
                                        <td>{file.replace} </td>
                                        <td>{file.status === false ? "Not Yet Uploaded" : <font color="green">Uploaded</font> }</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    
                </div>
            }
            </div>
            <br />
            <div>
                <center>
                    <span
                        className="dataSTRIPRed"
                        style={{ display: 'none', fontWeight: 'bold' }}
                    >
                        Please select a Grid
                    </span>
                    <br />
                </center>
            </div>
            <br />
            <table aria-hidden="true" style={{ height: '66px', width: '633px' }} align="center">
                <tbody>
                    <tr>
                        <td align="center" colSpan="3">
                            <button onClick={handleUploadConfirm}>Upload</button>
                            &nbsp; &nbsp; &nbsp;
                            <button onClick={handleFileClear}>Clear</button>
                        </td>
                    </tr>
                    <tr>
                        <td align="left" colSpan="3">
                            <span
                                className="lblUserMessage"
                                style={{
                                    height: '16px',
                                    fontWeight: 'bold',
                                    color: 'Red',
                                    width: '720px',
                                }}
                            ></span>
                        </td>
                    </tr>
                    <br/>
                    <br/>
                    <br/>
                    <tr>
                        <td align="center" colSpan="3">
                            <button onClick={() => window.location.href = `/SLCMap/updateCircuitMap?region=${regionCode}&header=${header}&map=${mapNo}&circuit=${circuitNo}&voltage=${lineVoltage}&division=${division}&gridName=${gridName}`}>Return to circuit</button>
                        </td>
                    </tr>
                </tbody>
            </table>
            </div>
        </div>
        }   
        </>
    );
};

export default Upload;
