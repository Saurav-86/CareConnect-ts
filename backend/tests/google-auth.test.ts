import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

const mockEnv = vi.hoisted(() => ({
  googleClientId: "test-client-id" as string | undefined,
  jwtSecret: "test-secret",
  corsOrigin: "http://localhost:3000",
}));
const mockVerifyIdToken = vi.hoisted(() => vi.fn());

vi.mock("../src/lib/env", () => ({
  env: mockEnv,
}));

vi.mock("google-auth-library", () => ({
  OAuth2Client: vi.fn(function () {
    return { verifyIdToken: mockVerifyIdToken };
  }),
}));

import { createApp } from "../src/app";

const app = createApp();

describe("Google authentication", () => {
  beforeEach(() => {
    mockVerifyIdToken.mockReset();
    mockEnv.googleClientId = "test-client-id";
  });

  it("returns 401 for an invalid Google token", async () => {
    mockVerifyIdToken.mockRejectedValue(new Error("invalid signature"));

    const response = await request(app)
      .post("/api/v1/auth/google")
      .send({ idToken: "PASTE_TOKEN_HERE", role: "CUSTOMER" });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: {
        code: "INVALID_GOOGLE_TOKEN",
        message: "Google sign-in could not be verified",
      },
    });
  });

  it("returns 503 when the Google client ID is missing", async () => {
    mockEnv.googleClientId = undefined;

    const response = await request(app)
      .post("/api/v1/auth/google")
      .send({ idToken: "any-token", role: "CUSTOMER" });

    expect(response.status).toBe(503);
    expect(response.body).toEqual({
      error: {
        code: "GOOGLE_AUTH_NOT_CONFIGURED",
        message: "Google sign-in is not configured",
      },
    });
  });
});
