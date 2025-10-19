// lib/authService.ts
import type { User, Session } from '@supabase/auth-helpers-nextjs';

export interface PerfilUsuario {
  id: string;
  user_id: string;
  email: string;
  nombre_completo?: string | null;
  avatar_url?: string | null;
  rol?: string | null;
  [key: string]: any;
}

export interface AuthEnvironment {
  session: Session | null;
  user: User | null;
  profile: PerfilUsuario | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}
