import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import ChessBoard from "../components/ChessBoard";
import { FiAward, FiFlag, FiTrendingUp, FiZap } from "react-icons/fi";
import GameRows from "../components/GameRows";
import StatTiles from "../components/StatTiles";
import { commoncontext } from "../contexts/commoncontext";
import { profileContext } from "../contexts/profileContext";
import { replay } from "../hooks/useGameReview";
import { useGames } from "../hooks/useGames";

// Paul Morphy's "Opera Game", Paris 1858
const OPERA_GAME = replay(
  "e2e4 e7e5 g1f3 d7d6 d2d4 c8g4 d4e5 g4f3 d1f3 d6e5 f1c4 g8f6 f3b3 d8e7 b1c3 c7c6 c1g5 b7b5 c3b5 c6b5 c4b5 b8d7 e1c1 a8d8 d1d7 d8d7 h1d1 e7e6 b5d7 f6d7 b3b8 d7b8 d1d8".split(" "),
);

const ShowGame = () => {
  const { positions, moves } = OPERA_GAME;
  const [ply, setPly] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPly(positions.length - 1);
      return;
    }
    const isLast = ply === positions.length - 1;
    const timer = setTimeout(() => setPly(isLast ? 0 : ply + 1), isLast ? 5000 : 1300);
    return () => clearTimeout(timer);
  }, [ply, positions.length]);
  return (
    <figure>
      <ChessBoard board={positions[ply].board} lastMove={moves[ply - 1]} label="Morphy's Opera Game, playing through" />
      <figcaption className="mt-3 text-sm text-soft">Morphy's Opera Game, Paris 1858</figcaption>
    </figure>
  );
};

const Dashboard = () => {
  const { user } = useContext(commoncontext);
  const { userRank } = useContext(profileContext);
  const { games, error, reload } = useGames();
  const stats = [
    ["Score", user.score, <FiTrendingUp key="i" />, "text-ember"],
    ["Rank", userRank ?? "–", <FiAward key="i" />, "text-[#f0c661]"],
    ["Won", user.gamesWon, <FiFlag key="i" />, "text-good"],
    ["Day streak", user.currentStreak, <FiZap key="i" />, "text-[#f0a040]"],
  ];
  return (
    <div className="page max-w-3xl flex-1 grid content-center gap-10">
      <div className="stagger text-center">
        <h1 className="title-red break-words !text-[clamp(3.25rem,2rem+4vw,5.5rem)]">Welcome, {user.username}</h1>
        <p className="mt-5 mx-auto text-lg max-w-lg [text-shadow:0_1px_10px_#000]">
          Step into the world of <strong className="text-ember font-semibold">KnightMare</strong>, where strategy meets
          darkness. Every move could awaken an ancient curse. Are you ready to face the shadows?
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-8">
          <Link to="/playWithAI" className="btn btn-primary px-8">Start a game</Link>
          <Link to="/analysis" className="btn">Analyse</Link>
        </div>
      </div>
      <div className="grid gap-3 stagger">
        <StatTiles stats={stats} className="grid-cols-2 sm:grid-cols-4" />
        <section className="panel p-6 pb-3">
          <h2 className="mb-1">Recent games</h2>
          {error ? <p className="text-bad py-2">{error} <button type="button" className="link" onClick={reload}>Try again</button></p>
            : games?.length ? <GameRows games={games.slice(0, 3)} />
            : <p className="text-soft py-2">{games ? "Your finished games will appear here." : "Loading your games"}</p>}
        </section>
      </div>
    </div>
  );
};

const Welcome = () => (
  <>
    <section className="page min-h-[calc(100dvh-4rem)] flex flex-col justify-center">
      <div className="stagger mx-auto max-w-2xl text-center">
        <h1 className="title-red !text-[clamp(4rem,2.4rem+6.5vw,7.5rem)] !leading-[0.82]">Face the nightmare</h1>
        <p className="mt-6 mx-auto text-lg max-w-md [text-shadow:0_1px_10px_#000]">
          Play chess against Stockfish, where strategy meets darkness. Then see the move where it all turned.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-8">
          <Link to="/playWithAI" className="btn btn-primary px-8">Play now</Link>
          <Link to="/register" className="btn">Create account</Link>
        </div>
      </div>
    </section>
    <section className="bg-night/75 backdrop-blur-md border-y border-moon/10">
      <div className="page grid items-center gap-12 lg:gap-20 md:grid-cols-2 !py-20">
        <ShowGame />
        <Motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
          <h2 className="font-title text-5xl leading-none">Every move leaves a trace</h2>
          <p className="mt-5 text-lg text-soft max-w-md">
            Stockfish reviews each game you finish, marks the blunders and draws the move you missed.
            Save your games to earn points and climb the leaderboard.
          </p>
          <Link to="/analysis" className="btn mt-7">See analysis</Link>
        </Motion.div>
      </div>
    </section>
  </>
);

const Home = () => {
  const { token, user } = useContext(commoncontext);
  return token && user ? <Dashboard /> : <Welcome />;
};

export default Home;
