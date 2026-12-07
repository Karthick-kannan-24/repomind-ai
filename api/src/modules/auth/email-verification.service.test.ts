import { createHash } from "node:crypto";
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from "vitest";

const {
  userFindUniqueMock,
  tokenDeleteManyMock,
  tokenCreateMock,
  tokenFindFirstMock,
  userUpdateMock,
  transactionMock,
} = vi.hoisted(() => ({
  userFindUniqueMock: vi.fn(),
  tokenDeleteManyMock: vi.fn(),
  tokenCreateMock: vi.fn(),
  tokenFindFirstMock: vi.fn(),
  userUpdateMock: vi.fn(),
  transactionMock: vi.fn(),
}));

vi.mock("../../config/database.js", () => ({
  prisma: {
    user: {
      findUnique: userFindUniqueMock,
    },
    emailVerificationToken: {
      deleteMany: tokenDeleteManyMock,
      create: tokenCreateMock,
      findFirst: tokenFindFirstMock,
    },
    $transaction: transactionMock,
  },
}));

import {
  sendVerificationEmail,
  verifyEmailToken,
} from "./email-verification.service.js";

const originalEnv = { ...process.env };

describe("Email Verification Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    process.env.SENDLIBERTY_API_KEY = "test-api-key";
    process.env.SENDLIBERTY_FROM = "sender@gmail.com";
    process.env.CLIENT_URL = "http://localhost:3000";

    userFindUniqueMock.mockResolvedValue({
      id: "user-123",
      email: "test@example.com",
      username: "testuser",
      isEmailVerified: false,
    });

    tokenDeleteManyMock.mockResolvedValue({ count: 1 });
    tokenCreateMock.mockResolvedValue({});
    tokenFindFirstMock.mockResolvedValue({
      id: "token-123",
      userId: "user-123",
    });

    transactionMock.mockImplementation(async (operation) => {
      if (Array.isArray(operation)) {
        return Promise.all(operation);
      }

      return operation({
        emailVerificationToken: {
          deleteMany: tokenDeleteManyMock,
        },
        user: {
          update: userUpdateMock,
        },
      });
    });

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        text: vi.fn().mockResolvedValue(""),
      }),
    );
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.unstubAllGlobals();
  });

  describe("sendVerificationEmail", () => {
    it("sends a verification email successfully", async () => {
      await sendVerificationEmail("user-123");

      expect(tokenCreateMock).toHaveBeenCalledOnce();
      expect(fetch).toHaveBeenCalledOnce();

      const request = vi.mocked(fetch).mock.calls[0];
      expect(request[0]).toBe("https://sendliberty.com/api/send");

      const body = JSON.parse(request[1]?.body as string);

      expect(body.to).toBe("test@example.com");
      expect(body.subject).toBe("Verify your RepoMind AI email");
      expect(body.text).toContain(
        "http://localhost:3000/api/auth/verify-email?token=",
      );
    });

    it("rejects when the user does not exist", async () => {
      userFindUniqueMock.mockResolvedValue(null);

      await expect(
        sendVerificationEmail("unknown-user"),
      ).rejects.toThrow("USER_NOT_FOUND");

      expect(fetch).not.toHaveBeenCalled();
    });

    it("skips sending when the email is already verified", async () => {
      userFindUniqueMock.mockResolvedValue({
        id: "user-123",
        email: "test@example.com",
        username: "testuser",
        isEmailVerified: true,
      });

      await sendVerificationEmail("user-123");

      expect(tokenCreateMock).not.toHaveBeenCalled();
      expect(fetch).not.toHaveBeenCalled();
    });

    it("rejects when email configuration is missing", async () => {
      delete process.env.SENDLIBERTY_API_KEY;

      await expect(
        sendVerificationEmail("user-123"),
      ).rejects.toThrow("VERIFICATION_EMAIL_CONFIG_MISSING");

      expect(fetch).not.toHaveBeenCalled();
    });

    it("rejects when the email provider returns an error", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: false,
          status: 500,
          text: vi.fn().mockResolvedValue("Provider error"),
        }),
      );

      await expect(
        sendVerificationEmail("user-123"),
      ).rejects.toThrow("VERIFICATION_EMAIL_SEND_FAILED");
    });
  });

  describe("verifyEmailToken", () => {
    it("verifies a valid token and consumes it", async () => {
      const token = "valid-test-token";
      const tokenHash = createHash("sha256")
        .update(token)
        .digest("hex");

      await verifyEmailToken(token);

      expect(tokenFindFirstMock).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ tokenHash }),
        }),
      );

      expect(transactionMock).toHaveBeenCalledOnce();

      expect(userUpdateMock).toHaveBeenCalledWith({
        where: { id: "user-123" },
        data: { isEmailVerified: true },
      });

      expect(tokenDeleteManyMock).toHaveBeenCalled();
    });

    it("rejects an invalid token", async () => {
      tokenFindFirstMock.mockResolvedValue(null);

      await expect(
        verifyEmailToken("invalid-token"),
      ).rejects.toThrow("INVALID_OR_EXPIRED_VERIFICATION_TOKEN");

      expect(transactionMock).not.toHaveBeenCalled();
    });

    it("rejects an empty token", async () => {
      await expect(
        verifyEmailToken(""),
      ).rejects.toThrow("INVALID_OR_EXPIRED_VERIFICATION_TOKEN");
    });

    it("rejects a token longer than 256 characters", async () => {
      await expect(
        verifyEmailToken("a".repeat(257)),
      ).rejects.toThrow("INVALID_OR_EXPIRED_VERIFICATION_TOKEN");
    });

    it("rejects a token that has already been consumed", async () => {
      tokenDeleteManyMock.mockResolvedValue({ count: 0 });

      await expect(
        verifyEmailToken("already-used-token"),
      ).rejects.toThrow("INVALID_OR_EXPIRED_VERIFICATION_TOKEN");

      expect(userUpdateMock).not.toHaveBeenCalled();
    });
  });
});
