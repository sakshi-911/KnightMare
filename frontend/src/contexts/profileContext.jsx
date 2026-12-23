import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { commoncontext } from "./commoncontext";
import { api } from "../utils/api";

export const profileContext = createContext();

// Keeps the signed-in user's details and rank up to date
const ProfileProvider = ({ children }) => {
  const { token, setUser } = useContext(commoncontext);
  const [userRank, setUserRank] = useState(null);

  const refreshProfile = useCallback(async () => {
    const { data } = await api.get("/auth/user");
    setUser(data.user);
    setUserRank(data.rank);
  }, [setUser]);

  useEffect(() => {
    if (token) refreshProfile().catch((error) => console.error("Could not refresh the profile:", error.message));
    else setUserRank(null);
  }, [token, refreshProfile]);

  const value = useMemo(() => ({ userRank, refreshProfile }), [userRank, refreshProfile]);
  return <profileContext.Provider value={value}>{children}</profileContext.Provider>;
};

export default ProfileProvider;
