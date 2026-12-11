import { jwtDecode } from "jwt-decode";

export const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("account");
};

export const getSession = () => {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const decoded = jwtDecode(token);
    const account = JSON.parse(localStorage.getItem("account") || "null");
    const role = decoded.role || account?.role;
    if (!decoded.exp || decoded.exp * 1000 <= Date.now() || !decoded.id || !role) {
      clearSession();
      return null;
    }
    return {
      token,
      id: String(decoded.id),
      role,
      account,
    };
  } catch {
    clearSession();
    return null;
  }
};

export const saveSession = (responseData) => {
  localStorage.setItem("token", responseData.token);
  if (responseData.data) localStorage.setItem("account", JSON.stringify(responseData.data));
  return getSession();
};

export const saveAccount = (account) => {
  localStorage.setItem("account", JSON.stringify(account));
};
