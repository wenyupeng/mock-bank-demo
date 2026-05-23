"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTransactionById = exports.getTransactionsByAccountId = exports.createTransaction = void 0;
const Transaction_1 = __importDefault(require("../models/Transaction"));
const Balance_1 = __importDefault(require("../models/Balance"));
const logger_1 = require("../config/logger");
const createTransaction = async (transaction) => {
    const { transactionType, transactionAmount, transactionDate, fromAccountId, toAccountId } = transaction;
    const amount = Number(transactionAmount);
    if (transactionType !== 'transfer') {
        throw new Error('Only transfer transactions are supported');
    }
    if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error('Transaction amount must be greater than 0');
    }
    if (!fromAccountId || !toAccountId) {
        throw new Error('From account ID and to account ID are required');
    }
    if (fromAccountId === toAccountId) {
        throw new Error('From account and to account must be different');
    }
    const fromAccount = await Balance_1.default.findOne({ accountId: fromAccountId });
    const toAccount = await Balance_1.default.findOne({ accountId: toAccountId });
    if (!fromAccount || !toAccount) {
        throw new Error('Both accounts must have balances before transfer');
    }
    if (fromAccount.balance < amount) {
        throw new Error('Insufficient balance');
    }
    const newTransaction = new Transaction_1.default({
        transactionId: crypto.randomUUID(),
        transactionType,
        transactionAmount: amount,
        transactionDate: transactionDate ? new Date(transactionDate) : new Date(),
        fromAccountId,
        toAccountId,
        status: 'pending',
    });
    try {
        await newTransaction.save();
        await Balance_1.default.updateOne({ accountId: fromAccountId }, { $inc: { balance: -amount }, $set: { date: new Date() } });
        await Balance_1.default.updateOne({ accountId: toAccountId }, { $inc: { balance: amount }, $set: { date: new Date() } });
        (0, logger_1.logInfo)(`Transaction created: ${newTransaction}`);
        newTransaction.status = 'completed';
        await newTransaction.save();
        (0, logger_1.logInfo)(`Transaction status updated: ${newTransaction}`);
        return newTransaction;
    }
    catch (error) {
        (0, logger_1.logError)(`Error creating transaction: ${error}`);
        throw error;
    }
};
exports.createTransaction = createTransaction;
const getTransactionsByAccountId = async (accountId) => {
    const transactions = await Transaction_1.default.find({ $or: [{ fromAccountId: accountId }, { toAccountId: accountId }] }).sort({ transactionDate: -1 });
    return transactions;
};
exports.getTransactionsByAccountId = getTransactionsByAccountId;
const getTransactionById = async (transactionId) => {
    const transaction = await Transaction_1.default.findOne({ transactionId });
    return transaction;
};
exports.getTransactionById = getTransactionById;
