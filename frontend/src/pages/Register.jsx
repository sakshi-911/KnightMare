import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import FormPage from "../components/FormPage";
import GoogleSignIn from "../components/GoogleSignIn";
import { commoncontext } from "../contexts/commoncontext";
import { useSubmit } from "../hooks/useSubmit";
import { api } from "../utils/api";

const Register = () => {
  const { signIn } = useContext(commoncontext);
  const navigate = useNavigate();
  const { state } = useLocation();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const change = ({ target }) => setForm({ ...form, [target.name]: target.value });
  const done = () => navigate(state?.from || "/", { replace: true });

  const { busy, error, submit } = useSubmit(async () => {
    const { data } = await api.post("/auth/register", form);
    signIn(data);
    done();
  });

  return (
    <FormPage title="Create account" intro="Save your games, earn points and climb the leaderboard.">
      <form onSubmit={submit} className="grid gap-5">
        <label className="field">Username
          <input className="input" name="username" autoComplete="username" required minLength={3} maxLength={20} pattern="[A-Za-z0-9._\-]+" title="Letters, numbers, dots, dashes or underscores" value={form.username} onChange={change} />
        </label>
        <label className="field">Email
          <input className="input" type="email" name="email" autoComplete="email" required value={form.email} onChange={change} />
        </label>
        <label className="field">Password
          <input className="input" type="password" name="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={change} />
          <small>At least 8 characters</small>
        </label>
        {error && <p role="alert" className="text-bad">{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={busy}>Create account</button>
      </form>
      <GoogleSignIn onDone={done} />
      <p className="mt-8 text-soft text-center">Already have an account? <Link to="/login" state={state} className="link">Log in</Link></p>
    </FormPage>
  );
};

export default Register;
