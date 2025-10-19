"use client";
import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback, useMemo } from 'react';
import { createClientComponentClient, type User, type Session } from '@supabase/auth-helpers-nextjs';
import { useRouter } from 'next/navigation';
import type { PerfilUsuario } from '@/lib/authService';
import { useToast } from "@/hooks/use-toast";
import { api } from '@/lib/apiService';
import { supabase } from '@/lib/supabase';

interface AuthContextType {
  supabase: ReturnType<typeof createClientComponentClient>;
  session: Session | null;
  user: User | null;
  profile: PerfilUsuario | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<PerfilUsuario | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  const fetchProfile = useCallback(async (currentSession: Session | null) => {
    if (!currentSession?.user) {
      setProfile(null);
      return;
    }
    try {
      const { resultados } = await api.crud.search(currentSession, {
          nombreTabla: "perfiles_usuario",
          criteriosBusqueda: { id: currentSession.user.id },
          limit: 1,
      });
      if (resultados && resultados.length > 0) {
        setProfile(resultados[0] as PerfilUsuario);
      } else {
        setProfile(null);
      }
    } catch (error) {
      console.error("Error fetching profile via API:", error);
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      await fetchProfile(session);
      setIsLoading(false);
    };

    // This check ensures data fetching only happens on the client
    if (typeof window !== "undefined") {
      getInitialSession();
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, newSession) => {
        setSession(newSession);
        if (_event !== "INITIAL_SESSION") { // Avoid redundant fetch on initial load
          await fetchProfile(newSession);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchProfile]);
  
  const signOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
    router.push('/');
    toast({ title: "Sesión cerrada" });
  };

  const refreshProfile = useCallback(async () => {
    await fetchProfile(session);
  }, [fetchProfile, session]);

  const value = useMemo(() => ({
    supabase,
    session,
    user: session?.user ?? null,
    profile,
    isAuthenticated: !!session,
    isLoading,
    signOut,
    refreshProfile,
  }), [session, profile, isLoading, signOut, refreshProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
