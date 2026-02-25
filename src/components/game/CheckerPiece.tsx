import { motion } from "framer-motion";
import type { Piece } from "@/lib/checkers";
import { Crown } from "lucide-react";

interface CheckerPieceProps {
  piece: Piece;
  isSelected: boolean;
  onClick: () => void;
  canSelect: boolean;
}

export function CheckerPiece({ piece, isSelected, onClick, canSelect }: CheckerPieceProps) {
  const isWhite = piece.color === 'white';
  const isKing = piece.type === 'king';

  return (
    <motion.button
      className={`
        relative w-[80%] h-[80%] rounded-full border-2 transition-colors
        ${isWhite ? 'bg-piece-white border-piece-white/50' : 'bg-piece-black border-piece-black/50'}
        ${isSelected ? 'ring-2 ring-primary ring-offset-2 ring-offset-transparent' : ''}
        ${canSelect ? 'cursor-pointer hover:scale-110' : 'cursor-default'}
        ${isKing ? 'glow-accent' : isWhite ? 'glow-piece-white' : 'glow-piece-black'}
      `}
      onClick={canSelect ? onClick : undefined}
      whileHover={canSelect ? { scale: 1.1 } : {}}
      whileTap={canSelect ? { scale: 0.95 } : {}}
      layout
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
    >
      {/* Inner shadow / depth */}
      <div className={`
        absolute inset-[3px] rounded-full 
        ${isWhite ? 'bg-gradient-to-br from-piece-white to-piece-white/70' : 'bg-gradient-to-br from-piece-black to-piece-black/70'}
      `} />
      
      {/* Crown for king */}
      {isKing && (
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200 }}
        >
          <Crown className="w-[45%] h-[45%] text-piece-king-glow drop-shadow-lg" strokeWidth={2.5} />
        </motion.div>
      )}
    </motion.button>
  );
}
