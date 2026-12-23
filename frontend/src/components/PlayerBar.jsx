import PieceIcon from "./PieceIcon";

const VALUES = { queen: 9, rook: 5, bishop: 3, knight: 3, pawn: 1 };
const START = { queen: 1, rook: 2, bishop: 2, knight: 2, pawn: 8 };

const countPieces = (board, color) => {
  const counts = {};
  board.flat().forEach(({ piece }) => {
    if (piece?.color === color) counts[piece.type] = (counts[piece.type] || 0) + 1;
  });
  return counts;
};
const total = (counts) => Object.keys(VALUES).reduce((sum, type) => sum + VALUES[type] * (counts[type] || 0), 0);

const formatClock = (ms) => {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};

// A player's name, the pieces they have taken and their clock
const PlayerBar = ({ name, note, color, board, time, active }) => {
  const enemy = color === "white" ? "black" : "white";
  const theirs = countPieces(board, enemy);
  const lead = total(countPieces(board, color)) - total(theirs);
  const taken = Object.keys(START).flatMap((type) => Array(Math.max(0, START[type] - (theirs[type] || 0))).fill(type));

  return (
    <div className="flex items-center justify-between gap-3 min-h-14 [text-shadow:0_1px_6px_#000]">
      <div className="min-w-0">
        <p className="font-medium truncate">{name}{note && <span className="ml-2 font-normal text-soft">{note}</span>}</p>
        <div className="flex items-center h-5" aria-label={taken.length ? `Taken: ${taken.join(", ")}` : undefined}>
          {taken.map((type, i) => (
            <PieceIcon key={i} flat type={type} color={enemy} className={`size-[18px] ${taken[i - 1] === type ? "-ml-2" : ""}`} />
          ))}
          {lead > 0 && <span className="ml-1.5 text-sm text-soft">+{lead}</span>}
        </div>
      </div>
      {time !== undefined && (
        <span
          role="timer"
          className={`px-3.5 py-1.5 rounded-lg text-xl font-medium tabular-nums transition-colors duration-300 ${active ? (time < 20000 ? "bg-blood text-white shadow-[0_0_24px_#c01f30]" : "bg-moon text-night shadow-[0_0_24px_#9fd0ea59]") : "bg-panel text-soft"}`}
        >
          {formatClock(time)}
        </span>
      )}
    </div>
  );
};

export default PlayerBar;
