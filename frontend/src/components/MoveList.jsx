import { useEffect, useRef } from "react";

// Two columns of moves. ply is the number of half-moves played on the shown board.
const MoveList = ({ moves, ply, onSelect, marks = [] }) => {
  const list = useRef(null);
  useEffect(() => {
    const box = list.current;
    const active = box?.querySelector("[aria-current]");
    if (!active) return;
    // Scroll the list only, never the page
    const top = active.offsetTop - box.offsetTop;
    if (top < box.scrollTop) box.scrollTop = top - 8;
    else if (top + active.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top + active.offsetHeight - box.clientHeight + 8;
  }, [ply, moves.length]);

  const cell = (index) => moves[index] && (
    <button
      type="button"
      onClick={() => onSelect(index + 1)}
      aria-current={ply === index + 1 ? "true" : undefined}
      className={`flex items-center gap-2 text-left min-h-9 px-2.5 rounded-md transition-colors duration-150 ${ply === index + 1 ? "bg-raised text-ink" : "text-ink/85 hover:bg-raised/60"}`}
    >
      {moves[index].san}
      {marks[index] && <span className={`text-xs ${marks[index].tone}`}>{marks[index].label}</span>}
    </button>
  );

  if (!moves.length) return <p className="text-soft">Moves appear here as you play.</p>;
  return (
    <ol ref={list} className="overflow-y-auto max-h-56 lg:max-h-none lg:h-full pr-1">
      {Array.from({ length: Math.ceil(moves.length / 2) }, (_, i) => (
        <li key={i} className="grid grid-cols-[2.25rem_1fr_1fr] items-center">
          <span className="text-soft text-sm tabular-nums">{i + 1}.</span>
          {cell(i * 2)}
          {cell(i * 2 + 1)}
        </li>
      ))}
    </ol>
  );
};

export default MoveList;
