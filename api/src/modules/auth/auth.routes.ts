import { Router } from "express";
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
import { authenticate } from "../../middleware/auth.js";
import { passwordResetRateLimiter } from "../../middleware/password-reset-rate-limit.js";
import { emailVerificationRateLimiter } from "../../middleware/email-verification-rate-limit.js";

const router = Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/me", authenticate, getCurrentUser);
router.post("/logout", logout);
router.post("/change-password", authenticate, changePassword);

router.post("/forgot-password", passwordResetRateLimiter, forgotPassword);
router.post("/reset-password", passwordResetRateLimiter, resetPassword);
router.get(
  "/validate-reset-token",
  passwordResetRateLimiter,
  validateResetToken,
);

router.get("/verify-email", verifyEmail);

router.post(
  "/resend-verification",
  emailVerificationRateLimiter,
  resendVerificationEmail,
);

export default router;
