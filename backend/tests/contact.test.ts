import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

const mockSendMail = vi.hoisted(() => vi.fn());
const mockLogger = vi.hoisted(() => vi.fn());

vi.mock("../src/config/mailer", () => ({
  transporter: { sendMail: mockSendMail },
}));

import { createApp } from "../src/app";

const app = createApp();
const validContact = {
  name: "Anita Shrestha",
  email: "anita@example.com",
  message: "I would like to know more about caregiver verification.",
};
let testIp = 10;

function contactRequest(body: Record<string, unknown>, ip = `198.51.100.${testIp}`) {
  return request(app).post("/api/v1/contact").set("X-Forwarded-For", ip).send(body);
}

describe("Contact form", () => {
  beforeEach(() => {
    testIp++;
    app.set("trust proxy", true);
    mockSendMail.mockReset();
    mockSendMail.mockResolvedValue({ messageId: "test-message" });
    mockLogger.mockReset();
    vi.spyOn(console, "error").mockImplementation(mockLogger);
    process.env.GMAIL_USER = "careconnect@example.com";
    process.env.ADMIN_CONTACT_EMAIL = "support@example.com";
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("validates the submitted contact fields", async () => {
    const response = await contactRequest({ ...validContact, email: "invalid" });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(response.body.error.message).toMatch(/valid email/i);
    expect(mockSendMail).not.toHaveBeenCalled();
  });

  it("emails the admin with the visitor as reply-to", async () => {
    const response = await contactRequest({ ...validContact, message: "<hello>\nThanks!" });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ sent: true });
    expect(mockSendMail).toHaveBeenCalledWith({
      to: "support@example.com",
      from: '"CareConnect Contact Form" <careconnect@example.com>',
      replyTo: "anita@example.com",
      subject: "CareConnect contact form: Anita Shrestha",
      text: "Name: Anita Shrestha\nEmail: anita@example.com\n\nMessage:\n<hello>\nThanks!",
      html: "<p><strong>Name:</strong> Anita Shrestha</p><p><strong>Email:</strong> anita@example.com</p><p><strong>Message:</strong><br>&lt;hello&gt;<br>Thanks!</p>",
    });
  });

  it("returns a generic 502 and logs no mail error details if delivery fails", async () => {
    mockSendMail.mockRejectedValue(new Error("sensitive smtp failure"));

    const response = await contactRequest(validContact);

    expect(response.status).toBe(502);
    expect(response.body).toEqual({
      error: {
        code: "EMAIL_SEND_FAILED",
        message: "Could not send your message right now, please try again later.",
      },
    });
    expect(mockLogger).toHaveBeenCalledWith("Contact form email delivery failed.");
  });

  it("limits the public contact route to five requests per window per IP", async () => {
    const responses = await Promise.all(
      Array.from({ length: 6 }, () => contactRequest(validContact)),
    );

    expect(responses.filter((response) => response.status === 429)).toHaveLength(1);
  });
});
