import type { Request, Response } from "express";
import { transporter } from "../config/mailer";
import { contactSchema } from "../validators/contactSchema";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function submitContact(req: Request, res: Response): Promise<void> {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid contact form submission",
      },
    });
    return;
  }

  const { name, email, message } = parsed.data;
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");

  try {
    await transporter.sendMail({
      to: process.env.ADMIN_CONTACT_EMAIL,
      from: `"CareConnect Contact Form" <${process.env.GMAIL_USER}>`,
      replyTo: email,
      subject: `CareConnect contact form: ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `<p><strong>Name:</strong> ${safeName}</p><p><strong>Email:</strong> ${safeEmail}</p><p><strong>Message:</strong><br>${safeMessage}</p>`,
    });
  } catch {
    console.error("Contact form email delivery failed.");
    res.status(502).json({
      error: {
        code: "EMAIL_SEND_FAILED",
        message: "Could not send your message right now, please try again later.",
      },
    });
    return;
  }

  res.status(200).json({ sent: true });
}
