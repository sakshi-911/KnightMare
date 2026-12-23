import { useContext, useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { FiMenu, FiVolume2, FiVolumeX, FiX } from "react-icons/fi";
import { assets } from "../assets/assets";
import { AudioContext } from "../Context/AudioContext";
import { commoncontext } from "../contexts/commoncontext";
import Avatar from "./Avatar";

const LINKS = [
  { to: "/playWithAI", label: "Play" },
  { to: "/analysis", label: "Analysis" },
  { to: "/leaderboard", label: "Leaderboard" },
];
const linkClass = ({ isActive }) =>
  `relative flex items-center min-h-11 px-3 rounded-lg transition-colors duration-200 ${isActive ? "text-ink" : "text-soft hover:text-ink"}`;

const Header = () => {
  const { isPlaying, playAudio, pauseAudio } = useContext(AudioContext);
  const { token, user } = useContext(commoncontext);
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const account = token && user
    ? [{ to: "/profile", label: "Profile" }, { to: "/settings", label: "Settings" }]
    : [{ to: "/login", label: "Log in" }, { to: "/register", label: "Create account" }];

  return (
    <header className="sticky top-0 z-20 bg-night/65 backdrop-blur-xl border-b border-moon/10">
      <div className="max-w-[78rem] mx-auto h-16 px-5 flex items-center gap-6">
        <Link to="/" className="flex items-center gap-2.5 font-title text-3xl leading-none group">
          <img src={assets.logo} alt="" className="size-9 rounded-full transition-[box-shadow,transform] duration-500 group-hover:scale-105 group-hover:shadow-[0_0_26px_#d5e4ec99]" />
          KnightMare
        </Link>
        <nav className="hidden md:flex items-center" aria-label="Main">
          {LINKS.map(({ to, label }) => <NavLink key={to} to={to} className={linkClass}>
              {({ isActive }) => (
                <>
                  {label}
                  {isActive && <Motion.span layoutId="nav-line" className="absolute inset-x-3 bottom-1 h-0.5 rounded bg-ember shadow-[0_0_12px_#ff5a5f]" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                </>
              )}
            </NavLink>)}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={isPlaying ? pauseAudio : playAudio}
            aria-pressed={isPlaying}
            aria-label="Background music"
            title={isPlaying ? "Turn music off" : "Turn music on"}
            className="size-11 grid place-items-center rounded-lg text-soft hover:text-ink transition-colors duration-200"
          >
            {isPlaying ? <FiVolume2 size={19} /> : <FiVolumeX size={19} />}
          </button>
          <div className="hidden md:flex items-center gap-2">
            {token && user ? (
              <NavLink to="/profile" className={linkClass}>
                <Avatar user={user} className="size-7 mr-2.5" />{user.username}
              </NavLink>
            ) : (
              <>
                <NavLink to="/login" className={linkClass}>Log in</NavLink>
                <Link to="/register" className="btn btn-primary">Create account</Link>
              </>
            )}
          </div>
          <button
            type="button"
            className="md:hidden size-11 grid place-items-center rounded-lg"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            {open ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="md:hidden px-2 pb-4 grid" style={{ animation: "rise .25s var(--ease-smooth)" }} aria-label="Menu">
          {[...LINKS, ...account].map(({ to, label }) => (
            <NavLink key={to} to={to} className={linkClass}>{label}</NavLink>
          ))}
        </nav>
      )}
    </header>
  );
};

export default Header;
