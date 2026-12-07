import type { Request, Response } from "express";
import {
  signupSchema,
  loginSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  resendVerificationSchema,
} from "./auth.schema.js";
import { signupUser, loginUser, changePasswordUser } from "./auth.service.js";
import { generateToken } from "../../utils/token.js";
import {
  AUTH_COOKIE_NAME,
  authCookieOptions,
} from "../../config/auth-cookie.js";
import { prisma } from "../../config/database.js";
import {
  requestPasswordReset,
  resetUserPassword,
  validatePasswordResetToken,
} from "./password-reset.service.js";
import {
  sendVerificationEmail,
  verifyEmailToken,
} from "./email-verification.service.js";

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
      validation.data.username,
      validation.data.email,
      validation.data.password,
    );

    await sendVerificationEmail(user.id);

    return res.status(201).json({
      success: true,
      message:
        "Account created. Please check your email and verify your account before signing in.",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "USERNAME_ALREADY_EXISTS") {
      return res.status(409).json({
        success: false,
        error: "This username is already taken",
      });
    }

    if (error instanceof Error && error.message === "EMAIL_ALREADY_EXISTS") {
      return res.status(409).json({
        success: false,
        error: "An account with this email already exists",
      });
    }

    console.error("Signup failed:", error);

    return res.status(500).json({
      success: false,
      error:
        "Unable to create account or send verification email. Please try again.",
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
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_NOT_VERIFIED") {
      return res.status(403).json({
        success: false,
        error:
          "Please verify your email address before signing in. Check your inbox for the verification link.",
      });
    }

    console.error("Signin failed:", error);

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
      username: true,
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

export async function forgotPassword(req: Request, res: Response) {
  const validation = forgotPasswordSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      error: validation.error.issues[0]?.message ?? "Invalid input",
    });
  }

  try {
    await requestPasswordReset(validation.data.email);

    return res.status(200).json({
      success: true,
      message:
        "If an account exists with this email, a password reset link will be sent.",
    });
  } catch (error) {
    console.error("Password reset request failed:", error);

    return res.status(200).json({
      success: true,
      message:
        "If an account exists with this email, a password reset link will be sent.",
    });
  }
}

export async function resetPassword(req: Request, res: Response) {
  const validation = resetPasswordSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      error: validation.error.issues[0]?.message ?? "Invalid input",
    });
  }

  try {
    await resetUserPassword(validation.data.token, validation.data.newPassword);

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please sign in again.",
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "INVALID_OR_EXPIRED_RESET_TOKEN"
    ) {
      return res.status(400).json({
        success: false,
        error: "This password reset link is invalid or has expired.",
      });
    }

    console.error("Password reset failed:", error);

    return res.status(500).json({
      success: false,
      error: "Unable to reset password. Please try again.",
    });
  }
}

export async function validateResetToken(req: Request, res: Response) {
  const token = typeof req.query.token === "string" ? req.query.token : "";

  if (!token || token.length > 256) {
    return res.status(400).json({
      success: false,
      error: "This password reset link is invalid or has expired.",
    });
  }

  try {
    const isValid = await validatePasswordResetToken(token);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        error: "This password reset link is invalid or has expired.",
      });
    }

    return res.status(200).json({
      success: true,
      valid: true,
    });
  } catch (error) {
    console.error("Reset token validation failed:", error);

    return res.status(500).json({
      success: false,
      error: "Unable to validate reset link. Please try again.",
    });
  }
}

export async function verifyEmail(req: Request, res: Response) {
  const token = typeof req.query.token === "string" ? req.query.token : "";

  if (!token || token.length > 256) {
    return res.redirect(`${process.env.CLIENT_URL}/signin?verificationError=1`);
  }

  try {
    await verifyEmailToken(token);

    return res.redirect(`${process.env.CLIENT_URL}/signin?verified=1`);
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "INVALID_OR_EXPIRED_VERIFICATION_TOKEN"
    ) {
      return res.redirect(
        `${process.env.CLIENT_URL}/signin?verificationError=1`,
      );
    }

    console.error("Email verification failed:", error);

    return res.redirect(`${process.env.CLIENT_URL}/signin?verificationError=1`);
  }
}


export async function resendVerificationEmail(
  req: Request,
  res: Response,
) {
  const validation = resendVerificationSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      error: validation.error.issues[0]?.message ?? "Invalid input",
    });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: validation.data.email.toLowerCase() },
      select: {
        id: true,
        isEmailVerified: true,
      },
    });

    if (user && !user.isEmailVerified) {
      await sendVerificationEmail(user.id);
    }

    return res.status(200).json({
      success: true,
      message:
        "If an unverified account exists with this email, a verification link will be sent.",
    });
  } catch (error) {
    console.error("Resend verification failed:", error);

    // Keep the response generic to avoid exposing account information.
    return res.status(200).json({
      success: true,
      message:
        "If an unverified account exists with this email, a verification link will be sent.",
    });
  }
}
