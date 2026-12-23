import { useCallback, useContext, useEffect, useState } from "react";
import { commoncontext } from "../contexts/commoncontext";
import { api, errorMessage } from "../utils/api";

// The player's saved games, newest first. games is null while loading.
export const useGames = () => {
  const { token } = useContext(commoncontext);
  const [games, setGames] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    if (!token) {
      setGames([]);
      return;
    }
    setError(null);
    api.get("/games").then(({ data }) => setGames(data.games)).catch((err) => setError(errorMessage(err)));
  }, [token]);
  useEffect(load, [load]);

  return { games, error, reload: load };
};
