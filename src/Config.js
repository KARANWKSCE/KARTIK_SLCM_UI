const CLIENT_ID = process.env.REACT_APP_OKTA_CLIENT_ID || "0oa4j8v1g3xk2Y5rB5d7";
const ISSUER ="https://eix.okta.com/oauth2/default";
const OKTA_TESTING_DISABLEHTTPSCHECK = false;
const REDIRECT_URI = `${window.location.origin}/login/callback`;

// eslint-disable-next-line
export default {
  oidc: {
    clientId: CLIENT_ID,
    issuer: ISSUER,
    redirectUri: REDIRECT_URI,
    scopes: ["openid", "profile", "email", "groups"],
    pkce: true,
    disableHttpsCheck: OKTA_TESTING_DISABLEHTTPSCHECK,
    tokenManager: {
      storage: "localStorage",
    },
  },

  resourceServer: {
    messagesUrl: "https://localhost:8000/api/messages",
  },
};