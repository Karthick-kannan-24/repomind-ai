import jwt from "jsonwebtoken";

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return secret;
}

export function generateToken(userId: string): string {
  return jwt.sign(
    { sub: userId },
    getJwtSecret(),
    { expiresIn: "1d" },
  );
}

export function verifyToken(token: string): string | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret());

    if (typeof decoded === "string" || typeof decoded.sub !== "string") {
      return null;
    }

    return decoded.sub;
  } catch {
    return null;
  }
}