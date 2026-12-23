import { useEffect, useRef, useState } from "react";
import PieceIcon from "./PieceIcon";

const PROMOTIONS = ["queen", "knight", "rook", "bishop"];
const EMBERS = Array.from({ length: 12 }, (_, i) => ({ "--angle": `${i * 30 + (i % 3) * 7}deg`, "--reach": `${900 + (i % 4) * 330}%` }));
const same = (a, b) => Boolean(a && b) && a.row === b.row && a.col === b.col;
const nameOf = ({ row, col }) => String.fromCharCode(97 + col) + (8 - row);

/*
  Draws a board and reports moves. It holds no game rules:
  - board: 8x8 squares, always stored from white's side
  - side: which colour sits at the bottom
  - movable: the colour the player may move, or null for a read-only board
  - getLegalMoves(square) and isPromotion(from, to) come from the game
  - onMove(from, to, promotion) is called once a legal move is complete
*/
const ChessBoard = ({
  board, side = "white", movable = null, lastMove, checkColor, arrow,
  getLegalMoves, isPromotion, onMove, label = "Chess board",
}) => {
  const ref = useRef(null);
  const [selected, setSelected] = useState(null);
  const [drag, setDrag] = useState(null); // { from, x, y, moved } in board widths
  const [promoting, setPromoting] = useState(null);
  const [droppedId, setDroppedId] = useState(null);
  const [focused, setFocused] = useState({ row: 7, col: 4 });

  // A new position cancels whatever was in progress on the old one
  const [shownBoard, setShownBoard] = useState(board);
  if (shownBoard !== board) {
    setShownBoard(board);
    setSelected(null);
    setDrag(null);
    setPromoting(null);
  }

  useEffect(() => {
    if (!droppedId) return;
    const timer = setTimeout(() => setDroppedId(null), 60);
    return () => clearTimeout(timer);
  }, [droppedId]);

  const flip = (n) => (side === "black" ? 7 - n : n);
  const targets = selected && movable ? getLegalMoves(selected) : [];
  const isTarget = (square) => targets.some((move) => same(move, square));
  const isMine = (square) => Boolean(movable) && board[square.row][square.col].piece?.color === movable;

  const pointAt = (event) => {
    const box = ref.current.getBoundingClientRect();
    return { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height };
  };
  const squareAt = ({ x, y }) =>
    x < 0 || y < 0 || x >= 1 || y >= 1 ? null : { row: flip(Math.floor(y * 8)), col: flip(Math.floor(x * 8)) };

  const tryMove = (from, to) => {
    if (isPromotion(from, to)) setPromoting({ from, to });
    else onMove(from, to);
  };

  const activate = (square) => {
    if (promoting) return setPromoting(null);
    if (selected && isTarget(square)) return tryMove(selected, square);
    setSelected(isMine(square) && !same(square, selected) ? square : null);
  };

  const pickUp = (event, square) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setPromoting(null);
    setDrag({ from: square, ...pointAt(event), start: pointAt(event), moved: false, wasSelected: same(square, selected) });
    setSelected(square);
  };
  const carry = (event) => {
    if (!drag) return;
    const point = pointAt(event);
    const moved = drag.moved || Math.hypot(point.x - drag.start.x, point.y - drag.start.y) > 0.012;
    setDrag({ ...drag, ...point, moved });
  };
  const putDown = (event) => {
    if (!drag) return;
    const square = squareAt(pointAt(event));
    setDrag(null);
    if (drag.moved && square && isTarget(square)) {
      setDroppedId(board[drag.from.row][drag.from.col].piece.id);
      tryMove(drag.from, square);
    } else if (!drag.moved && drag.wasSelected) {
      setSelected(null);
    }
  };

  const onKeyDown = (event) => {
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
    if (event.key === "Escape") {
      setSelected(null);
      setPromoting(null);
    }
    if (!step) return;
    event.preventDefault();
    const sign = side === "black" ? -1 : 1;
    const next = { row: focused.row + step[0] * sign, col: focused.col + step[1] * sign };
    if (next.row < 0 || next.row > 7 || next.col < 0 || next.col > 7) return;
    setFocused(next);
    ref.current.querySelector(`[data-square="${nameOf(next)}"]`).focus();
  };

  const over = drag?.moved ? squareAt(drag) : null;
  const order = [0, 1, 2, 3, 4, 5, 6, 7];
  // A fixed drawing order keeps each piece's element in place, so it glides
  const pieces = board.flat().filter((sq) => sq.piece)
    .map((sq) => ({ ...sq.piece, row: sq.row, col: sq.col, key: sq.piece.id ?? nameOf(sq) }))
    .sort((a, b) => (a.key < b.key ? -1 : 1));

  const arrowPoint = ({ row, col }) => [flip(col) * 12.5 + 6.25, flip(row) * 12.5 + 6.25];

  return (
    <div ref={ref} className="board" role="group" aria-label={label} onKeyDown={movable ? onKeyDown : undefined}>
      <div className="board-squares">
        {order.map((r) => order.map((c) => {
          const square = { row: flip(r), col: flip(c) };
          const { piece, isLight } = board[square.row][square.col];
          const target = isTarget(square);
          const classes = [
            "square", isLight ? "light" : "dark",
            lastMove && (same(lastMove.from, square) || same(lastMove.to, square)) && "last",
            same(selected, square) && "selected",
            target && "target", target && piece && "capture",
            target && same(over, square) && "over",
            checkColor && piece?.type === "king" && piece.color === checkColor && "check",
          ].filter(Boolean).join(" ");
          return (
            <button
              key={`${r}${c}`}
              type="button"
              className={classes}
              data-square={nameOf(square)}
              tabIndex={movable && same(focused, square) ? 0 : -1}
              disabled={!onMove}
              aria-label={`${nameOf(square)}${piece ? `, ${piece.color} ${piece.type}` : ""}${target ? ", legal move" : ""}`}
              onFocus={() => setFocused(square)}
              onClick={() => activate(square)}
            >
              {c === 0 && <span className="coord rank">{8 - square.row}</span>}
              {r === 7 && <span className="coord file">{nameOf(square)[0]}</span>}
            </button>
          );
        }))}
      </div>

      {pieces.map((piece) => {
        const mine = piece.color === movable;
        const held = drag?.moved && same(drag.from, piece);
        const waiting = promoting && same(promoting.from, piece);
        const at = waiting ? promoting.to : piece;
        const x = held ? drag.x * 8 - 0.5 : flip(at.col);
        const y = held ? drag.y * 8 - 0.5 : flip(at.row);
        return (
          <div
            key={piece.key}
            className={`piece${mine ? " mine" : ""}${held ? " held" : ""}${droppedId === piece.key ? " still" : ""}`}
            style={{ transform: `translate(${x * 100}%, ${y * 100}%)` }}
            onPointerDown={mine ? (event) => pickUp(event, { row: piece.row, col: piece.col }) : undefined}
            onPointerMove={mine ? carry : undefined}
            onPointerUp={mine ? putDown : undefined}
            onPointerCancel={mine ? () => setDrag(null) : undefined}
          >
            <PieceIcon type={piece.type} color={piece.color} />
          </div>
        );
      })}

      {lastMove?.captured && (
        <div key={`${nameOf(lastMove.from)}${nameOf(lastMove.to)}${lastMove.ply}`} className="burst" style={{ left: `${flip(lastMove.to.col) * 12.5}%`, top: `${flip(lastMove.to.row) * 12.5}%` }} aria-hidden="true">
          {EMBERS.map((ember, i) => <i key={i} style={ember} />)}
        </div>
      )}

      {arrow && (() => {
        const [x1, y1] = arrowPoint(arrow.from);
        const [x2, y2] = arrowPoint(arrow.to);
        const length = Math.hypot(x2 - x1, y2 - y1);
        const ux = (x2 - x1) / length;
        const uy = (y2 - y1) / length;
        const bx = x2 - ux * 4.5;
        const by = y2 - uy * 4.5;
        return (
          <svg viewBox="0 0 100 100" className="absolute inset-0 pointer-events-none" style={{ animation: "fade .25s" }} aria-hidden="true">
            <g opacity="0.8" fill="#d42a3c" stroke="#d42a3c">
              <line x1={x1} y1={y1} x2={bx} y2={by} strokeWidth="1.8" strokeLinecap="round" />
              <polygon stroke="none" points={`${x2},${y2} ${bx - uy * 2.6},${by + ux * 2.6} ${bx + uy * 2.6},${by - ux * 2.6}`} />
            </g>
          </svg>
        );
      })()}

      {promoting && (
        <div
          className="promotion"
          role="group"
          aria-label="Choose a piece"
          style={{ left: `${flip(promoting.to.col) * 12.5}%`, [flip(promoting.to.row) === 0 ? "top" : "bottom"]: 0 }}
        >
          {PROMOTIONS.map((type, index) => (
            <button key={type} type="button" autoFocus={index === 0} aria-label={type}
              onClick={() => onMove(promoting.from, promoting.to, type)}>
              <PieceIcon type={type} color={movable} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChessBoard;
