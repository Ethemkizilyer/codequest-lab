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
    accessToken?: string,
  ): Promise<T> {
    const response = await fetch(`${apiUrl}${path}`, {
      method: "GET",
      headers: createHeaders(accessToken),
      credentials: "include",
      cache: "no-store",
    });
    const data: unknown = await response.json();

    if (!response.ok) {
      throw data;
    }

    return schema.parse(data);
  },

  async post<T>(
    path: string,
    body: unknown,
    schema: z.ZodType<T>,
    accessToken?: string,
  ): Promise<T> {
    const response = await fetch(`${apiUrl}${path}`, {
      method: "POST",
      headers: createHeaders(accessToken),
      credentials: "include",
      body: JSON.stringify(body),
    });
    const data: unknown = await response.json();

    if (!response.ok) {
      throw data;
    }

    return schema.parse(data);
  },

  async patch<T>(
    path: string,
    body: unknown,
    schema: z.ZodType<T>,
    accessToken?: string,
  ): Promise<T> {
    return this.requestWithBody("PATCH", path, body, schema, accessToken);
  },

  async delete(path: string, accessToken?: string): Promise<void> {
    const response = await fetch(`${apiUrl}${path}`, {
      method: "DELETE",
      headers: createHeaders(accessToken),
      credentials: "include",
    });

    if (!response.ok) {
      throw await response.json();
    }
  },

  async requestWithBody<T>(
    method: "POST" | "PATCH",
    path: string,
    body: unknown,
    schema: z.ZodType<T>,
    accessToken?: string,
  ): Promise<T> {
    const response = await fetch(`${apiUrl}${path}`, {
      method,
      headers: createHeaders(accessToken),
      credentials: "include",
      body: JSON.stringify(body),
    });
    const data: unknown = await response.json();

    if (!response.ok) {
      throw data;
    }

    return schema.parse(data);
  },

  async postEmpty(
    path: string,
    accessToken?: string,
  ): Promise<void> {
    const response = await fetch(`${apiUrl}${path}`, {
      method: "POST",
      headers: createHeaders(accessToken),
      credentials: "include",
    });

    if (!response.ok) {
      throw await response.json();
    }
  },
};

const createHeaders = (accessToken?: string): HeadersInit => {
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };

  if (accessToken !== undefined) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  return headers;
};