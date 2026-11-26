import type { AuthError, Session } from "@supabase/supabase-js";
import * as Linking from "expo-linking";
import type { PropsWithChildren } from "react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { supabase } from "@/lib/supabase";

type AuthContextValue = {
  session: Session | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isProfileLoading: boolean;
  signIn: (
    email: string,
    password: string,
  ) => Promise<{ error: AuthError | null }>;
  signUp: (
    email: string,
    password: string,
    displayName: string,
  ) => Promise<{ error: AuthError | null; needsEmailVerification: boolean }>;
  signOut: () => Promise<void>;
  forgotPassword: (email: string) => Promise<{ error: AuthError | null }>;
  refreshProfile: () => Promise<void>;
};

type UserProfile = {
  id: string;
  display_name: string | null;
  created_at?: string;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isPddrofileLoading, setIsProfileLoading] = useState(false);

  const loadProfile = async (userId: string) => {
    setIsProfileLoading(true);

    const { data, error } = await supabase
      .from("profiles")
      .select("id, display_name, created_at")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      setIsProfileLoading(false);
      return;
    }

    setProfile(data ?? null);
    setIsProfileLoading(false);
  };

  const ensureProfile = async (
    userId: string,
    displayName: string | null,
    fallbackEmail?: string,
  ) => {
    const resolvedName =
      (displayName ?? "").trim() || fallbackEmail?.split("@")[0] || "Atleet";

    await supabase.from("profiles").upsert(
      {
        id: userId,
        display_name: resolvedName,
      },
      { onConflict: "id" },
    );
  };

  useEffect(() => {
    let isMounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!isMounted) {
        return;
      }

      setSession(data.session);

      if (data.session?.user?.id) {
        await loadProfile(data.session.user.id);
      } else {
        setProfile(null);
      }

      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      setSession(nextSession);

      if (nextSession?.user?.id) {
        await loadProfile(nextSession.user.id);
      } else {
        setProfile(null);
      }

      setIsLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      profile,
      isLoading,
      isProfileLoading,
      signIn: async (email: string, password: string) => {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        return { error };
      },
      signUp: async (email: string, password: string, displayName: string) => {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: displayName,
            },
          },
        });

        if (data.user?.id) {
          await ensureProfile(data.user.id, displayName, email);

          if (data.session?.user?.id) {
            await loadProfile(data.session.user.id);
          }
        }

        return {
          error,
          needsEmailVerification: !data.session,
        };
      },
      signOut: async () => {
        await supabase.auth.signOut();
        setProfile(null);
      },
      forgotPassword: async (email: string) => {
        const redirectTo = Linking.createURL("/login");
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo,
        });

        return { error };
      },
      refreshProfile: async () => {
        const userId = session?.user?.id;
        if (!userId) {
          setProfile(null);
          return;
        }

        await loadProfile(userId);
      },
    }),
    [isLoading, isProfileLoading, profile, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
