import { useContext } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { AudioProvider } from "./Context/AudioContext.jsx";
import { commoncontext } from "./contexts/commoncontext.jsx";
import Backdrop from "./components/Backdrop";
import Header from "./components/Header";
import Footer from "./components/Footer";
import About from "./pages/About";
import Analysis from "./pages/Analysis";
import ChangeProfilePic from "./pages/ChangeProfilePic";
import Contact from "./pages/Contact";
import DeactivateAccount from "./pages/DeactivateAccount";
import ForgotPassword from "./pages/ForgotPassword";
import Home from "./pages/Home";
import Leaderboard from "./pages/LeaderBoard";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Play from "./pages/Play";
import Profile from "./pages/Profile";
import Register from "./pages/Register";
import ResetPassword from "./pages/ResetPassword";
import Settings from "./pages/settings";

// Pages for signed-in players; everyone else logs in first and then comes back
const Private = ({ children }) => {
  const { token } = useContext(commoncontext);
  const { pathname } = useLocation();
  return token ? children : <Navigate to="/login" replace state={{ from: pathname }} />;
};

function App() {
  const { pathname } = useLocation();
  return (
    <AudioProvider>
      <div className="min-h-dvh flex flex-col">
        <Backdrop />
        <Header />
        <main key={pathname} className="flex-1 flex flex-col">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/home-user" element={<Navigate to="/" replace />} />
            <Route path="/playWithAI" element={<Play />} />
            <Route path="/analysis" element={<Analysis />} />
            <Route path="/leaderboard" element={<Private><Leaderboard /></Private>} />
            <Route path="/profile" element={<Private><Profile /></Private>} />
            <Route path="/settings" element={<Private><Settings /></Private>} />
            <Route path="/changeprofilepic" element={<Private><ChangeProfilePic /></Private>} />
            <Route path="/deactivateAccount" element={<Private><DeactivateAccount /></Private>} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgotpassword" element={<ForgotPassword />} />
            <Route path="/resetpassword" element={<ResetPassword />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
        <ToastContainer position="bottom-right" autoClose={3500} hideProgressBar theme="dark" />
      </div>
    </AudioProvider>
  );
}

export default App;
