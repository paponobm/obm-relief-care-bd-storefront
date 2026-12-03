import * as Flags from "country-flag-icons/react/3x2";

// Matches the admin's Origin dropdown (Settings → product page →
// Specifications / Key Features → Origin) — same English names as
// product-deal-card.tsx's old COUNTRY_FLAGS map, here mapped to the ISO
// 3166-1 alpha-2 code country-flag-icons needs. An unlisted/custom-typed
// value just shows no flag rather than breaking.
const COUNTRY_CODES: Partial<Record<string, keyof typeof Flags>> = {
  Bangladesh: "BD",
  India: "IN",
  Thailand: "TH",
  China: "CN",
  Indonesia: "ID",
  Malaysia: "MY",
  USA: "US",
  UK: "GB",
  Germany: "DE",
  Japan: "JP",
  Pakistan: "PK",
  "Sri Lanka": "LK",
  Singapore: "SG",
  UAE: "AE",
  Myanmar: "MM",
  Cambodia: "KH",
  Vietnam: "VN",
};

// A real SVG flag, not the Unicode flag emoji the old COUNTRY_FLAGS map
// used — regional-indicator emoji only render as an actual flag on phones
// (iOS/Android ship a flag-capable emoji font); most desktop OS/browser
// combos (Windows especially) show plain letters or a blank box instead,
// and that held true on the server/other PCs the admin tested from too. An
// SVG renders identically everywhere.
export function CountryFlag({ country, className }: { country: string; className?: string }) {
  const code = COUNTRY_CODES[country];
  const Flag = code ? Flags[code] : undefined;
  if (!Flag) return null;
  return <Flag title={country} className={className ?? "h-3 w-4 shrink-0 rounded-[2px] object-cover"} />;
}
