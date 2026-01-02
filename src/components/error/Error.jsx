import React from 'react';
import { useLocation } from 'react-router-dom';

const ErrorPage = () => {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const errorMessage = queryParams.get('error') || 'An unexpected error has occurred.';

    return (
        <div>
            <h1>Error</h1>
            <p style={{color: "red"}}>{errorMessage}</p>
            <button onClick={() => window.location.href = "/SLCMap/home"}>Return to Main</button>
        
        </div>
    );
};

export default ErrorPage;