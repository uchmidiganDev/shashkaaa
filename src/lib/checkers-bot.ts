import type { Board, PieceColor, Move, Position } from './checkers';
import { getAllCaptureMoves, getValidMoves, applyMove, checkWinner } from './checkers';

export type BotDifficulty = 'easy' | 'medium' | 'hard';

function getAllMoves(board: Board, color: PieceColor): Move[] {
  const captures = getAllCaptureMoves(board, color);
  if (captures.length > 0) return captures;

  const moves: Move[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.color === color) {
        moves.push(...getValidMoves(board, { row: r, col: c }));
      }
    }
  }
  return moves;
}

function evaluateBoard(board: Board, botColor: PieceColor): number {
  let score = 0;
  const opponent = botColor === 'white' ? 'black' : 'white';

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      const val = piece.type === 'king' ? 5 : 1;
      // Positional bonus: advance toward promotion
      const posBonus = piece.type === 'man'
        ? (piece.color === 'white' ? (7 - r) * 0.1 : r * 0.1)
        : 0;
      if (piece.color === botColor) score += val + posBonus;
      else score -= val + posBonus;
    }
  }
  return score;
}

function minimax(board: Board, depth: number, alpha: number, beta: number, isMaximizing: boolean, botColor: PieceColor): number {
  const currentColor = isMaximizing ? botColor : (botColor === 'white' ? 'black' : 'white');
  const winner = checkWinner(board, currentColor === 'white' ? 'black' : 'white');
  
  if (winner === botColor) return 100;
  if (winner && winner !== botColor) return -100;
  if (depth === 0) return evaluateBoard(board, botColor);

  const moves = getAllMoves(board, currentColor);
  if (moves.length === 0) return isMaximizing ? -100 : 100;

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      const newBoard = applyMove(board, move);
      const ev = minimax(newBoard, depth - 1, alpha, beta, false, botColor);
      maxEval = Math.max(maxEval, ev);
      alpha = Math.max(alpha, ev);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      const newBoard = applyMove(board, move);
      const ev = minimax(newBoard, depth - 1, alpha, beta, true, botColor);
      minEval = Math.min(minEval, ev);
      beta = Math.min(beta, ev);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

export function getBotMove(board: Board, botColor: PieceColor, difficulty: BotDifficulty): Move | null {
  const moves = getAllMoves(board, botColor);
  if (moves.length === 0) return null;

  if (difficulty === 'easy') {
    // Random move
    return moves[Math.floor(Math.random() * moves.length)];
  }

  const depth = difficulty === 'medium' ? 2 : 4;

  let bestMove = moves[0];
  let bestScore = -Infinity;

  for (const move of moves) {
    const newBoard = applyMove(board, move);
    const score = minimax(newBoard, depth - 1, -Infinity, Infinity, false, botColor);
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  // Medium: sometimes make suboptimal move
  if (difficulty === 'medium' && Math.random() < 0.2) {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  return bestMove;
}
