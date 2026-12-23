
import {
    useCallback,
    useEffect,
    useState,
    type ReactNode,
  } from "react";
  import { getCurrentUser, type AuthUser } from "../services/api";
  import { AuthContext, TOKEN_KEY } from "./auth-context";
  
  export function AuthProvider({
    children,
  }: {
    children: ReactNode;
  }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);
  
    const logout = useCallback(() => {
      sessionStorage.removeItem(TOKEN_KEY);
      setUser(null);
    }, []);
  
    const loginWithToken = useCallback(async (token: string) => {
      const result = await getCurrentUser(token);
  
      if (!result.success || !result.data?.user) {
        throw new Error("Unable to verify your login session.");
      }
  
      sessionStorage.setItem(TOKEN_KEY, token);
      setUser(result.data.user);
    }, []);
  
    useEffect(() => {
      let cancelled = false;
  
      async function restoreSession() {
        const token = sessionStorage.getItem(TOKEN_KEY);
  
        if (!token) {
          if (!cancelled) {
            setIsLoading(false);
          }
          return;
        }
  
        try {
          const result = await getCurrentUser(token);
  
          if (!result.success || !result.data?.user) {
            throw new Error("Session is invalid.");
          }
  
          if (!cancelled) {
            setUser(result.data.user);
          }
        } catch {
          sessionStorage.removeItem(TOKEN_KEY);
  
          if (!cancelled) {
            setUser(null);
          }
        } finally {
          if (!cancelled) {
            setIsLoading(false);
          }
        }
      }
  
      void restoreSession();
  
      return () => {
        cancelled = true;
      };
    }, []);
  
    return (
      <AuthContext.Provider
        value={{
          user,
          isAuthenticated: user !== null,
          isLoading,
          loginWithToken,
          logout,
        }}
      >
        {children}
      </AuthContext.Provider>
    );
  }
  