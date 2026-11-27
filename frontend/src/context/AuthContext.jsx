import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  getCurrentSession,
  signInWithEmail,
  signOutUser,
  signUpWithEmail,
  subscribeToAuthChanges
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function initSession() {
      if (!isSupabaseConfigured) {
        if (isMounted) {
          setAuthError(
            'Supabase authentication is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in frontend/.env.'
          );
          setIsLoading(false);
        }
        return;
      }

      try {
        const existingSession = await getCurrentSession();
        if (isMounted) {
          setSession(existingSession);
          setAuthError('');
        }
      } catch (err) {
        if (isMounted) {
          setAuthError(err.message || 'Unable to verify authentication session.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    initSession();

    const unsubscribe = subscribeToAuthChanges((_event, nextSession) => {
      if (isMounted) {
        setSession(nextSession);
        setAuthError('');
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const signUp = useCallback(async ({ email, password }) => {
    const redirectTo =
      typeof window !== 'undefined' ? window.location.origin : undefined;
    const result = await signUpWithEmail({ email, password, redirectTo });
    if (result.session) {
      setSession(result.session);
    }
    return result;
  }, []);

  const signIn = useCallback(async ({ email, password }) => {
    const result = await signInWithEmail({ email, password });
    setSession(result.session);
    return result;
  }, []);

  const signOut = useCallback(async () => {
    await signOutUser();
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      isLoading,
      authError,
      isConfigured: isSupabaseConfigured,
      signUp,
      signIn,
      signOut
    }),
    [session, isLoading, authError, signUp, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return context;
}
