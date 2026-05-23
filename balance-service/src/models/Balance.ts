import mongoose from "mongoose";

const balanceSchema = new mongoose.Schema({
  accountId: {
    type: String,
    required: true,
    unique: true,
  },
  balance: {
    type: Number,
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
    required: true,
  },
});

const Balance = mongoose.model("Balance", balanceSchema);

export default Balance;
