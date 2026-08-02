// providers/auth-provider.tsx
'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, Session, AuthError, UserMetadata } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { Loader2, ShieldCheck } from 'lucide-react';

// =============================================
// 1. TYPES
// =============================================

export interface AuthUser extends User {
  user_metadata: UserMetadata & {
    full_name?: string;
    avatar_url?: string;
    username?: string;
    role?: string;
  };
}

export interface AuthContextType {
  user: AuthUser | null;
  session: Session | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signUp: (email: string, password: string, metadata?: Record<string, any>) => Promise<{ error: AuthError | null; user: AuthUser | null }>;
  signOut: () => Promise<void>;
  signInWithProvider: (provider: 'google' | 'github' | 'linkedin') => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: AuthError | null }>;
  updateProfile: (data: Partial<AuthUser> & { password?: string }) => Promise<{ error: AuthError | null }>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
  redirectTo?: string;
  onAuthStateChange?: (user: AuthUser | null) => void;
}

// =============================================
// 2. PROVIDER COMPONENT
// =============================================

export const AuthProvider = ({
  children,
  redirectTo = '/dashboard',
  onAuthStateChange,
}: AuthProviderProps) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const router = useRouter();
  const supabase = createClient();

  // Check admin status from both metadata and profiles table
  const checkAdminStatus = useCallback(async (user: AuthUser | null): Promise<boolean> => {
    if (!user) return false;
    
    let role = user.user_metadata?.role || user.app_metadata?.role;
    
    if (!role) {
      try {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();
        
        if (!error && profile) {
          role = profile.role;
        }
      } catch (error) {
        console.error('Error fetching profile role:', error);
      }
    }
    
    return role === 'admin' || role === 'super_admin';
  }, [supabase]);

  // Helper to convert User to AuthUser with role from profiles
  const toAuthUser = useCallback(async (user: User | null): Promise<AuthUser | null> => {
    if (!user) return null;
    
    let role = user.user_metadata?.role || user.app_metadata?.role;
    
    if (!role) {
      try {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();
        
        if (!error && profile) {
          role = profile.role;
        }
      } catch (error) {
        console.error('Error fetching profile role:', error);
      }
    }
    
    return {
      ...user,
      user_metadata: {
        ...user.user_metadata,
        full_name: user.user_metadata?.full_name || '',
        avatar_url: user.user_metadata?.avatar_url || '',
        username: user.user_metadata?.username || '',
        role: role || '',
      },
    } as AuthUser;
  }, [supabase]);

  // Refresh session
  const refreshSession = useCallback(async () => {
    try {
      const { data: { session: currentSession }, error } = await supabase.auth.getSession();
      if (error) throw error;

      if (currentSession) {
        setSession(currentSession);
        const authUser = await toAuthUser(currentSession.user);
        setUser(authUser);
        const adminStatus = await checkAdminStatus(authUser);
        setIsAdmin(adminStatus);
        onAuthStateChange?.(authUser);
      } else {
        setSession(null);
        setUser(null);
        setIsAdmin(false);
        onAuthStateChange?.(null);
      }
    } catch (error) {
      console.error('Error refreshing session:', error);
    } finally {
      setLoading(false);
    }
  }, [supabase, toAuthUser, checkAdminStatus, onAuthStateChange]);

  // Initialize auth state
  useEffect(() => {
    refreshSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        setLoading(true);

        switch (event) {
          case 'SIGNED_IN':
            setSession(newSession);
            const authUser = await toAuthUser(newSession?.user || null);
            setUser(authUser);
            const adminStatus = await checkAdminStatus(authUser);
            setIsAdmin(adminStatus);
            onAuthStateChange?.(authUser);

            if (typeof window !== 'undefined') {
              const urlParams = new URLSearchParams(window.location.search);
              const redirectToParam = urlParams.get('redirect');
              
              if (redirectToParam) {
                router.push(redirectToParam);
              } else if (adminStatus) {
                router.push('/admin');
              } else {
                router.push(redirectTo);
              }
            }
            break;

          case 'SIGNED_OUT':
            setSession(null);
            setUser(null);
            setIsAdmin(false);
            onAuthStateChange?.(null);
            router.push('/');
            break;

          case 'TOKEN_REFRESHED':
            setSession(newSession);
            const refreshedUser = await toAuthUser(newSession?.user || null);
            setUser(refreshedUser);
            break;

          case 'USER_UPDATED':
            const updatedAuthUser = await toAuthUser(newSession?.user || null);
            setUser(updatedAuthUser);
            const updatedAdminStatus = await checkAdminStatus(updatedAuthUser);
            setIsAdmin(updatedAdminStatus);
            onAuthStateChange?.(updatedAuthUser);
            break;

          default:
            break;
        }

        setLoading(false);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase, refreshSession, toAuthUser, checkAdminStatus, onAuthStateChange, redirectTo, router]);

  // Sign in with email and password
  const signIn = useCallback(async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) return { error };

      setSession(data.session);
      const authUser = await toAuthUser(data.user);
      setUser(authUser);
      const adminStatus = await checkAdminStatus(authUser);
      setIsAdmin(adminStatus);
      onAuthStateChange?.(authUser);

      if (typeof window !== 'undefined') {
        const urlParams = new URLSearchParams(window.location.search);
        const redirectToParam = urlParams.get('redirect');
        
        if (redirectToParam) {
          router.push(redirectToParam);
        } else if (adminStatus) {
          router.push('/admin');
        } else {
          router.push(redirectTo);
        }
      }

      return { error: null };
    } catch (error) {
      return { error: error as AuthError };
    }
  }, [supabase, toAuthUser, checkAdminStatus, onAuthStateChange, redirectTo, router]);

  // Sign up with email and password
  const signUp = useCallback(async (
    email: string,
    password: string,
    metadata?: Record<string, any>
  ) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: metadata?.full_name || '',
            username: metadata?.username || '',
            ...metadata,
          },
        },
      });

      if (error) return { error, user: null };

      if (data.user) {
        const authUser = await toAuthUser(data.user);
        setUser(authUser);
        setSession(data.session);
        const adminStatus = await checkAdminStatus(authUser);
        setIsAdmin(adminStatus);
        onAuthStateChange?.(authUser);
        return { error: null, user: authUser };
      }

      return { error: null, user: null };
    } catch (error) {
      return { error: error as AuthError, user: null };
    }
  }, [supabase, toAuthUser, checkAdminStatus, onAuthStateChange]);

  // Sign out
  const signOut = useCallback(async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
      setIsAdmin(false);
      onAuthStateChange?.(null);
      router.push('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  }, [supabase, onAuthStateChange, router]);

  // Sign in with OAuth provider
  const signInWithProvider = useCallback(async (provider: 'google' | 'github' | 'linkedin') => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;
    } catch (error) {
      console.error(`Error signing in with ${provider}:`, error);
    }
  }, [supabase]);

  // Reset password
  const resetPassword = useCallback(async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });
      return { error };
    } catch (error) {
      return { error: error as AuthError };
    }
  }, [supabase]);

  // Update user profile
  const updateProfile = useCallback(async (data: Partial<AuthUser> & { password?: string }) => {
    try {
      const { password, ...profileData } = data;
      const updateData: any = {
        data: profileData.user_metadata || {},
      };

      if (profileData.email) updateData.email = profileData.email;
      if (profileData.phone) updateData.phone = profileData.phone;
      if (password && password.trim() !== '') updateData.password = password;

      const { error } = await supabase.auth.updateUser(updateData);
      if (error) return { error };

      await refreshSession();
      return { error: null };
    } catch (error) {
      return { error: error as AuthError };
    }
  }, [supabase, refreshSession]);

  const value: AuthContextType = {
    user,
    session,
    loading,
    isAuthenticated: !!user,
    isAdmin,
    signIn,
    signUp,
    signOut,
    signInWithProvider,
    resetPassword,
    updateProfile,
    refreshSession,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// =============================================
// 3. HOOKS & HOCS
// =============================================

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Enhanced Enterprise Glassmorphic Loading Fallback
export const AuthLoadingScreen = () => (
  <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
    {/* Ambient background glowing orbs */}
    <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
    <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />

    {/* Glassmorphism Card */}
    <div className="relative z-10 p-8 rounded-3xl border border-white/20 dark:border-white/10 bg-card/75 dark:bg-slate-900/80 backdrop-blur-2xl shadow-2xl shadow-black/20 text-center space-y-4 max-w-xs w-full mx-4 animate-in fade-in-0 zoom-in-95 duration-300">
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent rounded-3xl pointer-events-none" />
      
      <div className="relative w-14 h-14 mx-auto flex items-center justify-center rounded-2xl bg-primary/15 border border-primary/30 shadow-[0_0_20px_rgba(var(--primary-rgb),0.3)]">
        <Loader2 className="h-6 w-6 text-primary animate-spin" />
      </div>

      <div className="space-y-1 relative z-10">
        <h3 className="font-semibold text-base text-foreground tracking-tight">Verifying Session</h3>
        <p className="text-xs text-muted-foreground font-medium">Securing your workspace...</p>
      </div>
    </div>
  </div>
);

// Higher-order component to protect routes
export const withAuth = <P extends object>(
  Component: React.ComponentType<P>,
  options?: { redirectTo?: string; requireAdmin?: boolean }
) => {
  return function WithAuthComponent(props: P) {
    const { user, loading, isAuthenticated, isAdmin } = useAuth();
    const router = useRouter();
    const redirectTo = options?.redirectTo || '/sign-in';

    useEffect(() => {
      if (!loading) {
        if (!isAuthenticated) {
          router.push(redirectTo);
          return;
        }

        if (options?.requireAdmin && !isAdmin) {
          router.push('/');
          return;
        }
      }
    }, [loading, isAuthenticated, isAdmin, router, redirectTo]);

    if (loading) {
      return <AuthLoadingScreen />;
    }

    if (!isAuthenticated || (options?.requireAdmin && !isAdmin)) {
      return null;
    }

    return <Component {...props} />;
  };
};

// Utility hook for protected routes
export const useRequireAuth = (redirectTo?: string) => {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push(redirectTo || '/sign-in');
    }
  }, [loading, isAuthenticated, router, redirectTo]);

  return { user, loading, isAuthenticated };
};

// Utility hook for admin routes
export const useRequireAdmin = (redirectTo?: string) => {
  const { user, loading, isAuthenticated, isAdmin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.push(redirectTo || '/sign-in');
        return;
      }
      if (!isAdmin) {
        router.push('/');
        return;
      }
    }
  }, [loading, isAuthenticated, isAdmin, router, redirectTo]);

  return { user, loading, isAuthenticated, isAdmin };
};

export default AuthProvider;