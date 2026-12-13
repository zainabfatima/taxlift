import "server-only";

import { sendSmtpMail } from "@/lib/email/smtp";

type Mail = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

export async function sendAppEmail(mail: Mail) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const secret = process.env.MAIL_INVOKE_SECRET;
  if (url && key && secret) {
    try {
      const response = await fetch(`${url.replace(/\/$/, "")}/functions/v1/send-email`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          apikey: key,
          "content-type": "application/json",
          "x-mail-secret": secret,
        },
        body: JSON.stringify(mail),
      });
      if (response.ok) return { ok: true as const, via: "edge" as const };
      if (response.status !== 404) {
        const body = await response.json().catch(() => ({}));
        const error = typeof body.error === "string" ? body.error : `Mail function returned ${response.status}`;
        try {
          await sendSmtpMail(mail);
          return { ok: true as const, via: "smtp" as const };
        } catch {
          return { ok: false as const, error };
        }
      }
    } catch {
      // The function is unreachable. The mailbox can still send directly.
    }
  }

  try {
    await sendSmtpMail(mail);
    return { ok: true as const, via: "smtp" as const };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Email was not sent";
    return { ok: false as const, error: message };
  }
}

export async function sendOfficeNotice(subject: string, text: string) {
  const inbox = process.env.GMAIL_USER?.trim();
  if (!inbox) return { ok: false as const, error: "Gmail is not configured" };
  return sendAppEmail({ to: inbox, subject, text });
}
