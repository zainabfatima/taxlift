import { createClient } from "https://esm.sh/@supabase/supabase-js@2.120.0";
import { readUnseenGmail } from "../_shared/gmail.ts";

function authorized(request: Request) {
  const expected = Deno.env.get("MAIL_INVOKE_SECRET") ?? "";
  const provided = request.headers.get("x-mail-secret") ?? "";
  return Boolean(expected && provided === expected);
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return Response.json({ error: "POST only" }, { status: 405 });
  if (!authorized(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const url = Deno.env.get("SUPABASE_URL") ?? "";
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!url || !key) return Response.json({ error: "Supabase credentials missing" }, { status: 500 });

  try {
    const messages = await readUnseenGmail();
    const supabase = createClient(url, key, { auth: { persistSession: false } });
    let stored = 0;
    for (const message of messages) {
      const { error } = await supabase.from("inbound_emails").insert({
        message_id: message.messageId,
        from_email: message.fromEmail,
        subject: message.subject,
        body_text: message.bodyText,
        received_at: message.receivedAt,
      });
      if (!error) stored += 1;
    }
    return Response.json({ ok: true, fetched: messages.length, stored });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Receive failed";
    return Response.json({ ok: false, error: message }, { status: 502 });
  }
});
