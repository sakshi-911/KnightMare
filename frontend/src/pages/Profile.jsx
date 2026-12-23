import { useContext } from "react";
import { Link } from "react-router-dom";
import Avatar from "../components/Avatar";
import { FiAward, FiClock, FiFlag, FiMinus, FiTarget, FiTrendingUp, FiX, FiZap } from "react-icons/fi";
import GameRows from "../components/GameRows";
import HeatMap from "../components/HeatMap";
import ProgressGraph from "../components/ProgressGraph";
import StatTiles from "../components/StatTiles";
import { commoncontext } from "../contexts/commoncontext";
import { profileContext } from "../contexts/profileContext";
import { useGames } from "../hooks/useGames";
import { formatHours } from "../utils/games";

const Profile = () => {
  const { user } = useContext(commoncontext);
  const { userRank } = useContext(profileContext);
  const { games, error, reload } = useGames();
  const stats = [
    ["Score", user.score, <FiTrendingUp key="i" />, "text-ember"],
    ["Rank", userRank ?? "–", <FiAward key="i" />, "text-[#f0c661]"],
    ["Played", user.gamesPlayed, <FiTarget key="i" />, "text-steel"],
    ["Won", user.gamesWon, <FiFlag key="i" />, "text-good"],
    ["Drawn", user.gamesDrawn, <FiMinus key="i" />, "text-soft"],
    ["Lost", user.gamesLost, <FiX key="i" />, "text-bad"],
    ["Time played", formatHours(user.secondsPlayed), <FiClock key="i" />, "text-steel"],
    ["Longest streak", `${user.longestStreak} ${user.longestStreak === 1 ? "day" : "days"}`, <FiZap key="i" />, "text-[#f0a040]"],
  ];
  return (
    <div className="page max-w-4xl grid grid-cols-[minmax(0,1fr)] gap-6 stagger">
      <div className="flex flex-wrap items-center gap-5">
        <Avatar user={user} className="size-24 ring-2 ring-moon/60 shadow-[0_0_44px_#9fd0ea59]" />
        <div className="min-w-0 flex-1">
          <h1 className="break-words">{user.username}</h1>
          <p className="text-soft mt-1 break-all">{user.email}</p>
        </div>
        <Link to="/settings" className="btn">Settings</Link>
      </div>

      <StatTiles stats={stats} className="grid-cols-2 sm:grid-cols-4" />

      <section className="panel p-6">
        <h2 className="mb-5">Score</h2>
        {user.ratingHistory.length ? <ProgressGraph history={user.ratingHistory} /> : <p className="text-soft">Finish a game to start your chart.</p>}
      </section>
      <section className="panel p-6">
        <h2 className="mb-5">Activity{user.currentStreak > 0 && <span className="ml-3 text-base font-normal text-soft">{user.currentStreak} day streak</span>}</h2>
        <HeatMap activity={user.dailyActivity} />
      </section>
      <section className="panel p-6">
        <h2 className="mb-1">Games</h2>
        {error ? <p className="text-bad mt-2">{error} <button type="button" className="link" onClick={reload}>Try again</button></p>
          : games?.length ? <GameRows games={games.slice(0, 10)} />
          : games && <p className="text-soft mt-2">No games yet. <Link to="/playWithAI" className="link">Play your first</Link></p>}
      </section>
    </div>
  );
};

export default Profile;
