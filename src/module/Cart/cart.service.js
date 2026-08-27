import ApiError from "../../common/utils/api.error.js";
import User from "../auth/auth.model.js";
import Event from "./cart.model.js";
import Booking from "./cart.booking.model.js";
import mongoose from "mongoose";
import { ROLES } from "../../common/utils/constants.js";

const createNewEvents = async (data, userId) => {
  const user = await User.findById(userId);
  if (!user)
    throw ApiError.notfound("User does not exist so cant create event");
  if (user.role !== ROLES.VENDOR)
    throw ApiError.forbidden("Only vendor can perform this operation");

  const { name, description, capacity, firstHourCost, additionalHourCost } =
    data;
  const existingEvent = await Event.findOne({ name });
  if (existingEvent)
    throw ApiError.conflict("Event Service with this name already exists");

  const newEvent = await Event.create({
    name,
    description,
    capacity,
    firstHourCost,
    additionalHourCost,
    vendorId: user.id,
  });

  return newEvent;
};

// --------------
// delete event  |
// --------------
const deleteEvent = async (eventId, user) => {
  const event = await Event.findById(eventId);
  if (!event) throw ApiError.badRequest("No such event exist");

  // here we have avoid ed db call cause we get role and id from authenticate middleware
  if (user.role !== "admin" && event.vendorId.toString() !== user.id)
    throw ApiError.forbidden("You are not allowed to perform this action");

  await Event.findByIdAndDelete(eventId);
  return { message: `${event.name} event deleted successfully` };
};

// --------------
// book event    |
// --------------
const bookEvent = async (data, userId) => {
  const { name, slotsBooked } = data;
  const serviceName = name.toLowerCase();

  // start session
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // check if service exist in event
    const eventExists = await Event.findOne({ name: serviceName }).session(
      session,
    );
    if (!eventExists) {
      throw ApiError.badRequest(
        "Inavalid service name or service does not exist",
      );
    }

    // check if  required slots are available
    if (slotsBooked > eventExists.capacity - eventExists.consumedSlots) {
      throw ApiError.badRequest("Not enough slots available");
    }

    // store service info in user(find user first)
    const user = await User.findById({ _id: userId })
      .select("+services")
      .session(session);
    if (!user) throw ApiError.notfound("User not found");
    user.services.push({
      serviceName,
      serviceStartTime: new Date(),
      slotsBooked,
    });

    await user.save({ session });

    // store data in bookings

    // logs to check if data actually exists
    // console.log({
    //   userId: user._id,
    //   eventId: eventExists._id,
    //   slotsBooked,
    //   startTime: new Date(),
    // });

    const bookedService = new Booking({
      user: user._id,
      event: eventExists._id,
      slotsBooked,
      startTime: new Date(),
    });

    await bookedService.save({ session });

    // commented due to mongodb behave fishy when used create with second arguement(session used here)
    // const bookedService = await Booking.create(
    //   {
    //     user: user._id,
    //     event: eventExists._id,
    //     slotsBooked,
    //     startTime: new Date(),
    //   },
    //   { session },
    // );
    // update consumed slots
    eventExists.consumedSlots += slotsBooked;
    await eventExists.save({ session });

    const userObj = user.toObject();
    delete userObj.role;
    delete userObj.isVerified;

    const bookingObj = bookedService.toObject();
    delete bookingObj.__v;

    await session.commitTransaction();
    // session.endSession();

    return { user: userObj, bookedService: bookingObj };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

const getAllServices = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notfound("User not found");

  const allService = await Event.find({});
  if (!allService) throw ApiError.notfound("No booking service found");

  return allService;
};

// -------------------
// END SERVICE        |
// -------------------
const endService = async (serviceName, userId) => {
  if (!serviceName || !userId)
    throw ApiError.badRequest("Missing service name or userId");

  // start session
  const session = await mongoose.startSession();
  try {
    session.startTransaction();
    const name = serviceName.toLowerCase();

    const eventInfo = await Event.findOne({ name });
    if (!eventInfo) throw ApiError.notfound("No such event or service exists");

    const bookingInfo = await Booking.findOne({
      user: userId,
      event: eventInfo._id,
      status: "active",
    }).session(session);

    if (!bookingInfo) {
      throw ApiError.notfound(
        "Booking info not found. Please check servicename or userId",
      );
    }

    const user = await User.findById(userId)
      .select("+services")
      .session(session);
    if (!user) throw ApiError.notfound("User not found");

    let enrolled = false;
    let service = null;
    user.services.forEach((s) => {
      if (s.serviceName === name) {
        service = s;
        enrolled = true;
      }
    });

    if (!enrolled)
      throw ApiError.notfound("User is not enrolled in this service");

    // store end time
    bookingInfo.endTime = new Date();
    service.serviceEndTime = new Date();

    const durationMs = bookingInfo.endTime - bookingInfo.startTime;
    const durationHours = durationMs / (1000 * 60 * 60);
    const totalCost =
      eventInfo.firstHourCost * service.slotsBooked +
      service.slotsBooked *
        eventInfo.additionalHourCost *
        Math.max(0, durationHours - 1);

    bookingInfo.status = "completed";
    bookingInfo.totalCost = totalCost;
    service.totalCost = totalCost;

    eventInfo.consumedSlots = eventInfo.consumedSlots - service.slotsBooked;

    await user.save({ session });
    await bookingInfo.save({ session });
    await eventInfo.save({ session });

    await session.commitTransaction();
    // session.endSession();

    return { user, bookingInfo, eventInfo };
  } catch (error) {
    await session.abortTransaction();
    // session.endSession();
    // throw ApiError.serverError("End Service transaction failed");
    throw error;
  } finally {
    session.endSession();
  }
};

const payForService = async (serviceName, userId) => {
  if (!serviceName || !userId)
    throw ApiError.badRequest("Service name or userId missing");

  const name = serviceName.toLowerCase();

  const session = await mongoose.startSession();

  try {
    session.startTransaction();
    const eventInfo = await Event.findOne({ name }).session(session);
    if (!eventInfo) throw ApiError.notfound("No such event exists");

    const bookingInfo = await Booking.findOne({
      user: userId,
      event: eventInfo._id,
      status: "completed",
      paymentStatus: "PENDING",
    }).session(session);

    if (!bookingInfo) throw ApiError.notfound("No such booking details found.");

    const user = await User.findById(userId)
      .select("+services")
      .session(session);
    if (!user)
      throw ApiError.notfound("Can't proceed cause user doesn't exist");

    const service = user.services.find((s) => s.serviceName === name);
    if (!service) throw ApiError.notfound("Service not found");

    service.paymentStatus = "PAID";
    bookingInfo.paymentStatus = "PAID";
    bookingInfo.paidAt = new Date();
    await user.save({ session });
    await bookingInfo.save({ session });

    const userObj = user.toObject();
    const bookingObject = bookingInfo.toObject();
    delete userObj.isVerified;
    delete bookingObject.__v;
    await session.commitTransaction();

    return { user: userObj, bookingObject };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export {
  createNewEvents,
  deleteEvent,
  getAllServices,
  bookEvent,
  endService,
  payForService,
};
