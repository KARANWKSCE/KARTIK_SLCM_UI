import { useOktaAuth } from "@okta/okta-react";
import PropTypes from "prop-types";

const AccessDenied=(props) =>{
    const { authState} = useOktaAuth();
    if(props?.error){
        authState.error=true
    }
    return (
        <>
        <h1>You are not authorized to access the Transmission Single Line Circuit.</h1 >
        <h3>To request access please submit a request via IGAM for the role: "Single Line Circuit Mapping User (Prod)".</h3 >
        </>
    );
}

AccessDenied.propTypes={
    error: PropTypes.bool
}

export default AccessDenied;