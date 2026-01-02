import { useEffect, useState } from "react";
import { setUserData, setAuthInfo, setIsAuthenticated, getIsAuthenticated ,setTrigger, getTrigger} from "./isAuth";
import { useOktaAuth } from "@okta/okta-react";
import axios from "axios";
const API_URL = process.env.REACT_APP_BASE_URL;



const AuthGuard = (props) => {

  const { authState, oktaAuth } = useOktaAuth();
  const login = async () => oktaAuth.signInWithRedirect();
  const [loggedIn,setLoggedIn]=useState(false)
  const [isAuthenticatedState, setIsAuthenticatedState] = useState(getIsAuthenticated())

  const authHandler = () => {
    setTrigger(true);
    axios.get(`${API_URL}/get/Authentication`)
      .then((response) => {
        if(response.data?.isSuccess === false){
          window.location.href = '/SLCMap/accessDenied'
        }else{
          setIsAuthenticated(true)
          setIsAuthenticatedState(true)
        }
      })
      .catch((error) => {
        window.location.href = '/SLCMap/accessDenied'
      });
  };

  useEffect(() => {
    if (getIsAuthenticated()) {
      oktaAuth.token?.getUserInfo().then((user) => {
        setUserData(user);
        setAuthInfo(authState);
        props.setter(true, user.name);
      });
    }
  }, [isAuthenticatedState]);

  useEffect(() => {
    if(oktaAuth.isLoginRedirect()){
        setLoggedIn(true)
    }
    if (!authState) return;
    if (authState.isAuthenticated) {
      let trigger = getTrigger()
      if(!trigger && !isAuthenticatedState)
        authHandler()
    }
    else if(!loggedIn && !authState.isAuthenticated) {
        login();
        setUserData(null);
    }
  }, [oktaAuth, authState]);

};

export default AuthGuard;