import * as cartService from "./cart.service.js";
import ApiResponse from "../../common/utils/api.response.js";

const createEvent = async (req, res) => {
  const data = req.body;
  const event = await cartService.createNewEvents(data, req.user.id);
  ApiResponse.created(res, "Event Created Successfully", event);
};

const eventDeletion = async (req, res) => {
  const eventId = req.params.eventId;
  const event = await cartService.deleteEvent(eventId, req.user.id);
  ApiResponse.ok(res, "Deletes Successfully", event);
};

const eventBooking = async (req, res) => {
  const bookedEvent = await cartService.bookEvent(req.body, req.user.id);
  ApiResponse.ok(res, "Event created successfully", bookedEvent);
};

const fetchAllServices = async (req, res) => {
  const services = await cartService.getAllServices(req.user.id);
  ApiResponse.ok(res, "Services Fetched...", services);
};

const stopService = async (req, res) => {
  const detail = await cartService.endService(
    req.params.serviceName,
    req.user.id,
  );
  ApiResponse.ok(res, "Service stopped..", detail);
};

const payment = async (req, res) => {
  const paymentInfo = await cartService.payForService(
    req.params.serviceName,
    req.user.id,
  );

  ApiResponse.ok(res, "Payment successful...", paymentInfo);
};

export {
  createEvent,
  eventDeletion,
  eventBooking,
  fetchAllServices,
  stopService,
  payment,
};
