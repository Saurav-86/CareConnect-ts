import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiRequest } from "./client";
import { memoryStorage } from "../../test/memoryStorage";

beforeEach(() => {
  memoryStorage.clear();
  vi.stubGlobal("localStorage", memoryStorage);
});

afterEach(() => {
  memoryStorage.clear();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("apiRequest", () => {
  it("clears the stored session when the backend responds with 401", async () => {
    vi.stubEnv("VITE_API_URL", "http://localhost:4000/api/v1");
    localStorage.setItem("careconnect.token", "expired-token");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: { code: "UNAUTHORIZED", message: "Invalid token" } }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      }),
    ));

    await expect(apiRequest("/auth/me")).rejects.toMatchObject({
      status: 401,
      code: "UNAUTHORIZED",
    });
    expect(localStorage.getItem("careconnect.token")).toBeNull();
  });
});
