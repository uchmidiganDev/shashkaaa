import { motion } from "framer-motion";
import type { Board, Position, Move, PieceColor } from "@/lib/checkers";
import { BoardCell } from "./BoardCell";

interface GameBoardProps {
  board: Board;
  selectedPiece: Position | null;
  validMoves: Move[];
  currentTurn: PieceColor;
  playerColor: PieceColor | null;
  onCellClick: (pos: Position) => void;
  flipped?: boolean;
}

export function GameBoard({ board, selectedPiece, validMoves, currentTurn, playerColor, onCellClick, flipped }: GameBoardProps) {
  const validTargets = validMoves.map(m => m.to);

  const isValidTarget = (row: number, col: number) =>
    validTargets.some(t => t.row === row && t.col === col);

  const isSelected = (row: number, col: number) =>
    selectedPiece?.row === row && selectedPiece?.col === col;

  const canSelect = (row: number, col: number) => {
    const piece = board[row][col];
    return piece !== null && piece.color === currentTurn && piece.color === playerColor;
  };

  const rows = flipped ? [...Array(8)].map((_, i) => 7 - i) : [...Array(8)].map((_, i) => i);
  const cols = flipped ? [...Array(8)].map((_, i) => 7 - i) : [...Array(8)].map((_, i) => i);

  const colLabels = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const rowLabels = ['8', '7', '6', '5', '4', '3', '2', '1'];

  return (
    <motion.div
      className="relative"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Board frame */}
      <div className="bg-secondary rounded-xl p-2 sm:p-3 glow-primary">
        {/* Column labels top */}
        <div className="flex ml-6 sm:ml-8 mb-1">
          {cols.map(c => (
            <div key={c} className="flex-1 text-center text-xs text-muted-foreground font-mono">
              {colLabels[c]}
            </div>
          ))}
        </div>

        <div className="flex">
          {/* Row labels left */}
          <div className="flex flex-col w-6 sm:w-8">
            {rows.map(r => (
              <div key={r} className="flex-1 flex items-center justify-center text-xs text-muted-foreground font-mono">
                {rowLabels[r]}
              </div>
            ))}
          </div>

          {/* Board grid */}
          <div className="grid grid-cols-8 flex-1 rounded-lg overflow-hidden border border-border">
            {rows.map(row =>
              cols.map(col => (
                <BoardCell
                  key={`${row}-${col}`}
                  cell={board[row][col]}
                  row={row}
                  col={col}
                  isValidTarget={isValidTarget(row, col)}
                  isSelected={isSelected(row, col)}
                  canSelect={canSelect(row, col)}
                  onCellClick={onCellClick}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
