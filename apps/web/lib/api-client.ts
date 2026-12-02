import { z } from "zod";

const apiUrl =
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:4000/api/v1";

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem("codequest_access_token");
}

async function request<T>(
  path: string,
  options: RequestInit,
  schema: z.ZodType<T>,
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (options.body !== undefined) headers.set("Content-Type", "application/json");
  const token = getToken();
  if (token !== null) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers,
    credentials: "include",
    cache: "no-store",
  });

  if (response.status === 204) return undefined as T;
  const data: unknown = await response.json();
  if (!response.ok) {
    const body = data as { error?: { code?: string; message?: string } };
    throw new ApiClientError(
      body.error?.message ?? "Request failed",
      response.status,
      body.error?.code,
    );
  }
  return schema.parse(data);
}

export const emptyResponseSchema = z.undefined();

export const apiClient = {
  get<T>(path: string, schema: z.ZodType<T>) {
    return request(path, { method: "GET" }, schema);
  },
  post<T>(path: string, body: unknown, schema: z.ZodType<T>) {
    return request(path, { method: "POST", body: JSON.stringify(body) }, schema);
  },
  patch<T>(path: string, body: unknown, schema: z.ZodType<T>) {
    return request(path, { method: "PATCH", body: JSON.stringify(body) }, schema);
  },
  delete<T>(path: string, schema: z.ZodType<T>) {
    return request(path, { method: "DELETE" }, schema);
  },
};

export function getApiErrorMessage(error: unknown): string {
  return error instanceof ApiClientError
    ? error.message
    : "Bir sorun oluştu. Lütfen tekrar dene.";
}