import mongoose from "mongoose";
import User from "../auth/auth.model.js";
import Event from "./cart.model.js";

const bookingSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },

    slotsBooked: {
      type: Number,
      required: true,
      min: 1,
    },

    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      required: false,
    },

    status: {
      type: String,
      enum: ["active", "cancelled", "completed"],
      default: "active",
    },

    totalCost: {
      type: Number,
      required: false,
      min: 0,
    },
    
    paymentStatus: {
      type: String,
      enum: ["PENDING", "FAILED", "PAID"],
      default: "PENDING",
    },

    paidAt: {
      type: Date,
      required: false,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Booking", bookingSchema);
