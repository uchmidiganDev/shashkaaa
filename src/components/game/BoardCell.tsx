import { motion } from "framer-motion";
import type { Cell, Position } from "@/lib/checkers";
import { CheckerPiece } from "./CheckerPiece";

interface BoardCellProps {
  cell: Cell;
  row: number;
  col: number;
  isValidTarget: boolean;
  isSelected: boolean;
  canSelect: boolean;
  onCellClick: (pos: Position) => void;
}

export function BoardCell({ cell, row, col, isValidTarget, isSelected, canSelect, onCellClick }: BoardCellProps) {
  const isDark = (row + col) % 2 === 1;

  return (
    <motion.div
      className={`
        relative flex items-center justify-center aspect-square
        ${isDark ? 'bg-board-dark' : 'bg-board-light'}
        ${isValidTarget ? 'cursor-pointer' : ''}
      `}
      onClick={() => onCellClick({ row, col })}
      whileHover={isValidTarget ? { scale: 1.05 } : {}}
    >
      {/* Valid move indicator */}
      {isValidTarget && (
        <motion.div
          className="absolute w-[30%] h-[30%] rounded-full bg-primary/50 animate-pulse-glow"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring" }}
        />
      )}
      
      {/* Piece */}
      {cell && (
        <CheckerPiece
          piece={cell}
          isSelected={isSelected}
          onClick={() => onCellClick({ row, col })}
          canSelect={canSelect}
        />
      )}
    </motion.div>
  );
}
