import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Gamepad2, Plus, LogIn, Crown, QrCode, Bot, User, ScanLine } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { t } from "@/lib/i18n";
import { QRScanner } from "@/components/QRScanner";
import type { BotDifficulty } from "@/lib/checkers-bot";

export default function Lobby() {
  const { user, profile, language } = useApp();
  const navigate = useNavigate();
  const [roomId, setRoomId] = useState("");
  const [mode, setMode] = useState<"menu" | "create" | "join" | "bot">("menu");
  const [showScanner, setShowScanner] = useState(false);

  const username = profile?.username || "Player";

  const generateRoomId = () => Math.random().toString(36).substring(2, 8).toUpperCase();

  const handleCreate = () => {
    const newRoomId = generateRoomId();
    navigate(`/game/${newRoomId}?username=${encodeURIComponent(username)}`);
  };

  const handleJoin = () => {
    if (!roomId.trim()) return;
    navigate(`/game/${roomId.trim().toUpperCase()}?username=${encodeURIComponent(username)}`);
  };

  const handleQRScan = (scannedRoomId: string) => {
    navigate(`/game/${scannedRoomId}?username=${encodeURIComponent(username)}`);
  };

  const handleBot = (difficulty: BotDifficulty) => {
    const newRoomId = generateRoomId();
    navigate(`/game/${newRoomId}?username=${encodeURIComponent(username)}&bot=${difficulty}`);
  };

  if (!user) {
    navigate('/auth');
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="fixed inset-0 opacity-[0.03] board-pattern pointer-events-none" />

      <motion.div
        className="w-full max-w-md relative z-10"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Logo */}
        <motion.div className="text-center mb-8" initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, delay: 0.2 }}>
          <div className="inline-flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center glow-primary">
              <Crown className="w-6 h-6 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-4xl font-display font-bold text-foreground tracking-tight">
            {t('lobby.title', language)}
          </h1>
          <p className="text-muted-foreground text-sm mt-1 font-mono">
            {t('lobby.subtitle', language)}
          </p>
        </motion.div>

        {/* Card */}
        <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
          {/* User info bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <User className="w-4 h-4 text-primary" />
              </div>
              <span className="font-display font-semibold text-foreground text-sm">{username}</span>
              <span className="text-xs font-mono text-muted-foreground">({profile?.rating || 1000})</span>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/profile')} className="text-xs">
              <User className="w-3 h-3 mr-1" />
              {t('profile.title', language)}
            </Button>
          </div>

          {/* QR Scanner button always visible at top */}
          <Button
            variant="outline"
            onClick={() => setShowScanner(true)}
            className="w-full h-11 font-display gap-2 border-primary/30 text-primary hover:bg-primary/10"
          >
            <ScanLine className="w-5 h-5" />
            {t('lobby.joinByQR', language)}
          </Button>

          {mode === "menu" && (
            <motion.div className="space-y-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Button onClick={() => setMode("create")} className="w-full h-12 font-display text-base gap-2">
                <Plus className="w-5 h-5" />
                {t('lobby.createGame', language)}
              </Button>
              <Button onClick={() => setMode("join")} variant="outline" className="w-full h-12 font-display text-base gap-2">
                <LogIn className="w-5 h-5" />
                {t('lobby.joinGame', language)}
              </Button>
              <Button onClick={() => setMode("bot")} variant="outline" className="w-full h-12 font-display text-base gap-2">
                <Bot className="w-5 h-5" />
                {t('lobby.playBot', language)}
              </Button>
            </motion.div>
          )}

          {mode === "create" && (
            <motion.div className="space-y-3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <p className="text-sm text-muted-foreground">{t('lobby.roomCreated', language)}</p>
              <Button onClick={handleCreate} className="w-full h-12 font-display text-base gap-2">
                <Gamepad2 className="w-5 h-5" />
                {t('lobby.createAndStart', language)}
              </Button>
              <Button variant="ghost" onClick={() => setMode("menu")} className="w-full text-muted-foreground">
                {t('lobby.back', language)}
              </Button>
            </motion.div>
          )}

          {mode === "join" && (
            <motion.div className="space-y-3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <div>
                <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2 block">
                  {t('lobby.roomId', language)}
                </label>
                <Input
                  value={roomId}
                  onChange={e => setRoomId(e.target.value.toUpperCase())}
                  placeholder={t('lobby.roomIdPlaceholder', language)}
                  className="bg-secondary border-border font-mono text-center text-lg tracking-widest"
                  maxLength={6}
                />
              </div>
              <Button onClick={handleJoin} className="w-full h-12 font-display text-base gap-2" disabled={!roomId.trim()}>
                <LogIn className="w-5 h-5" />
                {t('lobby.join', language)}
              </Button>
              <Button variant="ghost" onClick={() => setMode("menu")} className="w-full text-muted-foreground">
                {t('lobby.back', language)}
              </Button>
            </motion.div>
          )}

          {mode === "bot" && (
            <motion.div className="space-y-3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <p className="text-sm text-muted-foreground font-display">{t('bot.selectDifficulty', language)}</p>
              {(['easy', 'medium', 'hard'] as BotDifficulty[]).map(d => (
                <Button key={d} onClick={() => handleBot(d)} variant="outline" className="w-full h-11 font-display text-base gap-2">
                  <Bot className="w-5 h-5" />
                  {t(`bot.${d}`, language)}
                </Button>
              ))}
              <Button variant="ghost" onClick={() => setMode("menu")} className="w-full text-muted-foreground">
                {t('lobby.back', language)}
              </Button>
            </motion.div>
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6 font-mono">
          {t('footer.copyright', language)}
        </p>
      </motion.div>

      <QRScanner open={showScanner} onClose={() => setShowScanner(false)} onScan={handleQRScan} />
    </div>
  );
}
