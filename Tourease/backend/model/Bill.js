const mongoose = require("mongoose");

const BillSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    bookingId: {
      type: Number,
      required: true,
      unique: true,
    },
    amount: {
      type: Number,
      required: true,
      min: [0, "Amount cannot be negative"],
    },
    description: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["unpaid", "paid", "cancelled", "rejected", "partial pay"],
      default: "unpaid",
    },
    adminChanged: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Bill = mongoose.model("Bill", BillSchema);

module.exports = Bill;
