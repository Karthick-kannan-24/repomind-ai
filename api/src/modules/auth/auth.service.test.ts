import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

const {
  userFindUniqueMock,
  userCreateMock,
  hashPasswordMock,
  verifyPasswordMock,
} = vi.hoisted(() => ({
  userFindUniqueMock: vi.fn(),
  userCreateMock: vi.fn(),
  hashPasswordMock: vi.fn(),
  verifyPasswordMock: vi.fn(),
}));

vi.mock("../../config/database.js", () => ({
  prisma: {
    user: {
      findUnique: userFindUniqueMock,
      create: userCreateMock,
    },
  },
}));

vi.mock("../../utils/password.js", () => ({
  hashPassword: hashPasswordMock,
  verifyPassword: verifyPasswordMock,
}));

import { signupUser, loginUser } from "./auth.service.js";

describe("Authentication Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    userFindUniqueMock.mockResolvedValue(null);
    hashPasswordMock.mockResolvedValue("hashed-password");

    userCreateMock.mockResolvedValue({
      id: "user-123",
      username: "testuser",
      email: "test@example.com",
      createdAt: new Date("2026-12-07T10:00:00.000Z"),
      tokenVersion: 0,
    });

    verifyPasswordMock.mockResolvedValue(true);
  });

  describe("signupUser", () => {
    it("creates an unverified user with normalized username and email", async () => {
      const result = await signupUser(
        " TestUser ",
        " TEST@Example.COM ",
        "Password123!",
      );

      expect(userFindUniqueMock).toHaveBeenNthCalledWith(1, {
        where: { email: "test@example.com" },
      });

      expect(userFindUniqueMock).toHaveBeenNthCalledWith(2, {
        where: { username: "testuser" },
      });

      expect(hashPasswordMock).toHaveBeenCalledWith("Password123!");

      expect(userCreateMock).toHaveBeenCalledWith({
        data: {
          username: "testuser",
          email: "test@example.com",
          passwordHash: "hashed-password",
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

      expect(result.email).toBe("test@example.com");
      expect(result.username).toBe("testuser");
    });

    it("rejects an existing email", async () => {
      userFindUniqueMock.mockResolvedValueOnce({
        id: "existing-user",
        email: "test@example.com",
      });

      await expect(
        signupUser("testuser", "test@example.com", "Password123!"),
      ).rejects.toThrow("EMAIL_ALREADY_EXISTS");

      expect(userCreateMock).not.toHaveBeenCalled();
      expect(hashPasswordMock).not.toHaveBeenCalled();
    });

    it("rejects an existing username", async () => {
      userFindUniqueMock
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({
          id: "existing-user",
          username: "testuser",
        });

      await expect(
        signupUser("testuser", "test@example.com", "Password123!"),
      ).rejects.toThrow("USERNAME_ALREADY_EXISTS");

      expect(userCreateMock).not.toHaveBeenCalled();
    });
  });

  describe("loginUser", () => {
    const verifiedUser = {
      id: "user-123",
      username: "testuser",
      email: "test@example.com",
      passwordHash: "hashed-password",
      isEmailVerified: true,
      createdAt: new Date("2026-12-07T10:00:00.000Z"),
      tokenVersion: 0,
    };

    it("allows a verified user to sign in", async () => {
      userFindUniqueMock.mockResolvedValue(verifiedUser);

      const result = await loginUser(
        " TEST@Example.COM ",
        "Password123!",
      );

      expect(userFindUniqueMock).toHaveBeenCalledWith({
        where: { email: "test@example.com" },
      });

      expect(verifyPasswordMock).toHaveBeenCalledWith(
        "hashed-password",
        "Password123!",
      );

      expect(result).toEqual({
        id: "user-123",
        username: "testuser",
        email: "test@example.com",
        createdAt: verifiedUser.createdAt,
        tokenVersion: 0,
      });
    });

    it("blocks an unverified user from signing in", async () => {
      userFindUniqueMock.mockResolvedValue({
        ...verifiedUser,
        isEmailVerified: false,
      });

      await expect(
        loginUser("test@example.com", "Password123!"),
      ).rejects.toThrow("EMAIL_NOT_VERIFIED");
    });

    it("returns null when the user does not exist", async () => {
      userFindUniqueMock.mockResolvedValue(null);

      const result = await loginUser(
        "unknown@example.com",
        "Password123!",
      );

      expect(result).toBeNull();
      expect(verifyPasswordMock).not.toHaveBeenCalled();
    });

    it("returns null when the password is incorrect", async () => {
      userFindUniqueMock.mockResolvedValue(verifiedUser);
      verifyPasswordMock.mockResolvedValue(false);

      const result = await loginUser(
        "test@example.com",
        "WrongPassword!",
      );

      expect(result).toBeNull();
    });
  });
});
