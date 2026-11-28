import "server-only";
import { BRAND } from "@/lib/brand";

/**
 * Transactional email (magic links and the contact form). SMTP (e.g. Gmail with an app password)
 * is used when SMTP_USER and SMTP_PASSWORD are set; otherwise the Resend REST API (no SDK) when
 * AUTH_RESEND_KEY is set. In development with neither, the message is printed to the console.
 */
export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
};

export function smtpConfigured() {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASSWORD);
}

export function emailConfigured() {
  return smtpConfigured() || Boolean(process.env.AUTH_RESEND_KEY);
}

async function sendViaSmtp(msg: EmailMessage) {
  // Loaded on demand: only server code that actually sends mail needs it.
  const { createTransport } = await import("nodemailer");
  const user = process.env.SMTP_USER!;
  const port = Number(process.env.SMTP_PORT ?? 465);
  const transport = createTransport({
    host: process.env.SMTP_HOST ?? "smtp.gmail.com",
    port,
    secure: port === 465,
    // Google shows app passwords in groups of four; spaces are not part of the password.
    auth: { user, pass: process.env.SMTP_PASSWORD!.replace(/\s+/g, "") },
    connectionTimeout: 8000,
    socketTimeout: 10000,
  });
  await transport.sendMail({
    // Gmail only sends as the signed-in account, so the address is always SMTP_USER.
    from: { name: BRAND.name, address: user },
    to: msg.to,
    subject: msg.subject,
    text: msg.text,
    html: msg.html,
    replyTo: msg.replyTo,
  });
}

export async function sendEmail(msg: EmailMessage): Promise<void> {
  if (smtpConfigured()) return sendViaSmtp(msg);
  const key = process.env.AUTH_RESEND_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") throw new Error("Email is not configured");
    console.info(`\n[email] To: ${msg.to}\nSubject: ${msg.subject}\n\n${msg.text}\n`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? `${BRAND.name} <onboarding@resend.dev>`,
      to: [msg.to],
      subject: msg.subject,
      text: msg.text,
      ...(msg.html ? { html: msg.html } : {}),
      ...(msg.replyTo ? { reply_to: msg.replyTo } : {}),
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Resend responded ${res.status}`);
}

/** The sign-in email sent over SMTP (Resend uses Auth.js's built-in template). */
export function magicLinkEmail(to: string, url: string): EmailMessage {
  const href = url.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  return {
    to,
    subject: `Sign in to ${BRAND.name}`,
    text: `Sign in to ${BRAND.name}:\n${url}\n\nThis link expires in 10 minutes and can be used once. If you didn't ask for it, ignore this email.`,
    html: `<div style="font-family:Georgia,serif;max-width:420px;margin:0 auto;padding:24px;color:#17130f"><h1 style="font-size:22px">${BRAND.name}</h1><p>Tap the button to sign in.</p><p><a href="${href}" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#17130f;color:#fbf8f3;text-decoration:none">Sign in</a></p><p style="font-size:13px;color:#736b62">The link expires in 10 minutes and can be used once. If you didn't ask for it, ignore this email.</p></div>`,
  };
}
