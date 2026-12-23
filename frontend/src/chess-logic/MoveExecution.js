import { initialBoard, pieceSymbol } from "./BoardUtils";

const PIECE_TYPES = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };

// Plays a move that is already known to be legal. Nothing passed in is changed.
export function makeMove(board, from, to, castlingRights, promotion = 'queen') {
  const newBoard = board.map(row => row.map(sq => ({ ...sq, isSelected: false })));
  const piece = newBoard[from.row][from.col].piece;
  let captured = newBoard[to.row][to.col].piece;

  // Castling: the rook jumps over the king
  if (piece.type === 'king' && Math.abs(from.col - to.col) === 2) {
    const isKingside = to.col > from.col;
    const rookFrom = newBoard[from.row][isKingside ? 7 : 0];
    newBoard[from.row][isKingside ? 5 : 3].piece = rookFrom.piece;
    rookFrom.piece = null;
  }

  // En passant: the captured pawn is beside the start square, not on the target
  if (piece.type === 'pawn' && from.col !== to.col && !captured) {
    captured = newBoard[from.row][to.col].piece;
    newBoard[from.row][to.col].piece = null;
  }

  const promotes = piece.type === 'pawn' && (to.row === 0 || to.row === 7);
  newBoard[to.row][to.col].piece = promotes ? { ...piece, type: promotion } : piece;
  newBoard[from.row][from.col].piece = null;

  const isDoubleStep = piece.type === 'pawn' && Math.abs(from.row - to.row) === 2;
  return {
    board: newBoard,
    captured,
    castlingRights: updateCastlingRights(castlingRights, piece, from, to),
    enPassantTarget: isDoubleStep ? { row: (from.row + to.row) / 2, col: from.col } : null,
  };
}

export function updateCastlingRights(castlingRights, piece, from, to) {
  const rights = { white: { ...castlingRights.white }, black: { ...castlingRights.black } };
  if (piece.type === 'king') rights[piece.color] = { K: false, Q: false };

  // A right is lost when a rook leaves its corner or is captured there
  for (const { row, col } of [from, to]) {
    const color = row === 7 ? 'white' : row === 0 ? 'black' : null;
    if (color && col === 0) rights[color].Q = false;
    if (color && col === 7) rights[color].K = false;
  }
  return rights;
}

const squareName = ({ row, col }) => String.fromCharCode(97 + col) + (8 - row);

export function boardToFEN(board, currentPlayer, castlingRights, enPassantTarget, halfmoveClock = 0, fullmoveNumber = 1) {
  const rows = board.map(row => {
    let text = '';
    let empty = 0;
    for (const { piece } of row) {
      if (!piece) {
        empty++;
        continue;
      }
      if (empty) text += empty;
      empty = 0;
      text += pieceSymbol(piece.type, piece.color);
    }
    return empty ? text + empty : text;
  });
  const { white, black } = castlingRights;
  const castling =
    (white.K ? 'K' : '') + (white.Q ? 'Q' : '') + (black.K ? 'k' : '') + (black.Q ? 'q' : '');
  return [
    rows.join('/'),
    currentPlayer === 'white' ? 'w' : 'b',
    castling || '-',
    enPassantTarget ? squareName(enPassantTarget) : '-',
    halfmoveClock,
    fullmoveNumber,
  ].join(' ');
}

export function fenToBoard(fen) {
  const board = initialBoard().map(row => row.map(square => ({ ...square, piece: null })));
  fen.split(' ')[0].split('/').forEach((text, row) => {
    let col = 0;
    for (const char of text) {
      if (/\d/.test(char)) {
        col += Number(char);
        continue;
      }
      const color = char === char.toUpperCase() ? 'white' : 'black';
      board[row][col].piece = { type: PIECE_TYPES[char.toLowerCase()], color };
      col++;
    }
  });
  return board;
}
