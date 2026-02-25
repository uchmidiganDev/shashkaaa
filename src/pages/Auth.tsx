import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Crown, LogIn, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '@/contexts/AppContext';
import { t } from '@/lib/i18n';

export default function Auth() {
  const { language } = useApp();
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast.error(error.message);
    } else {
      navigate('/');
    }
    setLoading(false);
  };

  const handleSignup = async () => {
    if (!username.trim()) return toast.error('Username kiriting');
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username: username.trim() },
        emailRedirectTo: window.location.origin,
      },
    });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success(t('auth.checkEmail', language));
    }
    setLoading(false);
  };

  const handleForgotPassword = async () => {
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) toast.error(error.message);
    else toast.success(t('auth.checkEmail', language));
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="fixed inset-0 opacity-[0.03] board-pattern pointer-events-none" />
      <motion.div
        className="w-full max-w-md relative z-10"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center glow-primary">
              <Crown className="w-6 h-6 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-4xl font-display font-bold text-foreground tracking-tight">
            {t('lobby.title', language)}
          </h1>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-display font-semibold text-foreground text-center">
            {mode === 'login' ? t('auth.login', language) : mode === 'signup' ? t('auth.signup', language) : t('auth.resetPassword', language)}
          </h2>

          {mode === 'signup' && (
            <Input
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder={t('auth.username', language)}
              className="bg-secondary border-border"
              maxLength={20}
            />
          )}

          <Input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder={t('auth.email', language)}
            className="bg-secondary border-border"
          />

          {mode !== 'forgot' && (
            <Input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder={t('auth.password', language)}
              className="bg-secondary border-border"
              onKeyDown={e => e.key === 'Enter' && (mode === 'login' ? handleLogin() : handleSignup())}
            />
          )}

          {mode === 'login' && (
            <>
              <Button onClick={handleLogin} className="w-full h-12 gap-2 font-display" disabled={loading}>
                <LogIn className="w-5 h-5" />
                {t('auth.login', language)}
              </Button>
              <button onClick={() => setMode('forgot')} className="text-xs text-muted-foreground hover:text-primary w-full text-center">
                {t('auth.forgotPassword', language)}
              </button>
              <p className="text-sm text-muted-foreground text-center">
                {t('auth.noAccount', language)}{' '}
                <button onClick={() => setMode('signup')} className="text-primary hover:underline">
                  {t('auth.signup', language)}
                </button>
              </p>
            </>
          )}

          {mode === 'signup' && (
            <>
              <Button onClick={handleSignup} className="w-full h-12 gap-2 font-display" disabled={loading}>
                <UserPlus className="w-5 h-5" />
                {t('auth.signup', language)}
              </Button>
              <p className="text-sm text-muted-foreground text-center">
                {t('auth.hasAccount', language)}{' '}
                <button onClick={() => setMode('login')} className="text-primary hover:underline">
                  {t('auth.login', language)}
                </button>
              </p>
            </>
          )}

          {mode === 'forgot' && (
            <>
              <Button onClick={handleForgotPassword} className="w-full h-12 font-display" disabled={loading}>
                {t('auth.resetPassword', language)}
              </Button>
              <button onClick={() => setMode('login')} className="text-sm text-muted-foreground hover:text-primary w-full text-center">
                {t('lobby.back', language)}
              </button>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
