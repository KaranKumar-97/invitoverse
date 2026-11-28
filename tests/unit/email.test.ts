// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

const sendMail = vi.fn(async (_message: Record<string, unknown>) => ({}));
const createTransport = vi.fn((_options: Record<string, unknown>) => ({ sendMail }));
vi.mock("nodemailer", () => ({ createTransport }));
vi.mock("server-only", () => ({}));

import { emailConfigured, magicLinkEmail, sendEmail } from "@/server/integrations/email";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("email", () => {
  it("sends over SMTP when SMTP is set, even if Resend is too", async () => {
    vi.stubEnv("SMTP_USER", "app@example.com");
    vi.stubEnv("SMTP_PASSWORD", "abcd efgh ijkl mnop");
    vi.stubEnv("AUTH_RESEND_KEY", "re_unused");
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    await sendEmail({ to: "guest@example.org", subject: "Hi", text: "Hello" });
    expect(createTransport.mock.calls[0]![0]).toMatchObject({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: "app@example.com", pass: "abcdefghijklmnop" },
    });
    expect(sendMail.mock.calls[0]![0]).toMatchObject({
      to: "guest@example.org",
      from: { address: "app@example.com" },
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("reports whether any provider is configured", () => {
    vi.stubEnv("SMTP_USER", "");
    vi.stubEnv("SMTP_PASSWORD", "");
    vi.stubEnv("AUTH_RESEND_KEY", "");
    expect(emailConfigured()).toBe(false);
    vi.stubEnv("AUTH_RESEND_KEY", "re_x");
    expect(emailConfigured()).toBe(true);
  });

  it("puts the sign-in link in both versions of the email, escaped in HTML", () => {
    const url = "https://x.test/api/auth/callback/resend?token=a&email=b";
    const m = magicLinkEmail("a@b.c", url);
    expect(m.text).toContain(url);
    expect(m.html).toContain("token=a&amp;email=b");
  });
});
