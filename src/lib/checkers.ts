// Checkers (Shashka) game engine

export type PieceColor = 'white' | 'black';
export type PieceType = 'man' | 'king';

export interface Piece {
  color: PieceColor;
  type: PieceType;
}

export type Cell = Piece | null;
export type Board = Cell[][];

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
  captures: Position[];
  isPromotion: boolean;
}

export interface GameState {
  board: Board;
  currentTurn: PieceColor;
  selectedPiece: Position | null;
  validMoves: Move[];
  winner: PieceColor | null;
  moveHistory: { from: Position; to: Position }[];
}

export function createInitialBoard(): Board {
  const board: Board = Array(8).fill(null).map(() => Array(8).fill(null));
  
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 8; col++) {
      if ((row + col) % 2 === 1) {
        board[row][col] = { color: 'black', type: 'man' };
      }
    }
  }
  
  for (let row = 5; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      if ((row + col) % 2 === 1) {
        board[row][col] = { color: 'white', type: 'man' };
      }
    }
  }
  
  return board;
}

export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    currentTurn: 'white',
    selectedPiece: null,
    validMoves: [],
    winner: null,
    moveHistory: [],
  };
}

function isValidPos(row: number, col: number): boolean {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

function getCaptureMoves(board: Board, pos: Position, piece: Piece): Move[] {
  const moves: Move[] = [];
  const directions = piece.type === 'king'
    ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
    : piece.color === 'white'
      ? [[-1, -1], [-1, 1]]
      : [[1, -1], [1, 1]];

  // For man pieces, also check backward captures
  const captureDirections = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const dirs = piece.type === 'king' ? directions : captureDirections;

  for (const [dr, dc] of dirs) {
    if (piece.type === 'king') {
      // King can capture at any distance along diagonal
      for (let dist = 1; dist < 7; dist++) {
        const midRow = pos.row + dr * dist;
        const midCol = pos.col + dc * dist;
        if (!isValidPos(midRow, midCol)) break;
        
        const midCell = board[midRow][midCol];
        if (midCell && midCell.color === piece.color) break;
        
        if (midCell && midCell.color !== piece.color) {
          // Found enemy, check landing squares
          for (let land = 1; land < 7 - dist; land++) {
            const landRow = midRow + dr * land;
            const landCol = midCol + dc * land;
            if (!isValidPos(landRow, landCol)) break;
            if (board[landRow][landCol]) break;
            
            const toRow = landRow;
            const toCol = landCol;
        const isPromotion = piece.type !== 'king' && 
              ((piece.color === 'white' && toRow === 0) || (piece.color === 'black' && toRow === 7));
            
            moves.push({
              from: pos,
              to: { row: toRow, col: toCol },
              captures: [{ row: midRow, col: midCol }],
              isPromotion,
            });
          }
          break; // Can't go past enemy piece
        }
      }
    } else {
      const midRow = pos.row + dr;
      const midCol = pos.col + dc;
      const toRow = pos.row + dr * 2;
      const toCol = pos.col + dc * 2;
      
      if (!isValidPos(midRow, midCol) || !isValidPos(toRow, toCol)) continue;
      
      const midCell = board[midRow][midCol];
      if (midCell && midCell.color !== piece.color && !board[toRow][toCol]) {
        const isPromotion = (piece.color === 'white' && toRow === 0) || (piece.color === 'black' && toRow === 7);
        moves.push({
          from: pos,
          to: { row: toRow, col: toCol },
          captures: [{ row: midRow, col: midCol }],
          isPromotion,
        });
      }
    }
  }
  
  return moves;
}

function getMultiCaptureMoves(board: Board, pos: Position, piece: Piece, alreadyCaptured: Position[] = []): Move[] {
  const singleCaptures = getCaptureMoves(board, pos, piece);
  const result: Move[] = [];
  
  for (const capture of singleCaptures) {
    // Skip if already captured this piece
    if (alreadyCaptured.some(c => c.row === capture.captures[0].row && c.col === capture.captures[0].col)) continue;
    
    // Simulate the move
    const newBoard = board.map(r => r.map(c => c ? { ...c } : null));
    newBoard[capture.to.row][capture.to.col] = capture.isPromotion 
      ? { ...piece, type: 'king' } 
      : { ...piece };
    newBoard[pos.row][pos.col] = null;
    newBoard[capture.captures[0].row][capture.captures[0].col] = null;
    
    const newPiece = newBoard[capture.to.row][capture.to.col]!;
    const newCaptured = [...alreadyCaptured, ...capture.captures];
    
    const chainCaptures = getMultiCaptureMoves(newBoard, capture.to, newPiece, newCaptured);
    
    if (chainCaptures.length > 0) {
      for (const chain of chainCaptures) {
        result.push({
          from: pos,
          to: chain.to,
          captures: [...capture.captures, ...chain.captures],
          isPromotion: chain.isPromotion || capture.isPromotion,
        });
      }
    } else {
      result.push({
        ...capture,
        from: pos,
      });
    }
  }
  
  return result;
}

function getSimpleMoves(board: Board, pos: Position, piece: Piece): Move[] {
  const moves: Move[] = [];
  
  if (piece.type === 'king') {
    for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      for (let dist = 1; dist < 8; dist++) {
        const toRow = pos.row + dr * dist;
        const toCol = pos.col + dc * dist;
        if (!isValidPos(toRow, toCol) || board[toRow][toCol]) break;
        moves.push({
          from: pos,
          to: { row: toRow, col: toCol },
          captures: [],
          isPromotion: false,
        });
      }
    }
  } else {
    const directions = piece.color === 'white' ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]];
    for (const [dr, dc] of directions) {
      const toRow = pos.row + dr;
      const toCol = pos.col + dc;
      if (isValidPos(toRow, toCol) && !board[toRow][toCol]) {
        const isPromotion = (piece.color === 'white' && toRow === 0) || (piece.color === 'black' && toRow === 7);
        moves.push({
          from: pos,
          to: { row: toRow, col: toCol },
          captures: [],
          isPromotion,
        });
      }
    }
  }
  
  return moves;
}

export function getValidMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];
  if (!piece) return [];
  
  const captures = getMultiCaptureMoves(board, pos, piece);
  if (captures.length > 0) return captures;
  
  return getSimpleMoves(board, pos, piece);
}

export function getAllCaptureMoves(board: Board, color: PieceColor): Move[] {
  const captures: Move[] = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.color === color) {
        captures.push(...getMultiCaptureMoves(board, { row, col }, piece));
      }
    }
  }
  return captures;
}

export function getMovesForPiece(board: Board, pos: Position, currentTurn: PieceColor): Move[] {
  const piece = board[pos.row][pos.col];
  if (!piece || piece.color !== currentTurn) return [];
  
  // If there are any capture moves for this color, only captures are allowed (mandatory capture)
  const allCaptures = getAllCaptureMoves(board, currentTurn);
  if (allCaptures.length > 0) {
    return allCaptures.filter(m => m.from.row === pos.row && m.from.col === pos.col);
  }
  
  return getValidMoves(board, pos);
}

export function applyMove(board: Board, move: Move): Board {
  const newBoard = board.map(r => r.map(c => c ? { ...c } : null));
  const piece = newBoard[move.from.row][move.from.col]!;
  
  // Remove captured pieces
  for (const cap of move.captures) {
    newBoard[cap.row][cap.col] = null;
  }
  
  // Move piece
  newBoard[move.from.row][move.from.col] = null;
  newBoard[move.to.row][move.to.col] = {
    ...piece,
    type: move.isPromotion ? 'king' : piece.type,
  };
  
  return newBoard;
}

export function checkWinner(board: Board, currentTurn: PieceColor): PieceColor | null {
  const opponent = currentTurn === 'white' ? 'black' : 'white';
  
  // Check if opponent has any pieces
  let opponentPieces = 0;
  let opponentMoves = 0;
  
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.color === opponent) {
        opponentPieces++;
        const moves = getValidMoves(board, { row, col });
        opponentMoves += moves.length;
      }
    }
  }
  
  if (opponentPieces === 0 || opponentMoves === 0) {
    return currentTurn;
  }
  
  return null;
}
