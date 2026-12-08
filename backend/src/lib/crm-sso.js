import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Verifies a one-time login token from the WorkMeka Project CRM.
 * The CRM signs an HS256 JWT with a secret shared only with this app
 * (CRM_SSO_SECRET). Tokens live 60 seconds and are accepted once.
 */
const usedIds = new Map(); // jti -> exp (seconds)

const decode = (part) => JSON.parse(Buffer.from(part, "base64url").toString("utf8"));

export function verifyCrmToken(token, { secret, audience }) {
  if (!secret) throw new Error("Single sign-on is not set up on this server (CRM_SSO_SECRET is missing).");
  const parts = String(token || "").split(".");
  if (parts.length !== 3) throw new Error("The sign-in link is invalid.");
  const [h, p, s] = parts;

  let header, claims;
  try {
    header = decode(h);
    claims = decode(p);
  } catch {
    throw new Error("The sign-in link is invalid.");
  }
  if (header.alg !== "HS256") throw new Error("The sign-in link is invalid.");

  const expected = Buffer.from(createHmac("sha256", secret).update(`${h}.${p}`).digest("base64url"));
  const given = Buffer.from(s);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) throw new Error("The sign-in link is invalid.");

  const now = Math.floor(Date.now() / 1000);
  if (claims.iss !== "workmeka-crm" || claims.aud !== audience) throw new Error("The sign-in link is for a different app.");
  if (!claims.exp || claims.exp < now - 5) throw new Error("The sign-in link has expired. Open the app from the CRM again.");
  if (claims.exp - now > 300) throw new Error("The sign-in link is invalid.");
  if (!claims.jti || usedIds.has(claims.jti)) throw new Error("This sign-in link was already used. Open the app from the CRM again.");
  if (typeof claims.email !== "string" || !claims.email.includes("@")) throw new Error("The sign-in link has no account email.");

  usedIds.set(claims.jti, claims.exp);
  for (const [id, exp] of usedIds) if (exp < now - 60) usedIds.delete(id);
  return claims;
}
