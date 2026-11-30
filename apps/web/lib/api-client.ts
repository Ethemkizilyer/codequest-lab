import { z } from "zod";
const apiUrl =
  process.env.NEXT_PUBLIC_API_URL ??
  "http://127.0.0.1:4000/api/v1";

export type ApiError = {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export const apiClient = {
  async get<T>(
    path: string,
    schema: z.ZodType<T>,
  ): Promise<T> {
    const response = await fetch(`${apiUrl}${path}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });
 
    const data: unknown = await response.json();
 
    if (!response.ok) {
      throw data;
    }
 
    return schema.parse(data);
  },
};

const createHeaders = (
  accessToken?: string,
): HeadersInit => {
  const headers: HeadersInit = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };

  if (accessToken !== undefined) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  return headers;
};

const parseResponse = async <T>(
  response: Response,
): Promise<T> => {
  const data: unknown = await response.json();

  if (!response.ok) {
    throw data as ApiError;
  }

  return data as T;
};