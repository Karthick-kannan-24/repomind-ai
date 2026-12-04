import { Router } from "express";
import { signup, login, getCurrentUser, logout, changePassword } from "./auth.controller.js";
import { authenticate } from "../../middleware/auth.js";

const router = Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/me", authenticate, getCurrentUser);
router.post("/logout", logout);
router.post("/change-password", authenticate, changePassword);

export default router;