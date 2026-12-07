import { createHash, randomBytes } from "node:crypto";
import { prisma } from "../../config/database.js";

const VERIFICATION_TOKEN_EXPIRY_MS = 24 * 60 * 60 * 1000;

function hashVerificationToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character] ?? character;
  });
}

export async function sendVerificationEmail(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      username: true,
      isEmailVerified: true,
    },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  if (user.isEmailVerified) {
    return;
  }

  const apiKey = process.env.SENDLIBERTY_API_KEY;
  const from = process.env.SENDLIBERTY_FROM;
  const clientUrl = process.env.CLIENT_URL;

  if (!apiKey || !from || !clientUrl) {
    throw new Error("VERIFICATION_EMAIL_CONFIG_MISSING");
  }

  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = hashVerificationToken(rawToken);
  const expiresAt = new Date(Date.now() + VERIFICATION_TOKEN_EXPIRY_MS);

  await prisma.$transaction([
    prisma.emailVerificationToken.deleteMany({
      where: { userId: user.id },
    }),
    prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    }),
  ]);

  const verificationUrl =
    `${clientUrl.replace(/\/$/, "")}/api/auth/verify-email?token=${rawToken}`;

  const username = escapeHtml(user.username);

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #222;">
      <h2>Verify your email address</h2>
      <p>Hi ${username},</p>
      <p>Thanks for creating your RepoMind AI account.</p>
      <p>Please verify your email address to activate your account.</p>
      <p>
        <a href="${verificationUrl}" style="display: inline-block; padding: 12px 20px; background: #7955D9; color: #fff; text-decoration: none; border-radius: 6px;">
          Verify email address
        </a>
      </p>
      <p>This link expires in 24 hours and can only be used once.</p>
      <p>If you did not create this account, you can safely ignore this email.</p>
    </div>
  `;

  const response = await fetch("https://sendliberty.com/api/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: `RepoMind AI <${from}>`,
      to: user.email,
      subject: "Verify your RepoMind AI email",
      html,
      text: `Hi ${user.username}, verify your RepoMind AI email address using this link: ${verificationUrl}. This link expires in 24 hours.`,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();

    console.error("Verification email error:", {
      status: response.status,
      body: errorBody,
    });

    throw new Error("VERIFICATION_EMAIL_SEND_FAILED");
  }
}

export async function verifyEmailToken(token: string) {
  if (!token || token.length > 256) {
    throw new Error("INVALID_OR_EXPIRED_VERIFICATION_TOKEN");
  }

  const tokenHash = hashVerificationToken(token);
  const now = new Date();

  const verificationRecord = await prisma.emailVerificationToken.findFirst({
    where: {
      tokenHash,
      expiresAt: { gt: now },
    },
    select: {
      id: true,
      userId: true,
    },
  });

  if (!verificationRecord) {
    throw new Error("INVALID_OR_EXPIRED_VERIFICATION_TOKEN");
  }

  await prisma.$transaction(async (tx) => {
    const consumed = await tx.emailVerificationToken.deleteMany({
      where: {
        id: verificationRecord.id,
        tokenHash,
        expiresAt: { gt: new Date() },
      },
    });

    if (consumed.count !== 1) {
      throw new Error("INVALID_OR_EXPIRED_VERIFICATION_TOKEN");
    }

    await tx.user.update({
      where: { id: verificationRecord.userId },
      data: { isEmailVerified: true },
    });

    await tx.emailVerificationToken.deleteMany({
      where: { userId: verificationRecord.userId },
    });
  });
}
