import { createContext, useCallback, useLayoutEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { setSessionEndHandler } from "../utils/api";

export const commoncontext = createContext();

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

const ContextProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUserState] = useState(readUser);

  const setUser = useCallback((next) => {
    localStorage.setItem("user", JSON.stringify(next));
    setUserState(next);
  }, []);

  const signIn = useCallback(({ token, user }) => {
    localStorage.setItem("token", token);
    setToken(token);
    setUser(user);
  }, [setUser]);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUserState(null);
  }, []);

  // A layout effect, so it is in place before any page sends its first request
  useLayoutEffect(() => {
    setSessionEndHandler((expired) => {
      if (localStorage.getItem("token") !== expired) return;
      logout();
      toast.info("Your session has ended. Please log in again.");
    });
  }, [logout]);

  const value = useMemo(() => ({ token, user, setUser, signIn, logout }), [token, user, setUser, signIn, logout]);
  return <commoncontext.Provider value={value}>{children}</commoncontext.Provider>;
};

export default ContextProvider;
