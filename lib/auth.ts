export const SESSION_COOKIE = "clarissa_session";
const MESSAGE = "clarissa_valid_session";

async function computeToken(secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(MESSAGE));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function createSessionToken(): Promise<string> {
  return computeToken(process.env.CLARISSA_SECRET ?? "");
}

export async function verifySessionToken(token: string): Promise<boolean> {
  const expected = await computeToken(process.env.CLARISSA_SECRET ?? "");
  return token === expected;
}
