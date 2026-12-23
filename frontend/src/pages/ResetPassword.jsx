import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import FormPage from "../components/FormPage";
import { useSubmit } from "../hooks/useSubmit";
import { api } from "../utils/api";

const ResetPassword = () => {
  const [params] = useSearchParams();
  const token = params.get("token");
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: "", confirm: "" });
  const change = ({ target }) => setForm({ ...form, [target.name]: target.value });

  const { busy, error, submit } = useSubmit(async () => {
    if (form.password !== form.confirm) throw new Error("The passwords don't match.");
    await api.post("/auth/resetpassword", { token, password: form.password });
    toast.success("Password changed. Log in with the new one.");
    navigate("/login");
  });

  if (!token) {
    return (
      <FormPage title="Link not valid" intro="Open the link from your email, or ask for a new one.">
        <Link to="/forgotpassword" className="btn btn-primary">Get a new link</Link>
      </FormPage>
    );
  }
  return (
    <FormPage title="Choose a new password">
      <form onSubmit={submit} className="grid gap-5">
        <label className="field">New password
          <input className="input" type="password" name="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={change} />
          <small>At least 8 characters</small>
        </label>
        <label className="field">Repeat password
          <input className="input" type="password" name="confirm" autoComplete="new-password" required value={form.confirm} onChange={change} />
        </label>
        {error && <p role="alert" className="text-bad">{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={busy}>Save password</button>
      </form>
    </FormPage>
  );
};

export default ResetPassword;
