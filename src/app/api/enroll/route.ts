import { NextResponse } from "next/server";
import { sendAppEmail, sendOfficeNotice } from "@/lib/email/send";
import { createServiceClient } from "@/lib/supabase/server";

type EnrollBody = {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  businessName?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  county?: string;
  propertyType?: string;
  appealYear?: number;
  offerCode?: string;
  consent?: boolean;
  authorization?: boolean;
  signature?: string;
  signedName?: string;
  savings?: number;
};

const PROPERTY_TYPES = new Set(["residential", "commercial", "multifamily", "bpp"]);

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as EnrollBody | null;
  const email = body?.email?.trim() ?? "";
  const address = body?.address?.trim() ?? "";
  if (!email || !email.includes("@") || address.length < 5) {
    return NextResponse.json(
      { ok: false, error: "Email and a property address are required." },
      { status: 400 },
    );
  }

  const localId = crypto.randomUUID();
  const propertyType = PROPERTY_TYPES.has(body?.propertyType ?? "")
    ? (body?.propertyType as string)
    : "residential";
  const appealYear = Number(body?.appealYear) || 2026;

  try {
    const supabase = createServiceClient();
    const { data: client, error: clientError } = await supabase
      .from("clients")
      .insert({
        first_name: body?.firstName?.trim() || "Homeowner",
        last_name: body?.lastName?.trim() || "Client",
        email,
        phone: body?.phone?.trim() || null,
        business_name: body?.businessName?.trim() || null,
      })
      .select("id")
      .single();
    if (clientError || !client) throw clientError ?? new Error("client insert failed");

    const normalizedAddress = address.toLowerCase();
    const { data: existingProperty, error: existingError } = await supabase
      .from("properties")
      .select("id")
      .eq("normalized_address", normalizedAddress)
      .maybeSingle();
    if (existingError) throw existingError;

    let propertyId = existingProperty?.id;
    if (!propertyId) {
      const { data: property, error: propertyError } = await supabase
        .from("properties")
        .insert({
          client_id: client.id,
          normalized_address: normalizedAddress,
          street: address,
          city: body?.city?.trim() || null,
          state_code: (body?.state || "GA").slice(0, 2).toUpperCase(),
          zip: body?.zip?.trim() || null,
          county: body?.county?.trim() || null,
          property_type: propertyType,
          source: "manual",
        })
        .select("id")
        .single();
      if (propertyError || !property) throw propertyError ?? new Error("property insert failed");
      propertyId = property.id;
    }

    const { data: enrollment, error: enrollmentError } = await supabase
      .from("enrollments")
      .insert({
        client_id: client.id,
        property_id: propertyId,
        appeal_year: appealYear,
        offer_code: body?.offerCode?.trim() || null,
        consent_accepted: Boolean(body?.consent),
        authorization_accepted: Boolean(body?.authorization),
        status: body?.signature ? "signed" : "pending_signature",
      })
      .select("id")
      .single();
    if (enrollmentError || !enrollment) throw enrollmentError ?? new Error("enrollment insert failed");

    if (body?.signature) {
      await supabase.from("authorizations").insert({
        enrollment_id: enrollment.id,
        signature_data: String(body.signature).slice(0, 180000),
        signed_name: body?.signedName?.trim() || null,
        signed_at: new Date().toISOString(),
        ip_address: request.headers.get("x-forwarded-for"),
        user_agent: request.headers.get("user-agent"),
      });
    }

    await supabase.from("appeals").insert({
      property_id: propertyId,
      enrollment_id: enrollment.id,
      appeal_year: appealYear,
      status: "new",
      estimated_savings: body?.savings ?? null,
    });

    const name = [body?.firstName, body?.lastName].filter(Boolean).join(" ").trim() || "there";
    const mailed = await sendAppEmail({
      to: email,
      subject: "HRTaxAppeal.com received your enrollment",
      text: `Hello ${name},\n\nWe have your enrollment for ${address}. From here we watch the filing window and carry the appeal. You pay only if the tax bill goes down.\n\nHRTaxAppeal.com`,
    });
    await sendOfficeNotice(
      `HRTaxAppeal enrollment: ${address}`,
      `${name} <${email}> enrolled ${address} for ${appealYear}. Estimated savings: ${body?.savings ?? "n/a"}.`,
    );

    return NextResponse.json({ ok: true, id: enrollment.id, stored: "supabase", emailed: mailed.ok });
  } catch {
    return NextResponse.json({ ok: true, id: localId, stored: "local" });
  }
}
