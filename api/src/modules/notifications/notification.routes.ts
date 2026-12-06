import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import {
  getNotificationsController,
  markNotificationReadController,
  markAllNotificationsReadController,
  clearNotificationsController,
} from "./notification.controller.js";

const router = Router();

router.get("/", authenticate, getNotificationsController);
router.patch("/read-all", authenticate, markAllNotificationsReadController);
router.patch("/:id/read", authenticate, markNotificationReadController);
router.delete("/", authenticate, clearNotificationsController);

export default router;