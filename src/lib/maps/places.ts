export type PlaceSuggestion = {
  label: string;
  placeId: string;
};

type AutocompleteResponse = {
  suggestions?: Array<{
    placePrediction?: {
      placeId?: string;
      text?: { text?: string };
    };
  }>;
};

type PlaceDetails = {
  formattedAddress?: string;
  location?: { latitude?: number; longitude?: number };
};

function mapsKey() {
  return process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ?? "";
}

function cleanLabel(value: string) {
  return value.replace(/, USA$/i, "").trim();
}

export async function suggestPlaces(input: string): Promise<PlaceSuggestion[]> {
  const key = mapsKey();
  const query = input.trim();
  if (!key || query.length < 3) return [];

  const res = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
    },
    body: JSON.stringify({
      input: query,
      includedRegionCodes: ["us"],
      includedPrimaryTypes: ["street_address", "premise", "subpremise"],
    }),
    cache: "no-store",
  });

  if (!res.ok) return [];
  const data = (await res.json()) as AutocompleteResponse;
  const seen = new Set<string>();
  const suggestions: PlaceSuggestion[] = [];

  for (const item of data.suggestions ?? []) {
    const label = cleanLabel(item.placePrediction?.text?.text ?? "");
    const placeId = item.placePrediction?.placeId ?? "";
    if (!label || !placeId || seen.has(label)) continue;
    seen.add(label);
    suggestions.push({ label, placeId });
    if (suggestions.length >= 6) break;
  }

  return suggestions;
}

export async function resolvePlace(placeId: string): Promise<{
  address: string;
  lat: number;
  lng: number;
} | null> {
  const key = mapsKey();
  const id = placeId.trim();
  if (!key || !id) return null;

  const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(id)}`, {
    headers: {
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": "formattedAddress,location",
    },
    cache: "no-store",
  });

  if (!res.ok) return null;
  const data = (await res.json()) as PlaceDetails;
  const address = cleanLabel(data.formattedAddress ?? "");
  const lat = data.location?.latitude;
  const lng = data.location?.longitude;
  if (!address || typeof lat !== "number" || typeof lng !== "number") return null;
  return { address, lat, lng };
}
