const REASONS = {
  checkmate: "by checkmate",
  resign: "by resignation",
  timeout: "on time",
  stalemate: "by stalemate",
  threefold: "by repetition",
  fiftymove: "by the fifty-move rule",
  insufficient: "by insufficient material",
};

export const describeOutcome = ({ winner, reason }, side) => ({
  title: !winner ? "Draw" : winner === side ? "You won" : "You lost",
  detail: REASONS[reason],
});

// The result names used by the server
export const toResult = ({ winner, reason }, side) => {
  if (!winner) return "draw";
  if (winner === side) return reason === "timeout" ? "ai_timeout" : "player_checkmate";
  return { resign: "player_resign", timeout: "player_timeout", checkmate: "ai_checkmate" }[reason];
};

export const RESULTS = {
  player_checkmate: { label: "Won", detail: "by checkmate", tone: "text-good" },
  ai_timeout: { label: "Won", detail: "on time", tone: "text-good" },
  ai_checkmate: { label: "Lost", detail: "by checkmate", tone: "text-bad" },
  player_resign: { label: "Lost", detail: "by resignation", tone: "text-bad" },
  player_timeout: { label: "Lost", detail: "on time", tone: "text-bad" },
  draw: { label: "Draw", detail: "", tone: "text-soft" },
};

export const formatHours = (seconds = 0) =>
  seconds < 3600 ? `${Math.round(seconds / 60)} min` : `${(seconds / 3600).toFixed(1)} h`;

export const formatDate = (date) =>
  new Date(date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
