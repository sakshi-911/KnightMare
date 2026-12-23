import { useCallback, useContext, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Area, AreaChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChessBoard from "../components/ChessBoard";
import GameRows from "../components/GameRows";
import MoveList from "../components/MoveList";
import ReplayControls from "../components/ReplayControls";
import { commoncontext } from "../contexts/commoncontext";
import { isInCheck } from "../chess-logic/Position";
import { useGameReview } from "../hooks/useGameReview";
import { useGames } from "../hooks/useGames";
import { useStockfish } from "../stockfish/UseStockfish";
import { RESULTS } from "../utils/games";

const formatScore = ({ cp, mate, over }) => {
  if (over) return cp === 0 ? "½" : "#";
  if (mate !== undefined) return `M${Math.abs(mate)}`;
  return `${cp > 0 ? "+" : ""}${(cp / 100).toFixed(1)}`;
};

const Review = ({ game }) => {
  const { search } = useStockfish(20);
  const { positions, moves, evaluations, reviewed, error, done } = useGameReview(game, search);
  const [ply, setPly] = useState(0);
  const select = useCallback((next) => setPly(next), []);

  const position = positions[ply];
  const evaluation = evaluations[ply];
  const mine = reviewed.filter((_, i) => (i % 2 === 0) === (game.playerColor === "white")).filter(Boolean);
  const count = (id) => mine.filter(({ mark }) => mark?.id === id).length;
  const averageLoss = mine.length ? mine.reduce((sum, { loss }) => sum + loss, 0) / mine.length / 100 : 0;
  const { label, detail } = RESULTS[game.result];
  const previousBest = ply > 0 && reviewed[ply - 1]?.mark && evaluations[ply - 1]?.best;
  const whiteShare = evaluation ? 50 + evaluation.cp / 20 : 50;

  return (
    <div className="page max-w-[78rem] !py-6 grid gap-6 lg:gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="w-full mx-auto md:max-w-[max(18rem,calc(100dvh-9rem))] self-center">
        <div className="grid grid-cols-[0.75rem_1fr] gap-3">
          <div
            className="relative rounded-full overflow-hidden bg-[#0b131b] shadow-[0_0_0_1px_#a8cde040]"
            role="img"
            aria-label={evaluation ? `Evaluation ${formatScore(evaluation)}` : "Evaluating"}
          >
            <div
              className={`absolute inset-x-0 ${game.playerColor === "white" ? "bottom-0" : "top-0"} bg-[#cdd9ea] transition-[height] duration-500 ease-smooth`}
              style={{ height: `${whiteShare}%` }}
            />
          </div>
          <ChessBoard
            board={position.board}
            side={game.playerColor}
            lastMove={moves[ply - 1]}
            checkColor={isInCheck(position, position.turn) ? position.turn : null}
            arrow={evaluation?.best}
          />
        </div>
      </div>

      <div className="panel p-5 flex flex-col gap-5 lg:h-[calc(100dvh-9rem)] lg:min-h-[34rem]">
        <div>
          <Link to="/analysis" className="link text-sm">All games</Link>
          <h1 className="!text-4xl mt-2">{label} {detail}</h1>
          <p className="text-soft mt-1">Played {game.playerColor} against {game.aiOpponent.difficulty} level</p>
        </div>

        {error ? <p className="text-bad">{error} Reload the page to try again.</p> : (
          <dl className="grid grid-cols-3 gap-4" aria-busy={!done}>
            {[["Blunders", count("blunder")], ["Mistakes", count("mistake")], ["Avg. loss", averageLoss.toFixed(2)]].map(([name, value]) => (
              <div key={name}>
                <dt className="text-sm text-soft">{name}</dt>
                <dd className={`text-2xl font-medium tabular-nums transition-opacity duration-500 ${done ? "" : "opacity-40"}`}>{value}</dd>
              </div>
            ))}
          </dl>
        )}

        <div>
          <div className="h-24 rounded-lg bg-black/30 overflow-hidden" aria-hidden="true">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={positions.map((_, i) => ({ ply: i, cp: evaluations[i]?.cp ?? null }))}
                margin={{ top: 6, right: 0, bottom: 6, left: 0 }}
                onClick={(state) => state?.activeTooltipIndex != null && setPly(Number(state.activeTooltipIndex))}
                style={{ cursor: "pointer" }}
              >
                <XAxis hide dataKey="ply" type="number" domain={[0, "dataMax"]} />
                <YAxis hide domain={[-1000, 1000]} />
                <Tooltip cursor={{ stroke: "#b0bec8" }} content={() => null} />
                <ReferenceLine y={0} stroke="#384956" />
                <Area type="monotone" dataKey="cp" baseValue={-1000} stroke="#d5e4ec" strokeWidth={1.5} fill="#d5e4ec" fillOpacity={0.16} isAnimationActive={false} />
                <ReferenceLine x={ply} stroke="#ff5a5f" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="text-sm text-soft mt-2 min-h-5" aria-live="polite">
            {!done && !error ? `Reviewing move ${Math.min(evaluations.length, moves.length)} of ${moves.length}` : done && "White's advantage. Select a point to jump there."}
          </p>
        </div>

        <p className="min-h-12">
          {evaluation && (
            <>
              <span className="font-medium tabular-nums">{formatScore(evaluation)}</span>
              {previousBest && <span className="text-soft">{" "}{moves[ply - 1].san} was a {reviewed[ply - 1].mark.id}. {previousBest.san} was better.</span>}
              {!previousBest && evaluation.best && <span className="text-soft">{" "}Best move here: {evaluation.best.san}</span>}
            </>
          )}
        </p>

        <div className="flex-1 min-h-0">
          <MoveList moves={moves} ply={ply} onSelect={select} marks={reviewed.map((item) => item?.mark)} />
        </div>
        <ReplayControls ply={ply} last={moves.length} onChange={select} />
      </div>
    </div>
  );
};

const Analysis = () => {
  const { state, key } = useLocation();
  const { token } = useContext(commoncontext);
  const { games, error, reload } = useGames();

  if (state?.game?.moves?.length) return <Review key={key} game={state.game} />;
  return (
    <div className="page max-w-2xl stagger">
      <h1 className="title-red">Analysis</h1>
      <p className="mt-3 text-soft max-w-prose">Pick a game. Stockfish checks every move, marks your mistakes and shows what was better.</p>
      <div className="mt-8">
        {error ? (
          <p className="text-bad">{error} <button type="button" className="link" onClick={reload}>Try again</button></p>
        ) : games === null ? (
          <p className="text-soft">Loading your games</p>
        ) : games.length ? (
          <div className="panel px-6 py-2"><GameRows games={games} /></div>
        ) : (
          <div className="panel p-6">
            <p>{token ? "You have no finished games yet." : "Log in to see your saved games, or play one now and analyse it straight away."}</p>
            <div className="flex flex-wrap gap-2 mt-5">
              <Link to="/playWithAI" className="btn btn-primary">Play a game</Link>
              {!token && <Link to="/login" state={{ from: "/analysis" }} className="btn">Log in</Link>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analysis;
