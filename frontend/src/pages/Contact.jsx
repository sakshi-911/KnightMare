import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import FormPage from "../components/FormPage";
import { commoncontext } from "../contexts/commoncontext";
import { useSubmit } from "../hooks/useSubmit";
import { api } from "../utils/api";

const Contact = () => {
  const { token, user } = useContext(commoncontext);
  const [form, setForm] = useState({ name: "", email: user?.email || "", Feedback: "" });
  const change = ({ target }) => setForm({ ...form, [target.name]: target.value });

  const { busy, error, submit } = useSubmit(async () => {
    await api.post("/auth/sendFeedback", form);
    toast.success("Message sent. Thank you.");
    setForm({ ...form, Feedback: "" });
  });

  if (!token) {
    return (
      <FormPage title="Contact us" intro="Log in to send us a message, so we know where to reply.">
        <Link to="/login" state={{ from: "/contact" }} className="btn btn-primary">Log in</Link>
      </FormPage>
    );
  }
  return (
    <FormPage title="Contact us" intro="Found a bug or have an idea? Tell us.">
      <form onSubmit={submit} className="grid gap-5">
        <label className="field">Name
          <input className="input" name="name" autoComplete="name" required value={form.name} onChange={change} />
        </label>
        <label className="field">Email
          <input className="input" type="email" name="email" autoComplete="email" required value={form.email} onChange={change} />
        </label>
        <label className="field">Message
          <textarea className="input" name="Feedback" rows="5" required value={form.Feedback} onChange={change} />
        </label>
        {error && <p role="alert" className="text-bad">{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Sending" : "Send message"}</button>
      </form>
    </FormPage>
  );
};

export default Contact;
