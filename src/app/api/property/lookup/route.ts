import { NextResponse } from "next/server";
import { resolvePlace } from "@/lib/maps/places";
import { PropertyLookupError } from "@/lib/property/errors";
import { lookupProperty } from "@/lib/property/provider";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  let address = searchParams.get("address")?.trim() ?? "";
  const placeId = searchParams.get("placeId")?.trim() ?? "";

  if (placeId) {
    const place = await resolvePlace(placeId);
    if (place?.address) address = place.address;
  }

  if (!address) {
    return NextResponse.json(
      { error: "Missing address query parameter." },
      { status: 400 },
    );
  }

  try {
    const result = await lookupProperty(address);
    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (error) {
    if (error instanceof PropertyLookupError) {
      return NextResponse.json(
        { ok: false, error: error.message, code: error.code, state: error.state },
        { status: error.status },
      );
    }
    const message = error instanceof Error ? error.message : "Property lookup failed.";
    return NextResponse.json({ ok: false, error: message, code: "unavailable" }, { status: 502 });
  }
}
