import { NextResponse } from "next/server";
import { suggestPlaces } from "@/lib/maps/places";
import { suggestAddresses } from "@/lib/property/provider";

export async function GET(request: Request) {
  const keyword = new URL(request.url).searchParams.get("q") ?? "";
  const live = await suggestPlaces(keyword);
  if (live.length > 0) return NextResponse.json({ suggestions: live });
  return NextResponse.json({
    suggestions: suggestAddresses(keyword).map((label) => ({ label, placeId: "" })),
  });
}
