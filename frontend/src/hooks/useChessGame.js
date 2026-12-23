import { useCallback, useEffect, useRef, useState } from "react";
import {
  applyMove, getNotation, getOutcome, hasBareKing, initialPosition, isPromotion,
  opposite, parseUCI, positionToFEN, repetitionKey, toUCI,
} from "../chess-logic/Position";
import { useStockfish } from "../stockfish/UseStockfish";
import { playSound } from "../utils/sounds";

export const LEVELS = [
  { id: "easy", label: "Easy", skill: 0, think: 300 },
  { id: "medium", label: "Medium", skill: 10, think: 800 },
  { id: "hard", label: "Hard", skill: 20, think: 1800 },
];

const newGame = () => {
  const position = initialPosition();
  return { positions: [position], keys: [repetitionKey(position)], moves: [] };
};

// Runs one game against Stockfish: turns, clocks, the engine and the result.
export function useChessGame({ onFinish }) {
  const [settings, setSettings] = useState({ side: "white", seconds: 600, level: LEVELS[0] });
  const [status, setStatus] = useState("setup"); // setup, playing, over
  const [game, setGame] = useState(newGame);
  const [outcome, setOutcome] = useState(null);
  const [clocks, setClocks] = useState({ white: 600000, black: 600000 });
  const [engineError, setEngineError] = useState(null);
  const clocksRef = useRef(clocks);
  const startedAt = useRef(0);
  const { search } = useStockfish(settings.level.skill);

  const position = game.positions[game.positions.length - 1];
  const turn = position.turn;
  const clockRunning = status === "playing" && game.moves.length > 0;

  const updateClocks = (next) => {
    clocksRef.current = next;
    setClocks(next);
  };

  const finish = useCallback((result, moves) => {
    setStatus("over");
    setOutcome(result);
    playSound("end");
    onFinish({
      outcome: result,
      moves: moves.map((move) => move.uci),
      side: settings.side,
      level: settings.level,
      duration: (Date.now() - startedAt.current) / 1000,
    });
  }, [onFinish, settings]);

  const start = (next) => {
    const side = next.side === "random" ? (Math.random() < 0.5 ? "white" : "black") : next.side;
    setSettings({ ...next, side });
    setGame(newGame());
    setOutcome(null);
    setEngineError(null);
    updateClocks({ white: next.seconds * 1000, black: next.seconds * 1000 });
    startedAt.current = Date.now();
    setStatus("playing");
  };

  const play = useCallback((from, to, promotion) => {
    if (status !== "playing") return;
    const piece = isPromotion(position, from, to) ? promotion || "queen" : undefined;
    const { position: next, captured } = applyMove(position, from, to, piece);
    const nextGame = {
      positions: [...game.positions, next],
      keys: [...game.keys, repetitionKey(next)],
      moves: [...game.moves, { uci: toUCI(from, to, piece), san: getNotation(position, from, to, piece), from, to, captured: Boolean(captured), ply: game.moves.length }],
    };
    setGame(nextGame);
    const result = getOutcome(next, nextGame.keys);
    if (result) finish(result, nextGame.moves);
    else playSound(captured ? "capture" : "move");
  }, [status, position, game, finish]);

  // The latest play() without restarting the engine search when it changes
  const playRef = useRef(play);
  useEffect(() => { playRef.current = play; }, [play]);

  const engineToMove = status === "playing" && turn !== settings.side;
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!engineToMove) return;
    let cancelled = false;
    const think = Math.min(settings.level.think, clocksRef.current[turn] / 20);
    search(positionToFEN(position), Math.max(Math.round(think), 50)).then(({ move }) => {
      if (cancelled || !move) return;
      const { from, to, promotion } = parseUCI(move);
      playRef.current(from, to, promotion);
    }).catch((error) => {
      if (!cancelled) setEngineError(error.message);
    });
    return () => { cancelled = true; };
  }, [engineToMove, position, turn, settings.level, search, attempt]);

  // Clocks follow real time, so a slow or hidden tab does not gain time
  const finishRef = useRef(finish);
  useEffect(() => { finishRef.current = finish; }, [finish]);
  useEffect(() => {
    if (!clockRunning) return;
    const began = Date.now();
    const base = clocksRef.current[turn];
    const tick = () => updateClocks({ ...clocksRef.current, [turn]: Math.max(0, base - (Date.now() - began)) });
    const timer = setInterval(() => {
      tick();
      if (clocksRef.current[turn] > 0) return;
      clearInterval(timer);
      const winner = opposite(turn);
      finishRef.current(
        hasBareKing(position.board, winner)
          ? { winner: null, reason: "timeout" }
          : { winner, reason: "timeout" },
        game.moves,
      );
    }, 100);
    return () => {
      clearInterval(timer);
      if (clocksRef.current[turn] > 0) tick();
    };
  }, [clockRunning, turn, position, game.moves]);

  const resign = () => finish({ winner: opposite(settings.side), reason: "resign" }, game.moves);
  const retryEngine = () => {
    setEngineError(null);
    setAttempt((n) => n + 1);
  };

  return {
    settings, status, outcome, clocks, game, position, engineToMove, engineError,
    start, play, resign, retryEngine, reset: () => { setGame(newGame()); setOutcome(null); setStatus("setup"); },
  };
}
