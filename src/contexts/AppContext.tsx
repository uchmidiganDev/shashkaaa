import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { User } from '@supabase/supabase-js';
import type { Language } from '@/lib/i18n';

interface Profile {
  user_id: string;
  username: string;
  avatar_url: string | null;
  rating: number;
  wins: number;
  losses: number;
  draws: number;
  games_played: number;
  preferred_language: Language;
  preferred_theme: 'dark' | 'light';
}

interface AppContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  language: Language;
  theme: 'dark' | 'light';
  setLanguage: (lang: Language) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  refreshProfile: () => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguageState] = useState<Language>('uz');
  const [theme, setThemeState] = useState<'dark' | 'light'>('dark');

  const fetchProfile = async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single();
    if (data) {
      setProfile(data as Profile);
      setLanguageState(data.preferred_language as Language);
      setThemeState(data.preferred_theme as 'dark' | 'light');
    }
  };

  const refreshProfile = async () => {
    if (user) await fetchProfile(user.id);
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        setTimeout(() => fetchProfile(session.user.id), 100);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Apply theme
  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
  }, [theme]);

  const setLanguage = async (lang: Language) => {
    setLanguageState(lang);
    if (user) {
      await supabase.from('profiles').update({ preferred_language: lang }).eq('user_id', user.id);
    }
  };

  const setTheme = async (t: 'dark' | 'light') => {
    setThemeState(t);
    if (user) {
      await supabase.from('profiles').update({ preferred_theme: t }).eq('user_id', user.id);
    }
  };

  return (
    <AppContext.Provider value={{ user, profile, loading, language, theme, setLanguage, setTheme, refreshProfile }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}
