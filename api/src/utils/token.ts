import jwt from "jsonwebtoken";

interface AuthTokenPayload {
  userId: string;
  tokenVersion: number;
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return secret;
}

export function generateToken(
  userId: string,
  tokenVersion: number,
): string {
  return jwt.sign(
    {
      sub: userId,
      tokenVersion,
    },
    getJwtSecret(),
    { expiresIn: "1d" },
  );
}

export function verifyToken(token: string): AuthTokenPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret());

    if (
      typeof decoded === "string" ||
      typeof decoded.sub !== "string" ||
      typeof decoded.tokenVersion !== "number" ||
      !Number.isInteger(decoded.tokenVersion) ||
      decoded.tokenVersion < 0
    ) {
      return null;
    }

    return {
      userId: decoded.sub,
      tokenVersion: decoded.tokenVersion,
    };
  } catch {
    return null;
  }
}