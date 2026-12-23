import  FindKing from "./creepyfunctions/FindKing";
import GetAttackedSquares from "./creepyfunctions/GetAttackedSquare";
// move validation 
export function validateMove(board, start, end, currentPlayer, castlingRights, enPassantTarget) {
    if (start.piece?.color !== currentPlayer) return false;
    // Reuse the logic from ShowLegalMoves
    const legalMoves = ShowLegalMoves(
        board,
        start.piece,
        { row: start.row, col: start.col },
        castlingRights,
        enPassantTarget
    );
    
    return legalMoves.some(move => 
        move.row === end.row && move.col === end.col
    );
}

//show legal moves

export function ShowLegalMoves(
    board, 
    selectedPiece, 
    piece_square, 
    castlingRights, 
    enPassantTarget = null
) {
    const legal_moves = [];
    const {type: piece_name, color: piece_color} = selectedPiece;
    const {row: x, col: y} = piece_square;
    const dir = piece_color === "white" ? -1 : 1;
    const enemyColor = piece_color === "white" ? "black" : "white";

    // Helper functions
    const isOnBoard = (row, col) => row >= 0 && row < 8 && col >= 0 && col < 8;
    const isEmpty = (row, col) => isOnBoard(row, col) && !board[row][col].piece;
    const isEnemy = (row, col) => isOnBoard(row, col) && board[row][col].piece?.color === enemyColor;
    const isAlly = (row, col) => isOnBoard(row, col) && board[row][col].piece?.color === piece_color;

    // Generate moves for each piece type
    switch(piece_name) {
        case "pawn": {
            // Single move forward
            if (isEmpty(x + dir, y)) {
                addMoveIfLegal(x + dir, y);
                
                // Double move from starting position
                const startRow = piece_color === "white" ? 6 : 1;
                if (x === startRow && isEmpty(x + 2*dir, y) && isEmpty(x + dir, y)) {
                    addMoveIfLegal(x + 2*dir, y);
                }
            }
            
            // Capture moves
            const captureDirections = [[dir, -1], [dir, 1]];
            for (const [dx, dy] of captureDirections) {
                const newX = x + dx;
                const newY = y + dy;
                
                // Normal capture
                if (isEnemy(newX, newY)) {
                    addMoveIfLegal(newX, newY);
                }
                
                // En passant
                if (enPassantTarget && newX === enPassantTarget.row && newY === enPassantTarget.col) {
                    if ((piece_color === "white" && x === 3) || (piece_color === "black" && x === 4)) {
                        addMoveIfLegal(newX, newY, {isEnPassant: true});
                    }
                }
            }
            break;
        }

        case "knight": {
            const knightMoves = [
                [2, 1], [2, -1], [-2, 1], [-2, -1],
                [1, 2], [1, -2], [-1, 2], [-1, -2]
            ];
            for (const [dx, dy] of knightMoves) {
                const newX = x + dx;
                const newY = y + dy;
                if (isOnBoard(newX, newY)) {
                    if (!isAlly(newX, newY)) {
                        addMoveIfLegal(newX, newY);
                    }
                }
            }
            break;
        }

        case "bishop": {
            const bishopDirections = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
            slideMoves(bishopDirections);
            break;
        }

        case "rook": {
            const rookDirections = [[1, 0], [-1, 0], [0, 1], [0, -1]];
            slideMoves(rookDirections);
            break;
        }

        case "queen": {
            const queenDirections = [
                [1, 0], [-1, 0], [0, 1], [0, -1],
                [1, 1], [1, -1], [-1, 1], [-1, -1]
            ];
            slideMoves(queenDirections);
            break;
        }

        case "king": {
            const kingMoves = [
                [1, 0], [-1, 0], [0, 1], [0, -1],
                [1, 1], [1, -1], [-1, 1], [-1, -1]
            ];
            for (const [dx, dy] of kingMoves) {
                if (isOnBoard(x + dx, y + dy) && !isAlly(x + dx, y + dy)) {
                    addMoveIfLegal(x + dx, y + dy);
                }
            }

            // Castling: the squares between king and rook must be empty, and the
            // king may not start on, cross or land on an attacked square
            const castleSides = {
                K: { rookCol: 7, empty: [5, 6], kingPath: [4, 5, 6], target: 6 },
                Q: { rookCol: 0, empty: [1, 2, 3], kingPath: [4, 3, 2], target: 2 }
            };
            const homeRow = piece_color === "white" ? 7 : 0;
            if (x !== homeRow || y !== 4) break;
            const sides = Object.keys(castleSides).filter(side => castlingRights[piece_color][side]);
            if (sides.length === 0) break;

            const enemyAttacks = GetAttackedSquares(board, enemyColor);
            const isAttacked = (col) => enemyAttacks.some(s => s.row === x && s.col === col);
            for (const side of sides) {
                const { rookCol, empty, kingPath, target } = castleSides[side];
                const rook = board[x][rookCol].piece;
                if (rook?.type === "rook" && rook.color === piece_color &&
                    empty.every(col => isEmpty(x, col)) && !kingPath.some(isAttacked)) {
                    legal_moves.push({ row: x, col: target, isCastle: true });
                }
            }
            break;
        }
    }

    return legal_moves;

    // Helper function for sliding pieces
    function slideMoves(directions) {
        for (const [dx, dy] of directions) {
            let newX = x + dx;
            let newY = y + dy;
            while (isOnBoard(newX, newY)) {
                if (isEmpty(newX, newY)) {
                    addMoveIfLegal(newX, newY);
                } else {
                    if (isEnemy(newX, newY)) {
                        addMoveIfLegal(newX, newY);
                    }
                    break;
                }
                newX += dx;
                newY += dy;
            }
        }
    }

    // Play the move on a copy and keep it only if our own king is not attacked afterwards
    function addMoveIfLegal(row, col, specialMove = null) {
        const tempBoard = board.map(r => r.map(sq => ({ piece: sq.piece })));
        tempBoard[row][col].piece = tempBoard[x][y].piece;
        tempBoard[x][y].piece = null;
        if (specialMove?.isEnPassant) tempBoard[x][col].piece = null;

        const kingPos = FindKing(tempBoard, piece_color);
        const inCheck = kingPos && GetAttackedSquares(tempBoard, enemyColor)
            .some(s => s.row === kingPos.row && s.col === kingPos.col);
        if (!inCheck) legal_moves.push({ row, col, ...specialMove });
    }
}


export function checkGameState(board, color, castlingRights, enPassantTarget) {
    const enemyColor = color === 'white' ? 'black' : 'white';
    const kingPos = FindKing(board, color);
    if (!kingPos) return 'checkmate'; // Shouldn't happen
    
    const attackedSquares = GetAttackedSquares(board, enemyColor);
    const isInCheck = attackedSquares.some(s => 
        s.row === kingPos.row && s.col === kingPos.col
    );
    
    // Check if any legal moves exist
    let hasLegalMoves = false;
    outerLoop:
    for (let x = 0; x < 8; x++) {
        for (let y = 0; y < 8; y++) {
            const piece = board[x][y].piece;
            if (piece && piece.color === color) {
                const moves = ShowLegalMoves(
                    board, 
                    piece, 
                    {row: x, col: y}, 
                    castlingRights, 
                    enPassantTarget
                );
                if (moves.length > 0) {
                    hasLegalMoves = true;
                    break outerLoop;
                }
            }
        }
    }
    
    if (isInCheck) {
        return hasLegalMoves ? 'check' : 'checkmate';
    } else {
        return hasLegalMoves ? 'normal' : 'stalemate';
    }
}