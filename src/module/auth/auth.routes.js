import { Router } from "express";
import RegisterDto from "./dto/register.dto.js";
import LoginDto from "./dto/login.dto.js";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../../common/middleware/validate.middleware.js";
import { authenticate } from "./auth.middleware.js";
import * as controller from "./auth.controller.js";

const router = Router();

router.post("/register", validateBody(RegisterDto), controller.register);
router.post("/login", validateBody(LoginDto), controller.login);
router.post("/logout", authenticate, controller.logout);
router.get("/me", authenticate, controller.me);
router.post("/refresh-token", controller.refresh);

export default router;
