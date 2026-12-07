
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";
import type { Request, Response } from "express";

const {
  signupUserMock,
  loginUserMock,
  changePasswordUserMock,
  generateTokenMock,
  findUniqueMock,
  requestPasswordResetMock,
  resetUserPasswordMock,
  validatePasswordResetTokenMock,
  sendVerificationEmailMock,
  verifyEmailTokenMock,
} = vi.hoisted(() => ({
  signupUserMock: vi.fn(),
  loginUserMock: vi.fn(),
  changePasswordUserMock: vi.fn(),
  generateTokenMock: vi.fn(),
  findUniqueMock: vi.fn(),
  requestPasswordResetMock: vi.fn(),
  resetUserPasswordMock: vi.fn(),
  validatePasswordResetTokenMock: vi.fn(),
  sendVerificationEmailMock: vi.fn(),
  verifyEmailTokenMock: vi.fn(),
}));

vi.mock("./auth.service.js", () => ({
  signupUser: signupUserMock,
  loginUser: loginUserMock,
  changePasswordUser: changePasswordUserMock,
}));

vi.mock("../../utils/token.js", () => ({
  generateToken: generateTokenMock,
}));

vi.mock("../../config/database.js", () => ({
  prisma: {
    user: {
      findUnique: findUniqueMock,
    },
  },
}));

vi.mock("../../config/auth-cookie.js", () => ({
  AUTH_COOKIE_NAME: "repomind_token",
  authCookieOptions: {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/",
  },
}));

vi.mock("./password-reset.service.js", () => ({
  requestPasswordReset: requestPasswordResetMock,
  resetUserPassword: resetUserPasswordMock,
  validatePasswordResetToken: validatePasswordResetTokenMock,
}));

vi.mock("./email-verification.service.js", () => ({
  sendVerificationEmail: sendVerificationEmailMock,
  verifyEmailToken: verifyEmailTokenMock,
}));

import {
  signup,
  login,
  getCurrentUser,
  logout,
  changePassword,
  forgotPassword,
  resetPassword,
  validateResetToken,
  verifyEmail,
  resendVerificationEmail,
} from "./auth.controller.js";

function makeRequest(
  body = {},
  query = {},
  userId?: string,
) {
  return {
    body,
    query,
    userId,
  } as unknown as Request;
}

function makeResponse() {
  return {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
    cookie: vi.fn().mockReturnThis(),
    clearCookie: vi.fn().mockReturnThis(),
    redirect: vi.fn().mockReturnThis(),
  } as unknown as Response;
}

describe("Authentication Controller", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    process.env.CLIENT_URL = "http://localhost:3000";

    signupUserMock.mockResolvedValue({
      id: "user-123",
      username: "testuser",
      email: "test@example.com",
    });

    loginUserMock.mockResolvedValue({
      id: "user-123",
      username: "testuser",
      email: "test@example.com",
      tokenVersion: 0,
    });

    generateTokenMock.mockReturnValue("test-jwt-token");
    findUniqueMock.mockResolvedValue(null);

    changePasswordUserMock.mockResolvedValue(undefined);
    requestPasswordResetMock.mockResolvedValue(undefined);
    resetUserPasswordMock.mockResolvedValue(undefined);
    validatePasswordResetTokenMock.mockResolvedValue(true);
    sendVerificationEmailMock.mockResolvedValue(undefined);
    verifyEmailTokenMock.mockResolvedValue(undefined);
  });

  describe("signup", () => {
    it("creates an account and sends verification email", async () => {
      const req = makeRequest({
        username: "testuser",
        email: "test@example.com",
        password: "Password123!",
      });
      const res = makeResponse();

      await signup(req, res);

      expect(signupUserMock).toHaveBeenCalledWith(
        "testuser",
        "test@example.com",
        "Password123!",
      );

      expect(sendVerificationEmailMock).toHaveBeenCalledWith("user-123");
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it("rejects invalid signup input", async () => {
      const req = makeRequest({
        username: "ab",
        email: "invalid-email",
        password: "123",
      });
      const res = makeResponse();

      await signup(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(signupUserMock).not.toHaveBeenCalled();
    });

    it("returns conflict for an existing email", async () => {
      signupUserMock.mockRejectedValue(
        new Error("EMAIL_ALREADY_EXISTS"),
      );

      const req = makeRequest({
        username: "testuser",
        email: "test@example.com",
        password: "Password123!",
      });
      const res = makeResponse();

      await signup(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
    });

    it("returns conflict for an existing username", async () => {
      signupUserMock.mockRejectedValue(
        new Error("USERNAME_ALREADY_EXISTS"),
      );

      const req = makeRequest({
        username: "testuser",
        email: "test@example.com",
        password: "Password123!",
      });
      const res = makeResponse();

      await signup(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
    });
  });

  describe("login", () => {
    it("signs in a user and sets the authentication cookie", async () => {
      const req = makeRequest({
        email: "test@example.com",
        password: "Password123!",
      });
      const res = makeResponse();

      await login(req, res);

      expect(generateTokenMock).toHaveBeenCalledWith("user-123", 0);
      expect(res.cookie).toHaveBeenCalledWith(
        "repomind_token",
        "test-jwt-token",
        expect.any(Object),
      );
      expect(res.status).toHaveBeenCalledWith(200);
    });

    it("rejects invalid login input", async () => {
      const req = makeRequest({
        email: "invalid-email",
        password: "",
      });
      const res = makeResponse();

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(loginUserMock).not.toHaveBeenCalled();
    });

    it("returns unauthorized for invalid credentials", async () => {
      loginUserMock.mockResolvedValue(null);

      const req = makeRequest({
        email: "test@example.com",
        password: "WrongPassword!",
      });
      const res = makeResponse();

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.cookie).not.toHaveBeenCalled();
    });

    it("blocks users whose email is not verified", async () => {
      loginUserMock.mockRejectedValue(
        new Error("EMAIL_NOT_VERIFIED"),
      );

      const req = makeRequest({
        email: "test@example.com",
        password: "Password123!",
      });
      const res = makeResponse();

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
    });
  });

  describe("getCurrentUser", () => {
    it("returns the authenticated user", async () => {
      findUniqueMock.mockResolvedValue({
        id: "user-123",
        username: "testuser",
        email: "test@example.com",
        createdAt: new Date(),
      });

      const req = makeRequest({}, {}, "user-123");
      const res = makeResponse();

      await getCurrentUser(req, res);

      expect(findUniqueMock).toHaveBeenCalledWith({
        where: { id: "user-123" },
        select: {
          id: true,
          email: true,
          username: true,
          createdAt: true,
        },
      });

      expect(res.status).toHaveBeenCalledWith(200);
    });

    it("rejects requests without authentication", async () => {
      const req = makeRequest();
      const res = makeResponse();

      await getCurrentUser(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(findUniqueMock).not.toHaveBeenCalled();
    });

    it("returns unauthorized when the user no longer exists", async () => {
      findUniqueMock.mockResolvedValue(null);

      const req = makeRequest({}, {}, "user-123");
      const res = makeResponse();

      await getCurrentUser(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
    });
  });

  describe("logout", () => {
    it("clears the authentication cookie", () => {
      const req = makeRequest();
      const res = makeResponse();

      logout(req, res);

      expect(res.clearCookie).toHaveBeenCalledWith(
        "repomind_token",
        expect.objectContaining({
          httpOnly: true,
          path: "/",
        }),
      );

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe("changePassword", () => {
    it("changes the password and clears the authentication cookie", async () => {
      const req = makeRequest(
        {
          currentPassword: "OldPassword123!",
          newPassword: "NewPassword123!",
        },
        {},
        "user-123",
      );
      const res = makeResponse();

      await changePassword(req, res);

      expect(changePasswordUserMock).toHaveBeenCalledWith(
        "user-123",
        "OldPassword123!",
        "NewPassword123!",
      );

      expect(res.clearCookie).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
    });

    it("rejects unauthenticated requests", async () => {
      const req = makeRequest({
        currentPassword: "OldPassword123!",
        newPassword: "NewPassword123!",
      });
      const res = makeResponse();

      await changePassword(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(changePasswordUserMock).not.toHaveBeenCalled();
    });

    it("rejects invalid password input", async () => {
      const req = makeRequest(
        {
          currentPassword: "same-password",
          newPassword: "same-password",
        },
        {},
        "user-123",
      );
      const res = makeResponse();

      await changePassword(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe("forgotPassword", () => {
    it("accepts a valid password reset request", async () => {
      const req = makeRequest({
        email: "test@example.com",
      });
      const res = makeResponse();

      await forgotPassword(req, res);

      expect(requestPasswordResetMock).toHaveBeenCalledWith(
        "test@example.com",
      );
      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe("resetPassword", () => {
    it("resets a password using a valid token", async () => {
      const req = makeRequest({
        token: "valid-reset-token",
        newPassword: "NewPassword123!",
      });
      const res = makeResponse();

      await resetPassword(req, res);

      expect(resetUserPasswordMock).toHaveBeenCalledWith(
        "valid-reset-token",
        "NewPassword123!",
      );
      expect(res.status).toHaveBeenCalledWith(200);
    });

    it("rejects an invalid or expired reset token", async () => {
      resetUserPasswordMock.mockRejectedValue(
        new Error("INVALID_OR_EXPIRED_RESET_TOKEN"),
      );

      const req = makeRequest({
        token: "invalid-token",
        newPassword: "NewPassword123!",
      });
      const res = makeResponse();

      await resetPassword(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe("validateResetToken", () => {
    it("accepts a valid reset token", async () => {
      const req = makeRequest({}, { token: "valid-token" });
      const res = makeResponse();

      await validateResetToken(req, res);

      expect(validatePasswordResetTokenMock).toHaveBeenCalledWith(
        "valid-token",
      );
      expect(res.status).toHaveBeenCalledWith(200);
    });

    it("rejects an invalid reset token", async () => {
      validatePasswordResetTokenMock.mockResolvedValue(false);

      const req = makeRequest({}, { token: "invalid-token" });
      const res = makeResponse();

      await validateResetToken(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe("verifyEmail", () => {
    it("redirects after successful email verification", async () => {
      const req = makeRequest({}, { token: "valid-token" });
      const res = makeResponse();

      await verifyEmail(req, res);

      expect(verifyEmailTokenMock).toHaveBeenCalledWith("valid-token");
      expect(res.redirect).toHaveBeenCalledWith(
        "http://localhost:3000/signin?verified=1",
      );
    });

    it("redirects when the verification token is invalid", async () => {
      verifyEmailTokenMock.mockRejectedValue(
        new Error("INVALID_OR_EXPIRED_VERIFICATION_TOKEN"),
      );

      const req = makeRequest({}, { token: "invalid-token" });
      const res = makeResponse();

      await verifyEmail(req, res);

      expect(res.redirect).toHaveBeenCalledWith(
        "http://localhost:3000/signin?verificationError=1",
      );
    });

    it("rejects a missing verification token", async () => {
      const req = makeRequest();
      const res = makeResponse();

      await verifyEmail(req, res);

      expect(verifyEmailTokenMock).not.toHaveBeenCalled();
      expect(res.redirect).toHaveBeenCalledWith(
        "http://localhost:3000/signin?verificationError=1",
      );
    });
  });

  describe("resendVerificationEmail", () => {
    it("sends a verification email for an unverified user", async () => {
      findUniqueMock.mockResolvedValue({
        id: "user-123",
        isEmailVerified: false,
      });

      const req = makeRequest({
        email: "TEST@example.com",
      });
      const res = makeResponse();

      await resendVerificationEmail(req, res);

      expect(findUniqueMock).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { email: "test@example.com" },
        }),
      );

      expect(sendVerificationEmailMock).toHaveBeenCalledWith("user-123");
      expect(res.status).toHaveBeenCalledWith(200);
    });

    it("does not send email for an already verified user", async () => {
      findUniqueMock.mockResolvedValue({
        id: "user-123",
        isEmailVerified: true,
      });

      const req = makeRequest({
        email: "test@example.com",
      });
      const res = makeResponse();

      await resendVerificationEmail(req, res);

      expect(sendVerificationEmailMock).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
    });
  });
});
