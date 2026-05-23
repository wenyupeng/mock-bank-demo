"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const TransactionType_1 = require("./TransactionType");
const transactionSchema = new mongoose_1.default.Schema({
    transactionId: {
        type: String,
        required: true,
        unique: true,
    },
    transactionType: {
        type: String,
        enum: Object.values(TransactionType_1.TransactionType),
        required: true,
    },
    transactionAmount: {
        type: Number,
        required: true,
    },
    transactionDate: {
        type: Date,
        required: true,
    },
    fromAccountId: {
        type: String,
        required: true,
    },
    toAccountId: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        required: true,
    },
});
const Transaction = mongoose_1.default.model("Transaction", transactionSchema);
exports.default = Transaction;
