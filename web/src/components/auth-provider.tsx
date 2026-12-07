"use client";

import { authClient } from "@/lib/auth-client";

type Session = NonNullable<ReturnType<typeof authClient.useSession>["data"]>;

/**
 * Reusable hook to access the current authenticated user and session.
 * Wraps Better Auth's useSession with sign-in, sign-up, sign-out,
 * verification, and password-reset helpers.
 *
 * The JWT token (issued by the Better Auth JWT Plugin) is available via
 * `session.token` for communicating with the Express backend.
 */
export function useAuth() {
  const session = authClient.useSession();

  const signIn = async (email: string, password: string) => {
    return await authClient.signIn.email({ email, password });
  };

  const signUp = async (name: string, email: string, password: string) => {
    return await authClient.signUp.email({ name, email, password });
  };

  const signOut = async () => {
    await authClient.signOut();
  };

  const sendVerificationEmail = async (email: string) => {
    return await authClient.sendVerificationEmail({ email });
  };

  const sendResetPassword = async (email: string) => {
    return await authClient.requestPasswordReset({ email });
  };

  const resetPassword = async (token: string, newPassword: string) => {
    return await authClient.resetPassword({ newPassword, token });
  };

  /**
   * Returns the current JWT token issued by the Better Auth JWT Plugin,
   * for use in Authorization: Bearer <token> headers when calling the
   * Express backend. Returns null when unauthenticated.
   */
  const getJwtToken = (): string | null => {
    return (session.data as { token?: string } | null)?.token ?? null;
  };

  return {
    user: session.data?.user ?? null,
    session: session.data ?? null,
    jwtToken: getJwtToken(),
    isPending: session.isPending,
    isAuthenticated: !!session.data?.user,
    signIn,
    signUp,
    signOut,
    sendVerificationEmail,
    sendResetPassword,
    resetPassword,
    refetch: session.refetch,
  };
}
