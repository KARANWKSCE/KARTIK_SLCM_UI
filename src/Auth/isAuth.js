export const setUserData = (data) => {
    localStorage.setItem("userData", JSON.stringify(data));
  };
  
  export const getUserInfo = () => {
    return JSON.parse(localStorage.getItem("userData") ||"{}");
  };
  
  export const setAuthInfo = (data) => {
    localStorage.setItem("authState", JSON.stringify(data));
  };
  
  export const getAuthToken = () => {
    return JSON.parse(localStorage.getItem("okta-token-storage") || "{}");
  };
  export const generateCorelationId = () => {
    const random_uuid = crypto.randomUUID();
    setCorrelationId(random_uuid);
  };
  
  export const setCorrelationId = (id) => {
    localStorage.setItem("CorrelationId", id);
  };
  
  export const getCorrelationId = () => {
    return localStorage.getItem("CorrelationId");
  };

  export const setTrigger = (data) => {
    sessionStorage.setItem("isTriggered", data.toString());
  };


  export const getTrigger = () => {
    return sessionStorage.getItem("isTriggered") === "true"
  };

  export const setIsAuthenticated = (value) => {
    sessionStorage.setItem("isAuthenticate", value.toString());
  };
  export const getIsAuthenticated = () => {
    return sessionStorage.getItem("isAuthenticate") === "true";
  };