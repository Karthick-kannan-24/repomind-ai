import { prisma } from "../../config/database.js";
import { hashPassword, verifyPassword } from "../../utils/password.js";

export async function signupUser(
  username: string,
  email: string,
  password: string,
) {
  const normalizedUsername = username.trim().toLowerCase();
  const normalizedEmail = email.trim().toLowerCase();

  const existingEmail = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingEmail) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }

  const existingUsername = await prisma.user.findUnique({
    where: { username: normalizedUsername },
  });

  if (existingUsername) {
    throw new Error("USERNAME_ALREADY_EXISTS");
  }

  const passwordHash = await hashPassword(password);

  return prisma.user.create({
    data: {
      username: normalizedUsername,
      email: normalizedEmail,
      passwordHash,
      isEmailVerified: false,
    },
    select: {
      id: true,
      username: true,
      email: true,
      createdAt: true,
      tokenVersion: true,
    },
  });
}

export async function loginUser(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    return null;
  }

  const isPasswordValid = await verifyPassword(user.passwordHash, password);

  if (!isPasswordValid) {
    return null;
  }

  if (!user.isEmailVerified) {
    throw new Error("EMAIL_NOT_VERIFIED");
  }

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    createdAt: user.createdAt,
    tokenVersion: user.tokenVersion,
  };
}

export async function changePasswordUser(
  userId: string,
  currentPassword: string,
  newPassword: string,
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      passwordHash: true,
    },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  const isPasswordValid = await verifyPassword(
    user.passwordHash,
    currentPassword,
  );

  if (!isPasswordValid) {
    throw new Error("CURRENT_PASSWORD_INVALID");
  }

  const passwordHash = await hashPassword(newPassword);

  await prisma.user.update({
    where: { id: userId },
    data: {
      passwordHash,
      tokenVersion: {
        increment: 1,
      },
    },
  });

  return { success: true };
}
