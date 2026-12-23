import { useCallback, useContext, useEffect, useState } from "react";
import { FaTrophy } from "react-icons/fa";
import Avatar from "../components/Avatar";
import { commoncontext } from "../contexts/commoncontext";
import { profileContext } from "../contexts/profileContext";
import { api, errorMessage } from "../utils/api";
import { formatHours } from "../utils/games";

const PLACES = [
  { order: "sm:order-2 sm:pb-12", color: "#f0c661" },
  { order: "sm:order-1 sm:mt-10", color: "#c3d3dc" },
  { order: "sm:order-3 sm:mt-10", color: "#d08a55" },
];

const Podium = ({ players }) => (
  <ol className="mt-10 grid grid-cols-3 gap-2 sm:gap-4 stagger">
    {players.map((player, i) => (
      <li key={player._id} className={`panel panel-lift min-w-0 px-2 py-5 text-center ${PLACES[i].order}`}>
        <img src={player.profilePicture} alt="" className="mx-auto size-14 sm:size-20 rounded-full object-cover bg-raised" style={{ boxShadow: `0 0 0 2px ${PLACES[i].color}, 0 0 34px ${PLACES[i].color}66` }} />
        <p className="mt-3 font-semibold truncate">{player.username}</p>
        <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-soft"><FaTrophy style={{ color: PLACES[i].color }} aria-hidden="true" />Rank {player.rank}</p>
        <p className="mt-1 text-xl font-semibold tabular-nums">{player.score}</p>
      </li>
    ))}
  </ol>
);

const Leaderboard = () => {
  const { user } = useContext(commoncontext);
  const { userRank } = useContext(profileContext);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    let cancelled = false;
    setError(null);
    api.get("/auth/leaderboard", { params: { page, limit: 20 } })
      .then(({ data }) => { if (!cancelled) setResult(data); })
      .catch((err) => { if (!cancelled) setError(errorMessage(err)); });
    return () => { cancelled = true; };
  }, [page]);
  useEffect(load, [load]);

  return (
    <div className="page max-w-3xl">
      <h1 className="title-red">Leaderboard</h1>
      {result && userRank && (
        <p className="mt-3 text-soft">You are ranked {userRank} of {result.pagination.totalUsers} with {user.score} points.</p>
      )}
      {error && <p className="mt-8 text-bad">{error} <button type="button" className="link" onClick={load}>Try again</button></p>}
      {!result && !error && <p className="mt-8 text-soft">Loading players</p>}
      {result && !error && (
        <>
          {result.pagination.page === 1 && result.data.length >= 3 && <Podium players={result.data.slice(0, 3)} />}
          <div className="panel mt-6 px-3 sm:px-6 py-2">
          <table className={`w-full text-left transition-opacity duration-200 ${result.pagination.page === page ? "" : "opacity-50"}`}>
            <thead className="text-sm text-soft">
              <tr className="border-b border-line">
                <th className="font-normal py-3 w-12 sm:w-16">Rank</th>
                <th className="font-normal py-3">Player</th>
                <th className="font-normal py-3 text-right hidden sm:table-cell">Won</th>
                <th className="font-normal py-3 text-right hidden sm:table-cell">Time</th>
                <th className="font-normal py-3 text-right hidden sm:table-cell">Streak</th>
                <th className="font-normal py-3 text-right w-20">Score</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {result.data.map((player) => {
                const isMe = player._id === user._id;
                return (
                  <tr key={player._id} className={`border-b border-line/50 last:border-0 transition-colors duration-200 ${isMe ? "bg-blood/25" : "hover:bg-moon/5"}`} aria-current={isMe || undefined}>
                    <td className={`py-3 pl-2 ${player.rank <= 3 ? "text-moon font-semibold" : "text-soft"}`}>{player.rank}</td>
                    <td className="py-3">
                      <span className="flex items-center gap-3 min-w-0">
                        <Avatar user={player} />
                        <span className="break-all">{player.username}{isMe && <span className="text-soft"> (you)</span>}</span>
                      </span>
                    </td>
                    <td className="py-3 text-right text-soft hidden sm:table-cell">{player.gamesWon} of {player.gamesPlayed}</td>
                    <td className="py-3 text-right text-soft hidden sm:table-cell">{formatHours(player.secondsPlayed)}</td>
                    <td className="py-3 text-right text-soft hidden sm:table-cell">{player.currentStreak}</td>
                    <td className="py-3 pr-2 text-right font-medium">{player.score}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
          {result.pagination.totalPages > 1 && (
            <nav className="mt-6 flex items-center justify-between" aria-label="Pages">
              <button type="button" className="btn" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span className="text-soft">Page {page} of {result.pagination.totalPages}</span>
              <button type="button" className="btn" disabled={page >= result.pagination.totalPages} onClick={() => setPage(page + 1)}>Next</button>
            </nav>
          )}
        </>
      )}
    </div>
  );
};

export default Leaderboard;
