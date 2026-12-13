import { NextResponse } from "next/server";
import { sendAppEmail, sendOfficeNotice } from "@/lib/email/send";
import { createServiceClient } from "@/lib/supabase/server";

type LeadBody = {
  type?: string;
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
  address?: string;
  state?: string;
  propertyType?: string;
  purchasePrice?: number;
  yearPlaced?: number;
  estimatedBenefit?: number;
};

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as LeadBody | null;
  const email = body?.email?.trim() ?? "";
  if (!email || !email.includes("@")) {
    return NextResponse.json({ ok: false, error: "A valid email is required." }, { status: 400 });
  }

  const type = body?.type?.trim() || "contact";
  let stored: "supabase" | "local" = "local";

  try {
    const supabase = createServiceClient();
    const { error } = await supabase.from("leads").insert({
      type,
      email,
      first_name: body?.name?.trim() || null,
      phone: body?.phone?.trim() || null,
      address: body?.address?.trim() || null,
      notes: body?.message?.trim() || null,
      status: "new",
    });
    if (error) throw error;

    if (type === "callback" && body?.name && body?.phone) {
      await supabase.from("callbacks").insert({
        name: body.name.trim(),
        email,
        phone: body.phone.trim(),
        status: "new",
      });
    }

    if (type === "waitlist" || type === "notify") {
      await supabase.from("waitlist").insert({
        email,
        state_code: (body?.state || "GA").slice(0, 2).toUpperCase(),
      });
    }

    if (type === "cost_seg" && body?.name && body?.phone) {
      await supabase.from("cost_seg_requests").insert({
        name: body.name.trim(),
        email,
        phone: body.phone.trim(),
        address: body?.address?.trim() || null,
        property_type: body?.propertyType || null,
        purchase_price: body?.purchasePrice ?? null,
        year_placed_in_service: body?.yearPlaced ?? null,
        estimated_benefit: body?.estimatedBenefit ?? null,
        status: "new",
      });
    }

    stored = "supabase";
  } catch {
    stored = "local";
  }

  const mailed = await sendAppEmail({
    to: email,
    subject: "HRTaxAppeal.com received your note",
    text: "We have your message. A person on the HRTaxAppeal.com desk will follow up if a reply is needed.\n\nHRTaxAppeal.com",
  });
  await sendOfficeNotice(
    `HRTaxAppeal ${type}: ${email}`,
    [body?.name, body?.phone, body?.address, body?.message].filter(Boolean).join("\n") || email,
  );

  return NextResponse.json({ ok: true, stored, emailed: mailed.ok });
}
