import { useEffect, useMemo, useState } from "react";
import { applyMove, getNotation, getOutcome, initialPosition, parseUCI, positionToFEN, repetitionKey } from "../chess-logic/Position";

const LIMIT = 1000; // Scores beyond ten pawns count as winning
const clamp = (cp) => Math.max(-LIMIT, Math.min(LIMIT, cp));

const MARKS = [
  { min: 300, id: "blunder", label: "Blunder", tone: "text-bad" },
  { min: 120, id: "mistake", label: "Mistake", tone: "text-[#e0b070]" },
];

export const replay = (moves) => {
  const positions = [initialPosition()];
  const list = moves.map((uci, ply) => {
    const position = positions[positions.length - 1];
    const { from, to, promotion } = parseUCI(uci);
    const { position: next, captured } = applyMove(position, from, to, promotion);
    positions.push(next);
    return { uci, from, to, ply, captured: Boolean(captured), san: getNotation(position, from, to, promotion) };
  });
  return { positions, moves: list };
};

// Asks the engine about every position in turn. Scores are in centipawns for white.
export const useGameReview = (game, search) => {
  const { positions, moves } = useMemo(() => replay(game.moves), [game]);
  const [evaluations, setEvaluations] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setEvaluations([]);
    setError(null);
    const run = async () => {
      const keys = [];
      for (const position of positions) {
        keys.push(repetitionKey(position));
        const outcome = getOutcome(position, keys);
        const sign = position.turn === "white" ? 1 : -1;
        let entry;
        if (outcome) {
          const cp = !outcome.winner ? 0 : outcome.winner === "white" ? LIMIT : -LIMIT;
          entry = { cp, over: true, best: null };
        } else {
          const { move, cp, mate } = await search(positionToFEN(position), 250);
          if (cancelled) return;
          const { from, to, promotion } = parseUCI(move);
          entry = {
            cp: mate === undefined ? clamp((cp ?? 0) * sign) : mate * sign > 0 ? LIMIT : -LIMIT,
            mate: mate === undefined ? undefined : mate * sign,
            best: { uci: move, from, to, san: getNotation(position, from, to, promotion) },
          };
        }
        setEvaluations((list) => [...list, entry]);
      }
    };
    run().catch((err) => { if (!cancelled) setError(err.message); });
    return () => { cancelled = true; };
  }, [positions, search]);

  // A move's cost is how much the mover's score fell compared with the best move
  const reviewed = moves.map((move, i) => {
    const before = evaluations[i];
    const after = evaluations[i + 1];
    if (!before || !after) return null;
    const sign = i % 2 === 0 ? 1 : -1;
    const loss = move.uci === before.best?.uci ? 0 : Math.max(0, (before.cp - after.cp) * sign);
    return { loss, mark: MARKS.find(({ min }) => loss >= min) };
  });

  return { positions, moves, evaluations, reviewed, error, done: evaluations.length === positions.length };
};
