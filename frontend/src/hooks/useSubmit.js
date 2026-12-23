import { useState } from "react";
import { errorMessage } from "../utils/api";

// Runs a form's action once at a time and keeps its error message
export const useSubmit = (action) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(err.isAxiosError ? errorMessage(err) : err.message);
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, submit };
};
