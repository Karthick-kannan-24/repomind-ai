import type { Request, Response } from "express";
import {
  signupSchema,
  loginSchema,
  changePasswordSchema,
} from "./auth.schema.js";
import { signupUser, loginUser, changePasswordUser } from "./auth.service.js";
import { generateToken } from "../../utils/token.js";
import {
  AUTH_COOKIE_NAME,
  authCookieOptions,
} from "../../config/auth-cookie.js";
import { prisma } from "../../config/database.js";

export async function signup(req: Request, res: Response) {
  const validation = signupSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      error: validation.error.issues[0]?.message ?? "Invalid input",
    });
  }

  try {
    const user = await signupUser(
      validation.data.email,
      validation.data.password,
    );

    const token = generateToken(user.id, user.tokenVersion);
    res.cookie(AUTH_COOKIE_NAME, token, authCookieOptions);

    return res.status(201).json({
      success: true,
      user,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_ALREADY_EXISTS") {
      return res.status(409).json({
        success: false,
        error: "An account with this email already exists",
      });
    }

    return res.status(500).json({
      success: false,
      error: "Unable to create account",
    });
  }
}

export async function login(req: Request, res: Response) {
  const validation = loginSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      error: validation.error.issues[0]?.message ?? "Invalid input",
    });
  }

  try {
    const user = await loginUser(
      validation.data.email,
      validation.data.password,
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        error: "Invalid email or password",
      });
    }

    const token = generateToken(user.id, user.tokenVersion);
    res.cookie(AUTH_COOKIE_NAME, token, authCookieOptions);

    return res.status(200).json({
      success: true,
      user,
    });
  } catch {
    return res.status(500).json({
      success: false,
      error: "Unable to log in",
    });
  }
}

export async function getCurrentUser(req: Request, res: Response) {
  const userId = (req as Request & { userId?: string }).userId;

  if (!userId) {
    return res.status(401).json({
      success: false,
      error: "Authentication required",
    });
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      createdAt: true,
    },
  });

  if (!user) {
    return res.status(401).json({
      success: false,
      error: "User not found",
    });
  }

  return res.status(200).json({
    success: true,
    user,
  });
}

export function logout(_req: Request, res: Response) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
}

export async function changePassword(req: Request, res: Response) {
  const userId = (req as Request & { userId?: string }).userId;

  if (!userId) {
    return res.status(401).json({
      success: false,
      error: "Authentication required",
    });
  }

  const validation = changePasswordSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      error: validation.error.issues[0]?.message ?? "Invalid input",
    });
  }

  try {
    await changePasswordUser(
      userId,
      validation.data.currentPassword,
      validation.data.newPassword,
    );

    res.clearCookie(AUTH_COOKIE_NAME, {
      ...authCookieOptions,
      maxAge: undefined,
    });

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "CURRENT_PASSWORD_INVALID") {
        return res.status(400).json({
          success: false,
          error: "Current password is incorrect",
        });
      }

      if (error.message === "USER_NOT_FOUND") {
        return res.status(404).json({
          success: false,
          error: "User not found",
        });
      }
    }

    return res.status(500).json({
      success: false,
      error: "Unable to change password",
    });
  }
}
