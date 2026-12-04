export function normalizeAddress(input: string): string {
  return input
    .toLowerCase()
    .replace(/[#.,]/g, " ")
    .replace(/\b(street|st|avenue|ave|drive|dr|road|rd|lane|ln|court|ct|boulevard|blvd|circle|cir|way|place|pl)\b/g, (m) => {
      const map: Record<string, string> = {
        street: "st",
        avenue: "ave",
        drive: "dr",
        road: "rd",
        lane: "ln",
        court: "ct",
        boulevard: "blvd",
        circle: "cir",
        place: "pl",
      };
      return map[m] ?? m;
    })
    .replace(/\s+/g, " ")
    .trim();
}

export function addressTokens(input: string): string[] {
  return normalizeAddress(input)
    .split(" ")
    .filter((t) => t.length > 1 && !["ga", "usa", "united", "states"].includes(t));
}
