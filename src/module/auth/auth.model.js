import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { ROLES } from "../../common/utils/constants.js";

const serviceSchema = mongoose.Schema({
  serviceName: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },

  serviceStartTime: {
    type: Date,
    required: [true, "Clock in time required"],
  },

  slotsBooked: {
    type: Number,
    required: true,
    default: 1,
    min: 1,
  },

  serviceEndTime: {
    type: Date,
    required: false,
  },

  totalCost: {
    type: Number,
    required: false,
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
});

const userSchema = mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      required: [true, "Name can't be blank"],
      minlength: 4,
      maxlength: 60,
    },

    email: {
      type: String,
      unique: true,
      required: [true, "Email cant be empty"],
      minlength: 5,
      maxlength: 50,
      trim: true,
      lowercase: true,
    },

    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.CUSTOMER,
      minlength: 5,
    },

    password: {
      type: String,
      required: [true, "Password can't be empty"],
      minlength: 8,
      maxlength: 20,
      select: false,
    },

    services: {
      type: [serviceSchema],
      select: false,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    verificationToken: {
      type: String,
      select: false,
    },

    verificationTokenExpires: {
      type: Date,
      select: false,
    },

    refreshToken: {
      type: String,
      select: false,
    },

    refreshTokenExpires: {
      type: Date,
      select: false,
    },

    resetPasswordToken: {
      type: String,
      select: false,
    },

    resetPasswordExpires: {
      type: Date,
      select: false,
    },
  },
  { timestamps: true },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

export default mongoose.model("User", userSchema);
