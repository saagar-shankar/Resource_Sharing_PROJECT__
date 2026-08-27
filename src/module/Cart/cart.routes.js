import { Router } from "express";
import * as controller from "./cart.controller.js";
import { authenticate, authorized } from "../auth/auth.middleware.js";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../../common/middleware/validate.middleware.js";
import BookEvents from "./dto/bookEvents.dto.js";
import EventCreation from "./dto/createEvents.dto.js";
import EndEvent from "./dto/endEvent.dto.js";

const router = Router();

router.post(
  "/create-events",
  authenticate,
  authorized("vendor", "admin"),
  validateBody(EventCreation),
  controller.createEvent,
);

router.delete(
  "/event/:eventId",
  authenticate,
  authorized("admin"),
  controller.eventDeletion,
);

router.post(
  "/book-events",
  authenticate,
  authorized("customer"),
  validateBody(BookEvents),
  controller.eventBooking,
);

router.patch(
  "/services/:serviceName/end",
  authenticate,
  authorized("customer"),
  controller.stopService,
);

router.patch(
  "/services/:serviceName/pay",
  authenticate,
  authorized("customer"),
  controller.payment,
);

router.get("/all-events", authenticate, controller.fetchAllServices);

export default router;
