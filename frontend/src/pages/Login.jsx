import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import FormPage from "../components/FormPage";
import GoogleSignIn from "../components/GoogleSignIn";
import { commoncontext } from "../contexts/commoncontext";
import { useSubmit } from "../hooks/useSubmit";
import { api } from "../utils/api";

const Login = () => {
  const { signIn } = useContext(commoncontext);
  const navigate = useNavigate();
  const { state } = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const change = ({ target }) => setForm({ ...form, [target.name]: target.value });
  const done = () => navigate(state?.from || "/", { replace: true });

  const { busy, error, submit } = useSubmit(async () => {
    const { data } = await api.post("/auth/login", form);
    signIn(data);
    done();
  });

  return (
    <FormPage title="Log in">
      <form onSubmit={submit} className="grid gap-5">
        <label className="field">Email
          <input className="input" type="email" name="email" autoComplete="email" required value={form.email} onChange={change} />
        </label>
        <label className="field">Password
          <input className="input" type="password" name="password" autoComplete="current-password" required value={form.password} onChange={change} />
        </label>
        {error && <p role="alert" className="text-bad">{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={busy}>Log in</button>
        <Link to="/forgotpassword" className="link text-sm justify-self-start">Forgot password?</Link>
      </form>
      <GoogleSignIn onDone={done} />
      <p className="mt-8 text-soft text-center">New here? <Link to="/register" state={state} className="link">Create an account</Link></p>
    </FormPage>
  );
};

export default Login;
