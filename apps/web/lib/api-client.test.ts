import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import {
  apiClient,
  ApiClientError,
  getApiErrorMessage,
} from "./api-client";

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

const schema = z.object({ data: z.string() });

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

afterEach(() => {
  mockFetch.mockReset();
});

describe("apiClient.get", () => {
  it("parses a successful response with the given schema", async () => {
    mockFetch.mockResolvedValueOnce(
      jsonResponse(200, { data: "hello" }),
    );

    const result = await apiClient.get("/things", schema);

    expect(result).toEqual({ data: "hello" });
    expect(mockFetch).toHaveBeenCalledWith(
      "http://127.0.0.1:4000/api/v1/things",
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("throws ApiClientError with the server message on error", async () => {
    mockFetch.mockResolvedValueOnce(
      jsonResponse(404, {
        error: { code: "NOT_FOUND", message: "Quest was not found" },
      }),
    );

    const promise = apiClient.get("/things", schema);

    await expect(promise).rejects.toBeInstanceOf(ApiClientError);
    await expect(promise).rejects.toMatchObject({
      status: 404,
      code: "NOT_FOUND",
      message: "Quest was not found",
    });
  });

  it("rejects when the response does not match the schema", async () => {
    mockFetch.mockResolvedValueOnce(
      jsonResponse(200, { unexpected: true }),
    );

    await expect(apiClient.get("/things", schema)).rejects.toThrow();
  });
});

describe("apiClient.post", () => {
  it("sends a JSON body and parses the response", async () => {
    mockFetch.mockResolvedValueOnce(
      jsonResponse(200, { data: "created" }),
    );

    const result = await apiClient.post(
      "/things",
      { name: "test" },
      schema,
    );

    expect(result).toEqual({ data: "created" });
    const [, options] = mockFetch.mock.calls[0] as [
      string,
      RequestInit,
    ];
    expect(options.method).toBe("POST");
    expect(options.body).toBe(JSON.stringify({ name: "test" }));
    expect(
      new Headers(options.headers).get("Content-Type"),
    ).toBe("application/json");
  });
});

describe("getApiErrorMessage", () => {
  it("returns the ApiClientError message", () => {
    expect(
      getApiErrorMessage(new ApiClientError("Boom", 500)),
    ).toBe("Boom");
  });

  it("returns a fallback message for unknown errors", () => {
    expect(getApiErrorMessage(new Error("x"))).toBe(
      "Bir sorun oluştu. Lütfen tekrar dene.",
    );
    expect(getApiErrorMessage("oops")).toBe(
      "Bir sorun oluştu. Lütfen tekrar dene.",
    );
  });
});
