// Plain shared utility — deliberately NOT in whatsapp-widget.tsx ("use
// client"): a Server Component importing a function from a client-marked
// module gets a client reference instead of the real function ("is not a
// function" at runtime), even for a plain non-component export like this
// one. Keeping it here lets both server and client code call it directly.

// Local Bangladeshi numbers (e.g. "01020102012") are what Settings →
// Social & Contact stores — wa.me needs the international form with no
// leading 0 (e.g. "8801020102012"). Already-international input passes
// through untouched.
export function toWhatsappNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("0")) return `880${digits.slice(1)}`;
  return digits;
}
