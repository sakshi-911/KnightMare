import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="border-t border-moon/10 bg-night/50 text-soft text-sm">
    <div className="max-w-[78rem] mx-auto px-5 min-h-16 flex flex-wrap items-center justify-between gap-x-6">
      <span className="py-2">KnightMare</span>
      <nav className="flex gap-6" aria-label="Footer">
        <Link to="/about" className="py-3 hover:text-ink transition-colors duration-200">About</Link>
        <Link to="/contact" className="py-3 hover:text-ink transition-colors duration-200">Contact</Link>
      </nav>
    </div>
  </footer>
);

export default Footer;
