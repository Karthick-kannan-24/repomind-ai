import { createHash, randomBytes } from "node:crypto";
import { Resend } from "resend";
import { prisma } from "../../config/database.js";
import { hashPassword } from "../../utils/password.js";

const RESET_TOKEN_EXPIRY_MS = 30 * 60 * 1000;

function hashResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function requestPasswordReset(email: string) {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true, email: true, username: true },
  });

  if (!user) return false;

  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = hashResetToken(rawToken);
  const expiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRY_MS);

  await prisma.$transaction([
    prisma.passwordResetToken.deleteMany({
      where: { userId: user.id },
    }),
    prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    }),
  ]);

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.PASSWORD_RESET_FROM;
  const clientUrl = process.env.CLIENT_URL;

  if (!apiKey || !from || !clientUrl) {
    throw new Error("PASSWORD_RESET_EMAIL_CONFIG_MISSING");
  }

  const resend = new Resend(apiKey);
  const resetUrl = `${clientUrl.replace(/\/$/, "")}/reset-password?token=${rawToken}`;

  const { error } = await resend.emails.send({
    from,
    to: user.email,
    subject: "Reset your RepoMind AI password",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #222;">
        <h2>Reset your password</h2>
        <p>Hi ${escapeHtml(user.username)},</p>
        <p>We received a request to reset your RepoMind AI password.</p>
        <p>
          <a href="${resetUrl}" style="display: inline-block; padding: 12px 20px; background: #7955D9; color: #fff; text-decoration: none; border-radius: 6px;">
            Reset password
          </a>
        </p>
        <p>This link expires in 30 minutes and can only be used once.</p>
        <p>If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  });

  if (error) {
    console.error("Resend email error:", error);
    throw new Error("PASSWORD_RESET_EMAIL_SEND_FAILED");
  }

  return true;
}

export async function validatePasswordResetToken(token: string) {
  if (!token || token.length > 256) {
    return false;
  }

  const tokenHash = hashResetToken(token);

  const resetRecord = await prisma.passwordResetToken.findFirst({
    where: {
      tokenHash,
      expiresAt: { gt: new Date() },
    },
    select: { id: true },
  });

  return Boolean(resetRecord);
}

export async function resetUserPassword(token: string, newPassword: string) {
  const tokenHash = hashResetToken(token);
  const now = new Date();

  const resetRecord = await prisma.passwordResetToken.findFirst({
    where: {
      tokenHash,
      expiresAt: { gt: now },
    },
    select: { id: true, userId: true },
  });

  if (!resetRecord) {
    throw new Error("INVALID_OR_EXPIRED_RESET_TOKEN");
  }

  const passwordHash = await hashPassword(newPassword);

  await prisma.$transaction(async (tx) => {
    const consumed = await tx.passwordResetToken.deleteMany({
      where: {
        id: resetRecord.id,
        tokenHash,
        expiresAt: { gt: new Date() },
      },
    });

    if (consumed.count !== 1) {
      throw new Error("INVALID_OR_EXPIRED_RESET_TOKEN");
    }

    await tx.user.update({
      where: { id: resetRecord.userId },
      data: {
        passwordHash,
        tokenVersion: { increment: 1 },
      },
    });

    await tx.passwordResetToken.deleteMany({
      where: { userId: resetRecord.userId },
    });
  });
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
