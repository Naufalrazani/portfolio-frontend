import { useState, useCallback } from "react";
import { useNavigate } from "react-router";
import { login as loginApi } from "../../../services/api/auth.api";
import AuthContext from "./AuthContext";

const TOKEN_KEY = "portfolio_admin_token";

function getToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

function storeToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token);
}

function removeToken() {
  sessionStorage.removeItem(TOKEN_KEY);
}

export default function AuthProvider({ children }) {
  const [token, setToken] = useState(getToken);
  const navigate = useNavigate();

  const isAuthenticated = token !== null;

  const login = useCallback(
    async (credentials) => {
      const data = await loginApi(credentials);
      storeToken(data.token);
      setToken(data.token);
      return data;
    },
    [],
  );

  const logout = useCallback(() => {
    removeToken();
    setToken(null);
    navigate("/admin/login", { replace: true });
  }, [navigate]);

  const value = {
    token,
    isAuthenticated,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
