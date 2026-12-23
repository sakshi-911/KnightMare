import { useContext, useState } from "react";
import FormPage from "../components/FormPage";
import { commoncontext } from "../contexts/commoncontext";
import { useSubmit } from "../hooks/useSubmit";
import { api } from "../utils/api";

const ForgotPassword = () => {
  const { user } = useContext(commoncontext);
  const [email, setEmail] = useState(user?.email || "");
  const [sent, setSent] = useState(false);
  const { busy, error, submit } = useSubmit(async () => {
    await api.post("/auth/forgotpassword", { email });
    setSent(true);
  });

  if (sent) return <FormPage title="Check your email" intro={`We sent a link to ${email}. It works for one hour.`} />;
  return (
    <FormPage title={user ? "Change password" : "Reset password"} intro="We'll email you a link to choose a new password.">
      <form onSubmit={submit} className="grid gap-5">
        <label className="field">Email
          <input className="input" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        {error && <p role="alert" className="text-bad">{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Sending" : "Send link"}</button>
      </form>
    </FormPage>
  );
};

export default ForgotPassword;
