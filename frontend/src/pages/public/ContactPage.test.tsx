import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ContactPage from "./ContactPage";
import { sendContactMessage } from "../../lib/api/pages";
import { ApiError } from "../../lib/api/client";

vi.mock("../../lib/api/pages", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../lib/api/pages")>();
  return { ...actual, sendContactMessage: vi.fn() };
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("ContactPage", () => {
  it("submits the subject with the message and shows success", async () => {
    vi.mocked(sendContactMessage).mockResolvedValue({ accepted: true });
    const user = userEvent.setup();
    render(<ContactPage />);

    await user.type(screen.getByLabelText("Full name"), "Anita Shrestha");
    await user.type(screen.getByLabelText("Email address"), "anita@example.com");
    await user.type(screen.getByLabelText("Subject"), "Account help");
    await user.type(screen.getByLabelText("Message"), "I need help with my account.");
    await user.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Your message has been sent.");
    expect(sendContactMessage).toHaveBeenCalledWith({
      name: "Anita Shrestha",
      email: "anita@example.com",
      message: "Subject: Account help\n\nI need help with my account.",
    });
  });

  it("shows a server error without hiding the form", async () => {
    vi.mocked(sendContactMessage).mockRejectedValue(new ApiError(400, "VALIDATION_ERROR", "Invalid request"));
    const user = userEvent.setup();
    render(<ContactPage />);

    await user.type(screen.getByLabelText("Full name"), "Anita Shrestha");
    await user.type(screen.getByLabelText("Email address"), "anita@example.com");
    await user.type(screen.getByLabelText("Subject"), "Account help");
    await user.type(screen.getByLabelText("Message"), "Please help.");
    await user.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid request");
    expect(screen.getByLabelText("Message")).toBeInTheDocument();
  });
});
