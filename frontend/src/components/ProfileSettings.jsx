import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { commoncontext } from "../contexts/commoncontext";
import { useSubmit } from "../hooks/useSubmit";
import { api } from "../utils/api";
import Avatar from "./Avatar";

const Row = ({ title, text, children }) => (
  <div className="py-5 flex flex-wrap items-center justify-between gap-4">
    <div className="min-w-0">
      <h2 className="text-base">{title}</h2>
      <p className="text-soft break-words">{text}</p>
    </div>
    {children}
  </div>
);

const ProfileSettings = () => {
  const { user, setUser, logout } = useContext(commoncontext);
  const navigate = useNavigate();
  const [username, setUsername] = useState(null); // null while not editing

  const { busy, error, submit } = useSubmit(async () => {
    const { data } = await api.post("/auth/username", { username });
    setUser(data.user);
    setUsername(null);
    toast.success("Username updated.");
  });

  return (
    <div className="divide-y divide-line/60">
      <Row title="Profile picture" text="PNG, JPG or WebP, up to 5 MB">
        <div className="flex items-center gap-4">
          <Avatar user={user} className="size-11" />
          <Link to="/changeprofilepic" className="btn">Change</Link>
        </div>
      </Row>

      {username === null ? (
        <Row title="Username" text={user.username}>
          <button type="button" className="btn" onClick={() => setUsername(user.username)}>Change</button>
        </Row>
      ) : (
        <form onSubmit={submit} className="py-5 grid gap-3">
          <label className="field">Username
            <input className="input" autoFocus required minLength={3} maxLength={20} pattern="[A-Za-z0-9._\-]+" title="Letters, numbers, dots, dashes or underscores" value={username} onChange={(event) => setUsername(event.target.value)} />
          </label>
          {error && <p role="alert" className="text-bad">{error}</p>}
          <div className="flex gap-2">
            <button type="submit" className="btn btn-primary" disabled={busy || username === user.username}>Save</button>
            <button type="button" className="btn" onClick={() => setUsername(null)}>Cancel</button>
          </div>
        </form>
      )}

      <Row title="Password" text="We'll email you a link to change it">
        <Link to="/forgotpassword" className="btn">Change</Link>
      </Row>
      <Row title="Log out" text="Your games and score stay saved">
        <button type="button" className="btn" onClick={() => { navigate("/"); logout(); }}>Log out</button>
      </Row>
      <Row title="Delete account" text="Removes your profile and games for good">
        <Link to="/deactivateAccount" className="btn btn-danger">Delete</Link>
      </Row>
    </div>
  );
};

export default ProfileSettings;
