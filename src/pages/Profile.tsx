import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '@/contexts/AppContext';
import { t, languageNames, type Language } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Crown, Trophy, XCircle, Minus, Gamepad2, Home, Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

export default function Profile() {
  const { profile, language, theme, setLanguage, setTheme } = useApp();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/auth');
  };

  if (!profile) return null;

  const stats = [
    { label: t('profile.rating', language), value: profile.rating, icon: Star, color: 'text-accent' },
    { label: t('profile.wins', language), value: profile.wins, icon: Trophy, color: 'text-primary' },
    { label: t('profile.losses', language), value: profile.losses, icon: XCircle, color: 'text-destructive' },
    { label: t('profile.draws', language), value: profile.draws, icon: Minus, color: 'text-muted-foreground' },
    { label: t('profile.gamesPlayed', language), value: profile.games_played, icon: Gamepad2, color: 'text-foreground' },
  ];

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="fixed inset-0 opacity-[0.03] board-pattern pointer-events-none" />
      <div className="max-w-lg mx-auto relative z-10">
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <Home className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-display font-bold text-foreground">{t('profile.title', language)}</h1>
          <div className="w-10" />
        </div>

        {/* Avatar & name */}
        <motion.div
          className="text-center mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="w-20 h-20 rounded-full bg-primary/20 border-2 border-primary flex items-center justify-center mx-auto mb-3 glow-primary">
            <Crown className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-xl font-display font-bold text-foreground">{profile.username}</h2>
          <p className="text-sm text-muted-foreground font-mono">
            {t('profile.rating', language)}: {profile.rating}
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-5 gap-2 mb-6">
          {stats.map(s => (
            <motion.div
              key={s.label}
              className="bg-card border border-border rounded-xl p-3 text-center"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <s.icon className={`w-4 h-4 mx-auto mb-1 ${s.color}`} />
              <div className="text-lg font-display font-bold text-foreground">{s.value}</div>
              <div className="text-[10px] text-muted-foreground font-mono">{s.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Settings */}
        <div className="bg-card border border-border rounded-2xl p-5 space-y-5">
          <h3 className="font-display font-semibold text-foreground">{t('profile.settings', language)}</h3>

          {/* Theme */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-foreground">{t('profile.theme', language)}</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{t('profile.dark', language)}</span>
              <Switch
                checked={theme === 'light'}
                onCheckedChange={c => setTheme(c ? 'light' : 'dark')}
              />
              <span className="text-xs text-muted-foreground">{t('profile.light', language)}</span>
            </div>
          </div>

          {/* Language */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-foreground">{t('profile.language', language)}</span>
            <div className="flex gap-1">
              {(['uz', 'ru', 'en'] as Language[]).map(lang => (
                <Button
                  key={lang}
                  size="sm"
                  variant={language === lang ? 'default' : 'outline'}
                  onClick={() => setLanguage(lang)}
                  className="text-xs px-3"
                >
                  {languageNames[lang]}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Logout */}
        <Button variant="outline" onClick={handleLogout} className="w-full mt-4 text-destructive border-destructive/30 hover:bg-destructive/10">
          {t('auth.logout', language)}
        </Button>
      </div>
    </div>
  );
}
