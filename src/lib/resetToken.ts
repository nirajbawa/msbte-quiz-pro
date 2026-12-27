import crypto from "crypto";

export interface ResetTokenPayload {
  email: string;
  expiry: string;
  iat: number;
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(input: string): Buffer {
  const padded =
    input.replace(/-/g, "+").replace(/_/g, "/") +
    "===".slice((input.length + 3) % 4);
  return Buffer.from(padded, "base64");
}

/**
 * Signs a reset-password HS256 JWT using Node's built-in crypto module.
 */
export function signResetToken(
  payload: { email: string; expiry: Date | string },
  secret: string
): string {
  if (!secret) {
    throw new Error("Missing reset token secret");
  }
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64UrlEncode(
    JSON.stringify({
      email: payload.email,
      expiry: payload.expiry,
      iat: Math.floor(Date.now() / 1000),
    })
  );
  const signingInput = `${header}.${body}`;
  const signature = base64UrlEncode(
    crypto.createHmac("sha256", secret).update(signingInput).digest()
  );
  return `${signingInput}.${signature}`;
}

/**
 * Verifies an HS256 reset-password JWT using constant-time comparison.
 */
export function verifyResetToken(
  token: string,
  secret: string
): ResetTokenPayload {
  if (!secret) {
    throw new Error("Missing reset token secret");
  }
  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new Error("Invalid token format");
  }
  const [header, body, signature] = parts;
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(`${header}.${body}`)
    .digest();
  const actualSig = base64UrlDecode(signature);
  if (
    expectedSig.length !== actualSig.length ||
    !crypto.timingSafeEqual(expectedSig, actualSig)
  ) {
    throw new Error("Invalid token signature");
  }
  return JSON.parse(
    base64UrlDecode(body).toString("utf8")
  ) as ResetTokenPayload;
}
