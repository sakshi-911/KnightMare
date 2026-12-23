import { Link } from "react-router-dom";
import { RESULTS, formatDate } from "../utils/games";

// Finished games, each linking to its analysis
const GameRows = ({ games }) => (
  <ul className="divide-y divide-line/60">
    {games.map((game) => {
      const { label, detail, tone } = RESULTS[game.result];
      return (
        <li key={game._id}>
          <Link to="/analysis" state={{ game }} className="grid grid-cols-[1fr_auto] items-center gap-4 py-3.5 -mx-3 px-3 rounded-lg hover:bg-raised/50 transition-colors duration-200">
            <span>
              <span className={`font-medium ${tone}`}>{label}</span> {detail}
              <span className="block text-sm text-soft">
                Played {game.playerColor} against {game.aiOpponent.difficulty} level, {Math.ceil(game.moves.length / 2)} moves
              </span>
            </span>
            <span className="text-sm text-soft">{formatDate(game.endTime)}</span>
          </Link>
        </li>
      );
    })}
  </ul>
);

export default GameRows;
