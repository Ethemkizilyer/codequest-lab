import {
  loginResponseSchema,
  type LoginResponse,
} from "@codequest/shared";
import { apiClient } from "../../lib/api-client";

export type LoginInput = {
  email: string;
  password: string;
};

export const login = (
  input: LoginInput,
): Promise<LoginResponse> => {
  return apiClient.post(
    "/auth/login",
    input,
    loginResponseSchema,
  );
};

export const refreshAccessToken = (): Promise<LoginResponse> => {
  return apiClient.post(
    "/auth/refresh",
    undefined,
    loginResponseSchema,
  );
};

export const logout = (accessToken?: string): Promise<void> => {
  return apiClient.postEmpty("/auth/logout", accessToken);
};
