// providers/auth-provider.tsx

'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react';

import {
  User,
  Session,
  AuthError,
  UserMetadata,
} from '@supabase/supabase-js';

import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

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

// =============================================
// OAUTH PROVIDERS
// =============================================
//
// Only providers listed here can be requested
// by the UI. Adding LinkedIn later is a one-line
// change to this map plus one button.
//
// Supabase provider identifiers:
//   - Google     -> 'google'
//   - LinkedIn   -> 'linkedin_oidc'  (OpenID Connect)
//   - GitHub     -> 'github'
//
// Scopes are requested at the provider level so
// we never accidentally ask for more than
// "openid email profile".

export type OAuthProvider =
  | 'google'
  | 'linkedin_oidc'
  | 'github';

const PROVIDER_SCOPES: Record<OAuthProvider, string> = {
  google: 'openid email profile',
  linkedin_oidc: 'openid profile email',
  github: 'read:user user:email',
};

export interface AuthContextType {
  user: AuthUser | null;
  session: Session | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;

  signIn: (
    email: string,
    password: string
  ) => Promise<{ error: AuthError | null }>;

  signUp: (
    email: string,
    password: string,
    metadata?: Record<string, any>
  ) => Promise<{
    error: AuthError | null;
    user: AuthUser | null;
  }>;

  signOut: () => Promise<void>;

  signInWithProvider: (
    provider: OAuthProvider
  ) => Promise<{ error: AuthError | null }>;

  resetPassword: (
    email: string
  ) => Promise<{ error: AuthError | null }>;

  updateProfile: (
    data: Partial<AuthUser> & { password?: string }
  ) => Promise<{ error: AuthError | null }>;

  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

interface AuthProviderProps {
  children: React.ReactNode;
  redirectTo?: string;
  onAuthStateChange?: (user: AuthUser | null) => void;
}

// =============================================
// 2. PROVIDER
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

  /**
   * IMPORTANT:
   * Keep one Supabase browser client instance.
   *
   * Creating a new client during every render can cause
   * effects/subscriptions to be recreated unnecessarily.
   */
  const supabase = useMemo(() => createClient(), []);

  /**
   * Prevent duplicate initialization.
   */
  const initializedRef = useRef(false);

  /**
   * Prevent duplicate redirects caused by auth events.
   */
  const redirectingRef = useRef(false);

  // =============================================
  // CHECK ADMIN STATUS
  // =============================================

  const checkAdminStatus = useCallback(
    async (authUser: AuthUser | null): Promise<boolean> => {
      if (!authUser) {
        return false;
      }

      let role =
        authUser.user_metadata?.role ||
        authUser.app_metadata?.role;

      // Prefer metadata when role already exists.
      if (!role) {
        try {
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', authUser.id)
            .maybeSingle();

          if (!error && profile) {
            role = profile.role;
          }
        } catch (error) {
          console.error(
            'Error fetching profile role:',
            error
          );
        }
      }

      return (
        role === 'admin' ||
        role === 'super_admin'
      );
    },
    [supabase]
  );

  // =============================================
  // CONVERT USER TO AUTH USER
  // =============================================

  const toAuthUser = useCallback(
    async (
      currentUser: User | null
    ): Promise<AuthUser | null> => {
      if (!currentUser) {
        return null;
      }

      let role =
        currentUser.user_metadata?.role ||
        currentUser.app_metadata?.role;

      if (!role) {
        try {
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', currentUser.id)
            .maybeSingle();

          if (!error && profile) {
            role = profile.role;
          }
        } catch (error) {
          console.error(
            'Error fetching profile role:',
            error
          );
        }
      }

      return {
        ...currentUser,

        user_metadata: {
          ...currentUser.user_metadata,

          full_name:
            currentUser.user_metadata?.full_name || '',

          avatar_url:
            currentUser.user_metadata?.avatar_url || '',

          username:
            currentUser.user_metadata?.username || '',

          role: role || '',
        },
      } as AuthUser;
    },
    [supabase]
  );

  // =============================================
  // APPLY SESSION
  // =============================================

  const applySession = useCallback(
    async (
      currentSession: Session | null,
      options?: {
        updateLoading?: boolean;
        notify?: boolean;
      }
    ) => {
      const updateLoading =
        options?.updateLoading ?? false;

      const notify =
        options?.notify ?? true;

      if (updateLoading) {
        setLoading(true);
      }

      try {
        if (!currentSession) {
          setSession(null);
          setUser(null);
          setIsAdmin(false);

          if (notify) {
            onAuthStateChange?.(null);
          }

          return;
        }

        setSession(currentSession);

        const authUser = await toAuthUser(
          currentSession.user
        );

        setUser(authUser);

        const adminStatus =
          await checkAdminStatus(authUser);

        setIsAdmin(adminStatus);

        if (notify) {
          onAuthStateChange?.(authUser);
        }
      } catch (error) {
        console.error(
          'Error applying authentication session:',
          error
        );
      } finally {
        if (updateLoading) {
          setLoading(false);
        }
      }
    },
    [
      toAuthUser,
      checkAdminStatus,
      onAuthStateChange,
    ]
  );

  // =============================================
  // REFRESH SESSION
  // =============================================

  const refreshSession = useCallback(async () => {
    try {
      const {
        data: { session: currentSession },
        error,
      } = await supabase.auth.getSession();

      if (error) {
        throw error;
      }

      await applySession(currentSession, {
        updateLoading: false,
        notify: true,
      });
    } catch (error) {
      console.error(
        'Error refreshing session:',
        error
      );
    }
  }, [supabase, applySession]);

  // =============================================
  // INITIAL AUTHENTICATION
  // =============================================

  useEffect(() => {
    if (initializedRef.current) {
      return;
    }

    initializedRef.current = true;

    let mounted = true;

    const initializeAuth = async () => {
      try {
        const {
          data: { session: initialSession },
          error,
        } = await supabase.auth.getSession();

        if (error) {
          throw error;
        }

        if (!mounted) {
          return;
        }

        await applySession(initialSession, {
          updateLoading: false,
          notify: true,
        });
      } catch (error) {
        console.error(
          'Error initializing authentication:',
          error
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    // =============================================
    // AUTH STATE LISTENER
    // =============================================

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        if (!mounted) {
          return;
        }

        /**
         * IMPORTANT:
         *
         * DO NOT call router.push() for SIGNED_IN here.
         *
         * Supabase may emit SIGNED_IN when a tab is
         * refocused. Treating that as a new login causes
         * unnecessary navigation/page refresh behavior.
         */

        switch (event) {
          // -----------------------------------------
          // SIGNED IN
          // -----------------------------------------

          case 'SIGNED_IN': {
            /**
             * Update authentication state only.
             *
             * Redirecting is handled by the explicit
             * signIn() function below.
             */
            void applySession(newSession, {
              updateLoading: false,
              notify: true,
            });

            break;
          }

          // -----------------------------------------
          // SIGNED OUT
          // -----------------------------------------

          case 'SIGNED_OUT': {
            setSession(null);
            setUser(null);
            setIsAdmin(false);

            onAuthStateChange?.(null);

            /**
             * Only redirect if we are not already
             * redirecting.
             */
            if (!redirectingRef.current) {
              redirectingRef.current = true;

              router.push('/');

              setTimeout(() => {
                redirectingRef.current = false;
              }, 500);
            }

            break;
          }

          // -----------------------------------------
          // TOKEN REFRESHED
          // -----------------------------------------

          case 'TOKEN_REFRESHED': {
            /**
             * Token refresh happens automatically.
             *
             * DO NOT:
             * - set loading to true
             * - router.push()
             * - reload the page
             *
             * Simply update the session.
             */
            if (newSession) {
              setSession(newSession);

              /**
               * Keep the existing user object when possible.
               * This prevents unnecessary UI remounts while
               * Supabase silently refreshes the token.
               */
              setUser((currentUser) => {
                if (!currentUser) {
                  return currentUser;
                }

                return {
                  ...currentUser,
                  ...newSession.user,
                } as AuthUser;
              });
            }

            break;
          }

          // -----------------------------------------
          // USER UPDATED
          // -----------------------------------------

          case 'USER_UPDATED': {
            void (async () => {
              const updatedAuthUser =
                await toAuthUser(
                  newSession?.user || null
                );

              if (!mounted) {
                return;
              }

              setSession(newSession);
              setUser(updatedAuthUser);

              const updatedAdminStatus =
                await checkAdminStatus(
                  updatedAuthUser
                );

              if (!mounted) {
                return;
              }

              setIsAdmin(updatedAdminStatus);

              onAuthStateChange?.(
                updatedAuthUser
              );
            })();

            break;
          }

          // -----------------------------------------
          // INITIAL SESSION
          // -----------------------------------------

          case 'INITIAL_SESSION': {
            /**
             * Initialization is already handled above
             * using getSession().
             *
             * Do nothing here to avoid duplicate work.
             */
            break;
          }

          default:
            break;
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [
    supabase,
    applySession,
    toAuthUser,
    checkAdminStatus,
    onAuthStateChange,
    router,
  ]);

  // =============================================
  // SIGN IN
  // =============================================

  const signIn = useCallback(
    async (
      email: string,
      password: string
    ) => {
      try {
        const {
          data,
          error,
        } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          return { error };
        }

        if (!data.session || !data.user) {
          return {
            error: null,
          };
        }

        // Update local auth state.
        await applySession(data.session, {
          updateLoading: false,
          notify: true,
        });

        /**
         * IMPORTANT:
         *
         * Redirect ONLY here because this is an
         * explicit user login action.
         */
        if (typeof window !== 'undefined') {
          const urlParams =
            new URLSearchParams(
              window.location.search
            );

          const redirectToParam =
            urlParams.get('redirect');

          const authUser =
            await toAuthUser(data.user);

          const adminStatus =
            await checkAdminStatus(authUser);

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
        return {
          error: error as AuthError,
        };
      }
    },
    [
      supabase,
      applySession,
      toAuthUser,
      checkAdminStatus,
      redirectTo,
      router,
    ]
  );

  // =============================================
  // SIGN UP
  // =============================================

  const signUp = useCallback(
    async (
      email: string,
      password: string,
      metadata?: Record<string, any>
    ) => {
      try {
        const {
          data,
          error,
        } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name:
                metadata?.full_name || '',

              username:
                metadata?.username || '',

              ...metadata,
            },
          },
        });

        if (error) {
          return {
            error,
            user: null,
          };
        }

        if (data.user) {
          const authUser =
            await toAuthUser(data.user);

          setUser(authUser);
          setSession(data.session);

          const adminStatus =
            await checkAdminStatus(authUser);

          setIsAdmin(adminStatus);

          onAuthStateChange?.(authUser);

          return {
            error: null,
            user: authUser,
          };
        }

        return {
          error: null,
          user: null,
        };
      } catch (error) {
        return {
          error: error as AuthError,
          user: null,
        };
      }
    },
    [
      supabase,
      toAuthUser,
      checkAdminStatus,
      onAuthStateChange,
    ]
  );

  // =============================================
  // SIGN OUT
  // =============================================

  const signOut = useCallback(async () => {
    try {
      const { error } =
        await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      setUser(null);
      setSession(null);
      setIsAdmin(false);

      onAuthStateChange?.(null);

      if (!redirectingRef.current) {
        redirectingRef.current = true;

        router.push('/');

        setTimeout(() => {
          redirectingRef.current = false;
        }, 500);
      }
    } catch (error) {
      console.error(
        'Error signing out:',
        error
      );
    }
  }, [
    supabase,
    onAuthStateChange,
    router,
  ]);

  // =============================================
  // OAUTH SIGN IN
  // =============================================

  const signInWithProvider = useCallback(
    async (
      provider: OAuthProvider
    ): Promise<{ error: AuthError | null }> => {
      try {
        // Guard: only allow providers we have explicitly
        // whitelisted. Protects against accidental future
        // misuse of this function with an arbitrary string.
        const scopes = PROVIDER_SCOPES[provider];

        if (!scopes) {
          return {
            error: new AuthError(
              `Unsupported OAuth provider: ${provider}`,
              undefined,
              'unsupported_provider'
            ),
          };
        }

        // Ensure we have an origin. This function is
        // client-only; the guard is defensive.
        if (
          typeof window === 'undefined' ||
          !window.location?.origin
        ) {
          return {
            error: new AuthError(
              'OAuth sign-in is only available in the browser.',
              undefined,
              'no_browser_origin'
            ),
          };
        }

        const { error } =
          await supabase.auth.signInWithOAuth({
            provider,
            options: {
              // NOTE:
              // The browser leaves this page when the
              // redirect to the provider starts. On return,
              // /auth/callback performs the code exchange
              // and sends the user to /dashboard (or /admin).
              // We therefore do NOT router.push() here.
              redirectTo:
                `${window.location.origin}/auth/callback`,
              scopes,
              // Prompt for account selection every time.
              // Prevents silently reusing the last Google
              // session, which is what most users expect
              // when they explicitly click "Continue with".
              queryParams: {
                prompt: 'select_account',
              },
            },
          });

        if (error) {
          // Do not throw — the UI needs to display the
          // message. Swallowing or throwing here would
          // make brief §8 (understandable error messages)
          // impossible to satisfy.
          return { error };
        }

        // The redirect is now in flight. Return success;
        // the page will unload momentarily.
        return { error: null };
      } catch (error) {
        console.error(
          `[auth] OAuth initiation failed for ${provider}:`,
          error
        );

        // Normalize unknown throws into an AuthError so
        // callers only ever see one error shape.
        if (error instanceof AuthError) {
          return { error };
        }

        return {
          error: new AuthError(
            'Could not start sign-in. Please try again.',
            undefined,
            'oauth_init_failed'
          ),
        };
      }
    },
    [supabase]
  );

  // =============================================
  // RESET PASSWORD
  // =============================================

  const resetPassword = useCallback(
    async (email: string) => {
      try {
        const { error } =
          await supabase.auth.resetPasswordForEmail(
            email,
            {
              redirectTo:
                `${window.location.origin}/auth/reset-password`,
            }
          );

        return { error };
      } catch (error) {
        return {
          error: error as AuthError,
        };
      }
    },
    [supabase]
  );

  // =============================================
  // UPDATE PROFILE
  // =============================================

  const updateProfile = useCallback(
    async (
      data: Partial<AuthUser> & {
        password?: string;
      }
    ) => {
      try {
        const {
          password,
          ...profileData
        } = data;

        const updateData: any = {
          data:
            profileData.user_metadata || {},
        };

        if (profileData.email) {
          updateData.email =
            profileData.email;
        }

        if (profileData.phone) {
          updateData.phone =
            profileData.phone;
        }

        if (
          password &&
          password.trim() !== ''
        ) {
          updateData.password = password;
        }

        const { error } =
          await supabase.auth.updateUser(
            updateData
          );

        if (error) {
          return { error };
        }

        await refreshSession();

        return {
          error: null,
        };
      } catch (error) {
        return {
          error: error as AuthError,
        };
      }
    },
    [supabase, refreshSession]
  );

  // =============================================
  // CONTEXT VALUE
  // =============================================

  const value = useMemo<AuthContextType>(
    () => ({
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
    }),
    [
      user,
      session,
      loading,
      isAdmin,
      signIn,
      signUp,
      signOut,
      signInWithProvider,
      resetPassword,
      updateProfile,
      refreshSession,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// =============================================
// 3. AUTH HOOK
// =============================================

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error(
      'useAuth must be used within an AuthProvider'
    );
  }

  return context;
};

// =============================================
// 4. AUTH LOADING SCREEN
// =============================================

export const AuthLoadingScreen = () => (
  <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
    {/* Ambient background */}
    <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary/20 rounded-full blur-3xl pointer-events-none" />

    <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />

    {/* Glass card */}
    <div className="relative z-10 p-8 rounded-3xl border border-white/20 dark:border-white/10 bg-card/75 dark:bg-slate-900/80 backdrop-blur-2xl shadow-2xl shadow-black/20 text-center space-y-4 max-w-xs w-full mx-4 animate-in fade-in-0 zoom-in-95 duration-300">
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent rounded-3xl pointer-events-none" />

      <div className="relative w-14 h-14 mx-auto flex items-center justify-center rounded-2xl bg-primary/15 border border-primary/30 shadow-[0_0_20px_rgba(var(--primary-rgb),0.3)]">
        <Loader2 className="h-6 w-6 text-primary animate-spin" />
      </div>

      <div className="space-y-1 relative z-10">
        <h3 className="font-semibold text-base text-foreground tracking-tight">
          Verifying Session
        </h3>

        <p className="text-xs text-muted-foreground font-medium">
          Securing your workspace...
        </p>
      </div>
    </div>
  </div>
);

// =============================================
// 5. WITH AUTH HOC
// =============================================

export const withAuth = <P extends object>(
  Component: React.ComponentType<P>,
  options?: {
    redirectTo?: string;
    requireAdmin?: boolean;
  }
) => {
  return function WithAuthComponent(
    props: P
  ) {
    const {
      user,
      loading,
      isAuthenticated,
      isAdmin,
    } = useAuth();

    const router = useRouter();

    const redirectTo =
      options?.redirectTo || '/sign-in';

    useEffect(() => {
      if (loading) {
        return;
      }

      if (!isAuthenticated) {
        router.push(redirectTo);
        return;
      }

      if (
        options?.requireAdmin &&
        !isAdmin
      ) {
        router.push('/');
      }
    }, [
      loading,
      isAuthenticated,
      isAdmin,
      router,
      redirectTo,
      options?.requireAdmin,
    ]);

    if (loading) {
      return <AuthLoadingScreen />;
    }

    if (
      !isAuthenticated ||
      (options?.requireAdmin && !isAdmin)
    ) {
      return null;
    }

    return <Component {...props} />;
  };
};

// =============================================
// 6. REQUIRE AUTH
// =============================================

export const useRequireAuth = (
  redirectTo?: string
) => {
  const {
    user,
    loading,
    isAuthenticated,
  } = useAuth();

  const router = useRouter();

  useEffect(() => {
    if (
      !loading &&
      !isAuthenticated
    ) {
      router.push(
        redirectTo || '/sign-in'
      );
    }
  }, [
    loading,
    isAuthenticated,
    router,
    redirectTo,
  ]);

  return {
    user,
    loading,
    isAuthenticated,
  };
};

// =============================================
// 7. REQUIRE ADMIN
// =============================================

export const useRequireAdmin = (
  redirectTo?: string
) => {
  const {
    user,
    loading,
    isAuthenticated,
    isAdmin,
  } = useAuth();

  const router = useRouter();

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!isAuthenticated) {
      router.push(
        redirectTo || '/sign-in'
      );
      return;
    }

    if (!isAdmin) {
      router.push('/');
    }
  }, [
    loading,
    isAuthenticated,
    isAdmin,
    router,
    redirectTo,
  ]);

  return {
    user,
    loading,
    isAuthenticated,
    isAdmin,
  };
};

export default AuthProvider;
