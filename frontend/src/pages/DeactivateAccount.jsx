import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import FormPage from "../components/FormPage";
import { commoncontext } from "../contexts/commoncontext";
import { useSubmit } from "../hooks/useSubmit";
import { api } from "../utils/api";

const DeactivateAccount = () => {
  const { user, logout } = useContext(commoncontext);
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");

  const { busy, error, submit } = useSubmit(async () => {
    await api.post("/auth/deactivateAccount", { password });
    toast.success("Your account was deleted.");
    navigate("/");
    logout();
  });

  return (
    <FormPage title="Delete account" intro="Your profile, score and saved games will be removed for good. This can't be undone.">
      <form onSubmit={submit} className="grid gap-5">
        {/* Accounts made with Google have no password to ask for */}
        {user.hasPassword !== false && (
          <label className="field">Password
            <input className="input" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
        )}
        <label className="field">Type your username, {user.username}, to confirm
          <input className="input" autoComplete="off" required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} />
        </label>
        {error && <p role="alert" className="text-bad">{error}</p>}
        <button type="submit" className="btn btn-danger" disabled={busy || confirmation !== user.username}>Delete my account</button>
        <Link to="/settings" className="btn">Keep my account</Link>
      </form>
    </FormPage>
  );
};

export default DeactivateAccount;
