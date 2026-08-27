import mongoose from "mongoose";

const eventSchema = mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      required: true,
      minlength: 5,
      maxlength: 25,
      lowercase: true,
      unique: true,
    },

    description: {
      type: String,
      default: function () {
        return this.name;
      },
      required: true,
      minlength: 5,
      maxlength: 200,
    },

    capacity: {
      type: Number,
      required: true,
      min: 1,
    },

    consumedSlots: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: function (value) {
          return value <= this.capacity;
        },
        message: "Consumed slots cannot exceed total capacity",
      },
    },

    firstHourCost: {
      type: Number,
      required: true,
      min: 1,
    },

    additionalHourCost: {
      type: Number,
      required: true,
      min: 1,
    },
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

eventSchema.index({ vendorId: 1, name: 1 }, { unique: true });

export default mongoose.model("Event", eventSchema);
