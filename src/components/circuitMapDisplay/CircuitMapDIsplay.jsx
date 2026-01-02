import React, { useEffect , useState } from 'react';
import axios from "axios";
import { useLocation } from "react-router-dom";
import { isUser } from '../../Auth/groupAuth';
const API_URL = process.env.REACT_APP_BASE_URL;


const CircuitMapDisplay = () => {
    const [file , setFile] = useState(null)
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const fileName = queryParams.get("file") || "";
    const [isValid , setIsValid] = useState(false)
    useEffect(() => {
        const admin = isUser()
        if(!admin){
            window.location.href = "/SLCMap/error?error=Access Denied. You do not have required permission to access this page";
        }else{
            setIsValid(true)
        }
        axios.get(`${API_URL}/api/Map/GetMapFile?MapFileName=${fileName}`, { responseType: 'blob' })
            .then(response => {
            if(!response){
                window.location.href = "/SLCMap/error?error=File not found";
            }
            else if (response.headers['content-type'] === 'application/pdf') {
                const fileURL = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
                setFile(fileURL);
            } else {
                window.location.href = "/SLCMap/error?error=Map File not found, contact support at 52428";
            }
            })
            .catch(error => {
                if(error?.response?.status === 404){
                    window.location.href = "/SLCMap/error?error=Map File not found, contact support at 52428"
                }else{
                    window.location.href = "/SLCMap/error?error=" + error;
                }
            
            });
    }, []);
    return (

        <div>
            <style>{`
                embed {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    border: none;
                }
            `}</style>
            {file && isValid? <embed src={file} width="100%" height="600px" type="application/pdf" /> 
            : <></>}
            
        </div>
    );
};

export default CircuitMapDisplay;
