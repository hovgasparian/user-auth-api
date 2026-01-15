import express from "express";
import AuthController from "../controllers/auth.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";

const controller = new AuthController();
const router = express.Router();

router.post("/sign-up", controller.registration.bind(controller));
router.post("/sign-in", controller.login.bind(controller));
router.get("/:id", authMiddleware, controller.getUserById.bind(controller));

router.get("/", authMiddleware, controller.getAllUsers.bind(controller));

router.patch(
  "/:id/block",
  authMiddleware,
  controller.toggleBlockUser.bind(controller)
);


export default router;
