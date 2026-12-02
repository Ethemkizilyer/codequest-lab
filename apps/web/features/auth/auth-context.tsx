"use client";

import type { LoginResponse } from "@codequest/shared";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  login as loginRequest,
  logout as logoutRequest,
  refreshAccessToken,
  type LoginInput,
} from "./auth.api";

type AuthContextValue = {
  accessToken: string | null;
  user: LoginResponse["data"]["user"] | null;
  isLoading: boolean;
  login: (input: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<
    LoginResponse["data"]["user"] | null
  >(null);
  const [isLoading, setIsLoading] = useState(true);

  const applySession = useCallback((response: LoginResponse) => {
    setAccessToken(response.data.accessToken);
    setUser(response.data.user);
  }, []);

  useEffect(() => {
    const restoreSession = async (): Promise<void> => {
      try {
        const response = await refreshAccessToken();
        applySession(response);
      } catch {
        setAccessToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    void restoreSession();
  }, [applySession]);

  const login = useCallback(
    async (input: LoginInput): Promise<void> => {
      const response = await loginRequest(input);
      applySession(response);
    },
    [applySession],
  );

  const logout = useCallback(async (): Promise<void> => {
    await logoutRequest(accessToken ?? undefined);
    setAccessToken(null);
    setUser(null);
  }, [accessToken]);

  const value = useMemo(
    () => ({
      accessToken,
      user,
      isLoading,
      login,
      logout,
    }),
    [accessToken, user, isLoading, login, logout],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (context === null) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
