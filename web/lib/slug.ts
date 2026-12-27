import { randomInt } from "node:crypto";

const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

/** "bạn", "Vương" -> "ban-vuong-x7k2" (readable, with a random suffix so links can't be guessed). */
export function makeSlug(salutation: string | null, guestName: string): string {
  const base = `${salutation ? salutation + " " : ""}${guestName}`;
  let ascii = base.replace(/đ/g, "d").replace(/Đ/g, "D").normalize("NFD").replace(/\p{M}/gu, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  if (ascii.length > 60) ascii = ascii.slice(0, 60).replace(/-+$/g, "");
  if (!ascii) ascii = "khach";
  let suffix = "";
  for (let i = 0; i < 4; i++) suffix += ALPHABET[randomInt(ALPHABET.length)];
  return `${ascii}-${suffix}`;
}
