import { getUserInfo } from "./isAuth";
const GROUPS_USERS = process.env.REACT_APP_OKTA_GROUPS_USER;
const GROUPS_ADMIN = process.env.REACT_APP_OKTA_GROUPS_ADMIN;

export const isUser = () => {
    const userInfo = getUserInfo()
    const GROUPS = [...GROUPS_ADMIN.split(','), ...GROUPS_USERS.split(',')];
    const hasMatchingGroup = userInfo?.SLCM_Groups?.some(group => GROUPS.includes(group));
    return hasMatchingGroup || false
};

export const isAdmin = () => {
    const userInfo = getUserInfo()
    const hasMatchingGroup = userInfo?.SLCM_Groups?.some(group => GROUPS_ADMIN.includes(group));
    return hasMatchingGroup || false
};