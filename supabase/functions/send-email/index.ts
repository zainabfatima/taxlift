import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

function authorized(request: Request) {
  const expected = Deno.env.get("MAIL_INVOKE_SECRET") ?? "";
  const provided = request.headers.get("x-mail-secret") ?? "";
  return Boolean(expected && provided === expected);
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return Response.json({ error: "POST only" }, { status: 405 });
  if (!authorized(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null) as { to?: string; subject?: string; text?: string; html?: string } | null;
  const to = body?.to?.trim() ?? "";
  const subject = body?.subject?.trim() ?? "";
  const text = body?.text?.trim() ?? "";
  if (!to || !subject || !text) {
    return Response.json({ error: "to, subject, and text are required" }, { status: 400 });
  }

  const user = (Deno.env.get("GMAIL_USER") ?? "").trim();
  const password = (Deno.env.get("GMAIL_APP_PASSWORD") ?? "").replace(/\s+/g, "");
  if (!user || !password) return Response.json({ error: "Gmail is not configured" }, { status: 500 });

  const client = new SMTPClient({
    connection: {
      hostname: "smtp.gmail.com",
      port: 465,
      tls: true,
      auth: { username: user, password },
    },
  });

  try {
    await client.send({
      from: `HRTaxAppeal.com <${user}>`,
      to,
      subject,
      content: text,
      html: body?.html,
    });
    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Send failed";
    return Response.json({ ok: false, error: message }, { status: 502 });
  } finally {
    try {
      await client.close();
    } catch {
      // The message was already accepted, or the error above is the one to return.
    }
  }
});
