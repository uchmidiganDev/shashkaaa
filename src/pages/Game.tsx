import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameRoom } from "@/hooks/useGameRoom";
import { GameBoard } from "@/components/game/GameBoard";
import { GameChat } from "@/components/game/GameChat";
import { PlayerInfo } from "@/components/game/PlayerInfo";
import { QRCodeModal } from "@/components/QRCodeModal";
import { Button } from "@/components/ui/button";
import { Copy, RotateCcw, Home, WifiOff, Trophy, Crown, QrCode } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";
import { getBotMove, type BotDifficulty } from "@/lib/checkers-bot";
import { applyMove, checkWinner, getMovesForPiece, type Board, type PieceColor, type Position } from "@/lib/checkers";

export default function Game() {
  const { roomId } = useParams<{ roomId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { language } = useApp();
  const username = searchParams.get("username") || "Player";
  const botDifficulty = searchParams.get("bot") as BotDifficulty | null;
  const isBotGame = !!botDifficulty;

  const [showQR, setShowQR] = useState(false);
  const gameUrl = `${window.location.origin}/game/${roomId}?username=`;

  const {
    gameState, playerColor, players, chatMessages, isConnected, opponentDisconnected,
    handleCellClick, sendChatMessage, restartGame, setGameState,
  } = useGameRoom(roomId!, username, isBotGame);

  // Bot logic
  useEffect(() => {
    if (!isBotGame || !playerColor || gameState.winner) return;
    const botColor: PieceColor = playerColor === 'white' ? 'black' : 'white';
    if (gameState.currentTurn !== botColor) return;

    const timeout = setTimeout(() => {
      const move = getBotMove(gameState.board, botColor, botDifficulty!);
      if (move) {
        const newBoard = applyMove(gameState.board, move);
        const nextTurn = botColor === 'white' ? 'black' : 'white';
        const winner = checkWinner(newBoard, botColor);
        setGameState(prev => ({
          ...prev,
          board: newBoard,
          currentTurn: nextTurn,
          winner,
          selectedPiece: null,
          validMoves: [],
          moveHistory: [...prev.moveHistory, { from: move.from, to: move.to }],
        }));
      }
    }, 500 + Math.random() * 500);

    return () => clearTimeout(timeout);
  }, [isBotGame, gameState.currentTurn, gameState.board, gameState.winner, playerColor, botDifficulty, setGameState]);

  const opponent = isBotGame
    ? { username: `Bot (${botDifficulty})`, color: (playerColor === 'white' ? 'black' : 'white') as PieceColor }
    : players.find(p => p.username !== username);
  const me = isBotGame
    ? { username, color: playerColor! }
    : players.find(p => p.username === username);

  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId!);
    toast.success(t('game.copied', language));
  };

  return (
    <div className="min-h-screen bg-background p-2 sm:p-4">
      <div className="fixed inset-0 opacity-[0.02] board-pattern pointer-events-none" />
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <motion.div className="flex items-center justify-between mb-4" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
              <Home className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-primary" />
              <h1 className="text-lg font-display font-bold text-foreground">{t('lobby.title', language)}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!isBotGame && (
              <>
                <Button variant="outline" size="sm" onClick={() => setShowQR(true)} className="gap-1.5">
                  <QrCode className="w-3 h-3" />
                  QR
                </Button>
                <Button variant="outline" size="sm" onClick={copyRoomId} className="font-mono text-xs gap-1.5">
                  <Copy className="w-3 h-3" />
                  {roomId}
                </Button>
              </>
            )}
            <div className={`w-2 h-2 rounded-full ${isConnected || isBotGame ? 'bg-primary' : 'bg-destructive'}`} />
          </div>
        </motion.div>

        {/* Waiting */}
        {!isBotGame && players.length < 2 && !opponentDisconnected && (
          <motion.div className="bg-card border border-border rounded-xl p-6 text-center mb-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="animate-pulse-glow inline-block mb-3">
              <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
            </div>
            <p className="text-foreground font-display font-semibold mb-1">{t('game.waiting', language)}</p>
            <p className="text-sm text-muted-foreground mb-3">{t('game.sendRoomId', language)}</p>
            <button onClick={copyRoomId} className="font-mono text-2xl tracking-[0.3em] text-primary font-bold hover:text-primary/80 transition-colors">
              {roomId}
            </button>
            <div className="mt-4">
              <Button variant="outline" size="sm" onClick={() => setShowQR(true)} className="gap-2">
                <QrCode className="w-4 h-4" />
                {t('game.shareQR', language)}
              </Button>
            </div>
          </motion.div>
        )}

        {/* Game layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-4">
          <div className="space-y-3">
            {opponent && (
              <PlayerInfo username={opponent.username} color={opponent.color} isCurrentTurn={gameState.currentTurn === opponent.color} board={gameState.board} />
            )}
            <div className="max-w-[min(100vw-1rem,560px)] mx-auto">
              <GameBoard board={gameState.board} selectedPiece={gameState.selectedPiece} validMoves={gameState.validMoves} currentTurn={gameState.currentTurn} playerColor={playerColor} onCellClick={handleCellClick} flipped={playerColor === 'black'} />
            </div>
            {me && (
              <PlayerInfo username={me.username} color={me.color} isCurrentTurn={gameState.currentTurn === me.color} board={gameState.board} isYou />
            )}
          </div>
          {!isBotGame && (
            <div className="h-[400px] lg:h-[600px]">
              <GameChat messages={chatMessages} onSendMessage={sendChatMessage} username={username} />
            </div>
          )}
        </div>

        {/* Winner modal */}
        <AnimatePresence>
          {gameState.winner && (
            <motion.div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div className="bg-card border border-border rounded-2xl p-8 text-center max-w-sm w-full" initial={{ scale: 0.8, y: 20 }} animate={{ scale: 1, y: 0 }} transition={{ type: "spring" }}>
                <motion.div initial={{ rotate: -30, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", delay: 0.2 }}>
                  <Trophy className="w-16 h-16 text-accent mx-auto mb-4" />
                </motion.div>
                <h2 className="text-2xl font-display font-bold text-foreground mb-2">{t('game.gameOver', language)}</h2>
                <p className="text-muted-foreground mb-1">{t('game.winner', language)}</p>
                <p className="text-xl font-display font-bold text-primary mb-6">
                  {isBotGame
                    ? (gameState.winner === playerColor ? username : `Bot (${botDifficulty})`)
                    : (players.find(p => p.color === gameState.winner)?.username || gameState.winner)}
                </p>
                <div className="flex gap-3">
                  <Button onClick={restartGame} className="flex-1 gap-2">
                    <RotateCcw className="w-4 h-4" />
                    {t('game.restart', language)}
                  </Button>
                  <Button variant="outline" onClick={() => navigate("/")} className="flex-1 gap-2">
                    <Home className="w-4 h-4" />
                    {t('game.lobby', language)}
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Opponent disconnected */}
        <AnimatePresence>
          {opponentDisconnected && !gameState.winner && !isBotGame && (
            <motion.div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div className="bg-card border border-border rounded-2xl p-8 text-center max-w-sm w-full" initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
                <WifiOff className="w-12 h-12 text-destructive mx-auto mb-4" />
                <h2 className="text-xl font-display font-bold text-foreground mb-2">{t('game.opponentLeft', language)}</h2>
                <p className="text-sm text-muted-foreground mb-6">{t('game.opponentLeftDesc', language)}</p>
                <Button onClick={() => navigate("/")} className="gap-2">
                  <Home className="w-4 h-4" />
                  {t('game.backToLobby', language)}
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <QRCodeModal open={showQR} onClose={() => setShowQR(false)} url={gameUrl} roomId={roomId!} />
    </div>
  );
}
