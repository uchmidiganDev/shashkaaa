import { motion } from "framer-motion";
import type { PieceColor, Board } from "@/lib/checkers";
import { User, Clock } from "lucide-react";

interface PlayerInfoProps {
  username: string;
  color: PieceColor;
  isCurrentTurn: boolean;
  board: Board;
  isYou?: boolean;
}

export function PlayerInfo({ username, color, isCurrentTurn, board, isYou }: PlayerInfoProps) {
  // Count remaining pieces
  let pieces = 0;
  let kings = 0;
  for (const row of board) {
    for (const cell of row) {
      if (cell && cell.color === color) {
        pieces++;
        if (cell.type === 'king') kings++;
      }
    }
  }

  return (
    <motion.div
      className={`
        flex items-center gap-3 px-4 py-3 rounded-xl border transition-all
        ${isCurrentTurn ? 'border-primary bg-primary/10 glow-primary' : 'border-border bg-card'}
      `}
      animate={isCurrentTurn ? { scale: [1, 1.02, 1] } : {}}
      transition={{ repeat: Infinity, duration: 2 }}
    >
      {/* Piece color indicator */}
      <div className={`
        w-8 h-8 rounded-full border-2 shrink-0
        ${color === 'white' ? 'bg-piece-white border-piece-white/50' : 'bg-piece-black border-piece-black/50'}
      `} />
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <User className="w-3 h-3 text-muted-foreground" />
          <span className="text-sm font-display font-semibold truncate text-foreground">
            {username} {isYou && <span className="text-primary text-xs">(siz)</span>}
          </span>
        </div>
        <div className="text-xs text-muted-foreground font-mono">
          {pieces} dona {kings > 0 && `(${kings} dame)`}
        </div>
      </div>

      {isCurrentTurn && (
        <Clock className="w-4 h-4 text-primary animate-pulse-glow" />
      )}
    </motion.div>
  );
}
