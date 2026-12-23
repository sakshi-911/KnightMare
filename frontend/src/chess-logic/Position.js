// A position is everything needed to continue a game:
// { board, turn, castlingRights, enPassantTarget, halfmoveClock, fullmoveNumber }
import { initialBoard } from "./BoardUtils";
import { makeMove, boardToFEN } from "./MoveExecution";
import { ShowLegalMoves, checkGameState } from "./MoveValidation";
import { checkThreefoldRepetition } from "./creepyfunctions/ThreeFoldRepetition";

const PROMOTION_PIECES = { q: 'queen', r: 'rook', b: 'bishop', n: 'knight' };
const LETTERS = { king: 'K', queen: 'Q', rook: 'R', bishop: 'B', knight: 'N' };

export const opposite = (color) => (color === 'white' ? 'black' : 'white');

export const initialPosition = () => ({
  board: initialBoard(),
  turn: 'white',
  castlingRights: { white: { K: true, Q: true }, black: { K: true, Q: true } },
  enPassantTarget: null,
  halfmoveClock: 0,
  fullmoveNumber: 1,
});

export const legalMovesFrom = (position, { row, col }) => {
  const piece = position.board[row][col].piece;
  if (!piece || piece.color !== position.turn) return [];
  return ShowLegalMoves(position.board, piece, { row, col }, position.castlingRights, position.enPassantTarget);
};

export const isPromotion = (position, from, to) =>
  position.board[from.row][from.col].piece?.type === 'pawn' && (to.row === 0 || to.row === 7);

export const applyMove = (position, from, to, promotion = 'queen') => {
  const piece = position.board[from.row][from.col].piece;
  const { board, captured, castlingRights, enPassantTarget } =
    makeMove(position.board, from, to, position.castlingRights, promotion);
  return {
    captured,
    position: {
      board,
      castlingRights,
      enPassantTarget,
      turn: opposite(position.turn),
      halfmoveClock: captured || piece.type === 'pawn' ? 0 : position.halfmoveClock + 1,
      fullmoveNumber: position.fullmoveNumber + (position.turn === 'black' ? 1 : 0),
    },
  };
};

export const positionToFEN = (p) =>
  boardToFEN(p.board, p.turn, p.castlingRights, p.enPassantTarget, p.halfmoveClock, p.fullmoveNumber);

// Two positions repeat when the board, side to move, castling rights and
// available en passant captures all match.
export const repetitionKey = (position) => {
  const canTakeEnPassant = position.enPassantTarget && position.board.some((row, r) =>
    row.some((sq, c) => sq.piece?.type === 'pawn' &&
      legalMovesFrom(position, { row: r, col: c }).some(move => move.isEnPassant)));
  return positionToFEN({ ...position, enPassantTarget: canTakeEnPassant ? position.enPassantTarget : null })
    .split(' ').slice(0, 4).join(' ');
};

const hasInsufficientMaterial = (board) => {
  const extras = board.flat().filter(sq => sq.piece && sq.piece.type !== 'king');
  if (extras.length === 0) return true;
  if (extras.length === 1) return ['bishop', 'knight'].includes(extras[0].piece.type);
  // Any number of bishops that all stand on one square colour
  return extras.every(sq => sq.piece.type === 'bishop' && sq.isLight === extras[0].isLight);
};

export const hasBareKing = (board, color) =>
  board.flat().every(sq => sq.piece?.color !== color || sq.piece.type === 'king');

// Returns null while the game goes on, otherwise { winner, reason }.
export const getOutcome = (position, positionKeys) => {
  const { board, turn, castlingRights, enPassantTarget, halfmoveClock } = position;
  const state = checkGameState(board, turn, castlingRights, enPassantTarget);
  if (state === 'checkmate') return { winner: opposite(turn), reason: 'checkmate' };
  if (state === 'stalemate') return { winner: null, reason: 'stalemate' };
  if (hasInsufficientMaterial(board)) return { winner: null, reason: 'insufficient' };
  if (checkThreefoldRepetition(positionKeys)) return { winner: null, reason: 'threefold' };
  if (halfmoveClock >= 100) return { winner: null, reason: 'fiftymove' };
  return null;
};

export const isInCheck = (position, color) =>
  checkGameState(position.board, color, position.castlingRights, position.enPassantTarget).startsWith('check');

const squareName = ({ row, col }) => String.fromCharCode(97 + col) + (8 - row);

export const toUCI = (from, to, promotion) =>
  squareName(from) + squareName(to) +
  (promotion ? Object.keys(PROMOTION_PIECES).find(key => PROMOTION_PIECES[key] === promotion) : '');

export const parseUCI = (uci) => {
  const square = (text) => ({ col: text.charCodeAt(0) - 97, row: 8 - Number(text[1]) });
  return {
    from: square(uci.slice(0, 2)),
    to: square(uci.slice(2, 4)),
    promotion: PROMOTION_PIECES[uci[4]],
  };
};

// Standard notation such as Nbd2, exd5, O-O or e8=Q#
export const getNotation = (position, from, to, promotion) => {
  const piece = position.board[from.row][from.col].piece;
  const { position: next, captured } = applyMove(position, from, to, promotion);
  const state = checkGameState(next.board, next.turn, next.castlingRights, next.enPassantTarget);
  const suffix = state === 'checkmate' ? '#' : state === 'check' ? '+' : '';

  if (piece.type === 'king' && Math.abs(from.col - to.col) === 2) {
    return (to.col > from.col ? 'O-O' : 'O-O-O') + suffix;
  }
  const target = (captured ? 'x' : '') + squareName(to);
  if (piece.type === 'pawn') {
    return (captured ? squareName(from)[0] : '') + target +
      (isPromotion(position, from, to) ? `=${LETTERS[promotion || 'queen']}` : '') + suffix;
  }

  const rivals = position.board.flat().filter(sq =>
    sq.piece?.type === piece.type && sq.piece.color === piece.color &&
    !(sq.row === from.row && sq.col === from.col) &&
    legalMovesFrom(position, sq).some(move => move.row === to.row && move.col === to.col));
  let origin = '';
  if (rivals.length) {
    if (rivals.every(sq => sq.col !== from.col)) origin = squareName(from)[0];
    else if (rivals.every(sq => sq.row !== from.row)) origin = squareName(from)[1];
    else origin = squareName(from);
  }
  return LETTERS[piece.type] + origin + target + suffix;
};
