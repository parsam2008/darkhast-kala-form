"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type AuthUser = { username: string; isAdmin?: boolean; id?: string };
type AuthStatus = "checking" | "authenticated" | "unauthenticated" | "error";

type AuthContextValue = {
  user: AuthUser | null;
  status: AuthStatus;
  error: string;
  setAuthenticatedUser: (user: AuthUser) => void;
  signOut: () => Promise<void>;
  loggingOut: boolean;
  logoutError: string;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("checking");
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      try {
        const response = await fetch("/api/auth", { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "بررسی وضعیت ورود ناموفق بود.");
        }

        const currentUser =
          typeof data.user?.username === "string"
            ? { username: data.user.username, isAdmin: data.user.isAdmin, id: data.user.id }
            : null;
        if (active) {
          setUser(currentUser);
          setStatus(currentUser ? "authenticated" : "unauthenticated");
          setError("");
        }
      } catch (error) {
        console.error("Could not check the current session:", error);
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : "بررسی وضعیت ورود ناموفق بود.",
          );
          setStatus("error");
        }
      }
    };

    checkSession();
    return () => {
      active = false;
    };
  }, []);

  const setAuthenticatedUser = (authenticatedUser: AuthUser) => {
    setUser(authenticatedUser);
    setStatus("authenticated");
    setError("");
  };

  const signOut = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError("");
    try {
      const response = await fetch("/api/auth", {
        method: "DELETE",
        redirect: "error",
      });
      if (!response.ok) throw new Error("Logout failed");
      setUser(null);
      setStatus("unauthenticated");
      setError("");
      window.location.replace("/");
    } catch {
      setLogoutError("خروج از حساب انجام نشد. دوباره تلاش کنید.");
      setLoggingOut(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, status, error, setAuthenticatedUser, signOut, loggingOut, logoutError }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthSession() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthSession must be used within AuthProvider");
  }
  return context;
}

