"use client";

import {
  authResponseSchema,
  type AuthResponse,
  type LoginUserInput,
  type PublicUser,
} from "@codequest/shared";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { apiClient, emptyResponseSchema } from "../../lib/api-client";

const TOKEN_KEY = "codequest_access_token";

type AuthContextValue = {
  accessToken: string | null;
  user: PublicUser | null;
  isLoading: boolean;
  login: (input: LoginUserInput) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const applySession = useCallback((response: AuthResponse) => {
    sessionStorage.setItem(TOKEN_KEY, response.data.accessToken);
    setAccessToken(response.data.accessToken);
    setUser(response.data.user);
  }, []);

  useEffect(() => {
    apiClient
      .post("/auth/refresh", {}, authResponseSchema)
      .then(applySession)
      .catch(() => {
        sessionStorage.removeItem(TOKEN_KEY);
        setAccessToken(null);
        setUser(null);
      })
      .finally(() => setIsLoading(false));
  }, [applySession]);

  const login = useCallback(async (input: LoginUserInput) => {
    applySession(await apiClient.post("/auth/login", input, authResponseSchema));
  }, [applySession]);

  const logout = useCallback(async () => {
    try {
      await apiClient.post("/auth/logout", {}, emptyResponseSchema);
    } finally {
      sessionStorage.removeItem(TOKEN_KEY);
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ accessToken, user, isLoading, login, logout }),
    [accessToken, user, isLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === null) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
