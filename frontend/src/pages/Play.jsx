import { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiFlag, FiX } from "react-icons/fi";
import ChessBoard from "../components/ChessBoard";
import MoveList from "../components/MoveList";
import PlayerBar from "../components/PlayerBar";
import ReplayControls from "../components/ReplayControls";
import Segmented from "../components/Segmented";
import { commoncontext } from "../contexts/commoncontext";
import { profileContext } from "../contexts/profileContext";
import { LEVELS, useChessGame } from "../hooks/useChessGame";
import { isInCheck, isPromotion, legalMovesFrom, opposite } from "../chess-logic/Position";
import { describeOutcome, toResult } from "../utils/games";
import { api, errorMessage } from "../utils/api";

const TIMES = [300, 600, 900].map((seconds) => ({ value: seconds, label: `${seconds / 60} min` }));
const SIDES = [
  { value: "white", label: "White" },
  { value: "random", label: "Random" },
  { value: "black", label: "Black" },
];

const Play = () => {
  const { token, user } = useContext(commoncontext);
  const { refreshProfile } = useContext(profileContext);
  const navigate = useNavigate();
  const [choice, setChoice] = useState({ seconds: 600, level: "easy", side: "white" });
  const [viewPly, setViewPly] = useState(null); // null follows the live game
  const [confirming, setConfirming] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [finished, setFinished] = useState(null);
  const [saved, setSaved] = useState(null); // { state: "saving" | "done" | "failed", ... }

  const save = useCallback(async (payload) => {
    setSaved({ state: "saving" });
    try {
      const { data } = await api.post("/games", payload);
      setSaved({ state: "done", points: data.points });
      refreshProfile().catch(() => {});
    } catch (error) {
      setSaved({ state: "failed", message: errorMessage(error), payload });
    }
  }, [refreshProfile]);

  const onFinish = useCallback(({ outcome, moves, side, level, duration }) => {
    const result = toResult(outcome, side);
    setFinished({
      _id: "latest", moves, result, playerColor: side,
      aiOpponent: { difficulty: level.id }, endTime: new Date().toISOString(),
    });
    setConfirming(false);
    setViewPly(null);
    setShowResult(true);
    if (token && moves.length) save({ moves, result, playerColor: side, difficulty: level.id, duration });
  }, [token, save]);

  const chess = useChessGame({ onFinish });
  const { status, settings, game, outcome, clocks, engineToMove, engineError } = chess;

  const inProgress = status === "playing" && game.moves.length > 0;
  useEffect(() => {
    if (!inProgress) return;
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [inProgress]);

  const begin = (next) => {
    setSaved(null);
    setShowResult(false);
    setViewPly(null);
    chess.start(next);
  };

  const last = game.moves.length;
  const ply = viewPly ?? last;
  const shown = game.positions[ply];
  const isLive = ply === last;
  const side = status === "setup" ? (choice.side === "black" ? "black" : "white") : settings.side;
  const level = status === "setup" ? LEVELS.find(({ id }) => id === choice.level) : settings.level;
  const time = (color) => (status === "setup" ? choice.seconds * 1000 : clocks[color]);
  const playing = status === "playing";
  const canMove = playing && isLive && !engineToMove;
  const text = outcome && describeOutcome(outcome, settings.side);

  const bar = (color) => (
    <PlayerBar
      name={color === side ? user?.username || "You" : "Stockfish"}
      note={color === side ? null : level.label}
      color={color}
      board={shown.board}
      time={time(color)}
      active={playing && last > 0 && chess.position.turn === color}
    />
  );

  return (
    <div className="page max-w-[78rem] !py-4 lg:!py-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:gap-10 lg:grid-cols-[minmax(0,1fr)_21rem] justify-center">
      <h1 className="sr-only">Play against Stockfish</h1>
      <div className="w-full mx-auto md:max-w-[max(18rem,calc(100dvh-15rem))]">
        {bar(opposite(side))}
        <div className="relative my-1">
          <ChessBoard
            board={shown.board}
            side={side}
            movable={canMove ? settings.side : null}
            lastMove={game.moves[ply - 1]}
            checkColor={isInCheck(shown, shown.turn) ? shown.turn : null}
            getLegalMoves={(square) => legalMovesFrom(chess.position, square)}
            isPromotion={(from, to) => isPromotion(chess.position, from, to)}
            onMove={chess.play}
          />
          {showResult && (
            <div className="absolute inset-0 grid place-items-center p-4 bg-night/70 rounded-lg z-10" style={{ animation: "fade .3s" }}>
              <div role="dialog" aria-label="Game result" className="panel relative w-full max-w-xs p-6 text-center shadow-2xl" style={{ animation: "pop .35s var(--ease-smooth)" }}>
                <button type="button" aria-label="Close" onClick={() => setShowResult(false)} className="absolute top-1 right-1 size-11 grid place-items-center text-soft hover:text-ink"><FiX size={18} /></button>
                <p className={`font-title text-6xl leading-none ${outcome.winner === settings.side ? "text-moon [text-shadow:0_0_36px_#9fd0ea]" : outcome.winner ? "text-ember [text-shadow:0_0_36px_#c01f30]" : ""}`}>{text.title}</p>
                <p className="text-soft mt-2">{text.detail}</p>
                <p className="text-sm mt-4 min-h-5" aria-live="polite">
                  {!token && "Log in before you play to save games and earn points."}
                  {saved?.state === "saving" && "Saving game"}
                  {saved?.state === "done" && (saved.points ? `+${saved.points} points` : "Game saved")}
                  {saved?.state === "failed" && (
                    <>
                      <span className="text-bad">{saved.message}</span>{" "}
                      <button type="button" className="link" onClick={() => save(saved.payload)}>Try again</button>
                    </>
                  )}
                </p>
                <div className="grid gap-2 mt-4">
                  <button type="button" className="btn btn-primary" onClick={() => begin({ ...settings, side: choice.side })}>Play again</button>
                  {last > 0 && <button type="button" className="btn" onClick={() => navigate("/analysis", { state: { game: finished } })}>Analyse game</button>}
                </div>
              </div>
            </div>
          )}
        </div>
        {bar(side)}
      </div>

      <aside className="panel p-5 flex flex-col lg:h-[min(40rem,calc(100dvh-8.5rem))] lg:self-center">
        {status === "setup" ? (
          <form
            key="setup"
            className="flex flex-col gap-6 h-full"
            style={{ animation: "fade .3s" }}
            onSubmit={(event) => {
              event.preventDefault();
              begin({ ...choice, level: LEVELS.find(({ id }) => id === choice.level) });
            }}
          >
            <h2 className="font-title text-4xl">New game</h2>
            <Segmented label="Strength" name="level" value={choice.level} onChange={(value) => setChoice({ ...choice, level: value })} options={LEVELS.map(({ id, label }) => ({ value: id, label }))} />
            <Segmented label="Time per player" name="time" value={choice.seconds} onChange={(value) => setChoice({ ...choice, seconds: value })} options={TIMES} />
            <Segmented label="Your side" name="side" value={choice.side} onChange={(value) => setChoice({ ...choice, side: value })} options={SIDES} />
            <button type="submit" className="btn btn-primary mt-auto">Start game</button>
          </form>
        ) : (
          <div key="game" className="flex flex-col gap-4 h-full min-h-0" style={{ animation: "fade .3s" }}>
            <h2 aria-live="polite" className="flex items-center gap-2.5">
              {!playing ? `${text.title} ${text.detail}` : engineToMove ? (
                <><span className="size-2 rounded-full bg-ember" style={{ animation: "pulse-dot 1.2s infinite" }} />Stockfish is thinking</>
              ) : isInCheck(chess.position, settings.side) ? "You are in check" : "Your move"}
            </h2>
            {engineError && (
              <p className="text-bad">{engineError} <button type="button" className="link" onClick={chess.retryEngine}>Try again</button></p>
            )}
            <div className="flex-1 min-h-0">
              <MoveList moves={game.moves} ply={ply} onSelect={(next) => setViewPly(next === last ? null : next)} />
            </div>
            <ReplayControls ply={ply} last={last} onChange={(next) => setViewPly(next === last ? null : next)} />
            {!playing ? (
              <button type="button" className="btn btn-primary" onClick={() => { setShowResult(false); chess.reset(); }}>New game</button>
            ) : confirming ? (
              <div className="grid grid-cols-2 gap-2">
                <button type="button" className="btn" onClick={() => setConfirming(false)}>Keep playing</button>
                <button type="button" className="btn btn-danger" onClick={chess.resign}>Resign</button>
              </div>
            ) : (
              <button type="button" className="btn" onClick={() => setConfirming(true)}><FiFlag size={16} />Resign</button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};

export default Play;
