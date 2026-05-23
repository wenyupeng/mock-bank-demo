"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.transactionRoute = void 0;
const express_1 = require("express");
const transactionService_1 = require("../service/transactionService");
const logger_1 = require("../config/logger");
const transactionRoute = (0, express_1.Router)();
exports.transactionRoute = transactionRoute;
// GET /transaction/:transactionId
transactionRoute.get('/:transactionId', async (req, res) => {
    const transactionId = String(req.params.transactionId);
    (0, logger_1.logInfo)(`GET /transaction/${transactionId}`);
    if (!transactionId) {
        return res.status(400).json({ message: "Transaction ID is required" });
    }
    try {
        const transaction = await (0, transactionService_1.getTransactionById)(transactionId);
        if (!transaction) {
            return res.status(404).json({ message: "Transaction not found" });
        }
        res.status(200).json(transaction);
    }
    catch (error) {
        (0, logger_1.logError)(error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
});
// GET /transaction?accountId=123
transactionRoute.get('/', async (req, res) => {
    const accountId = req.query.accountId;
    (0, logger_1.logInfo)(`GET /transaction?accountId=${accountId}`);
    if (!accountId) {
        return res.status(400).json({ message: "Account ID is required" });
    }
    try {
        const transactions = await (0, transactionService_1.getTransactionsByAccountId)(accountId);
        res.status(200).json(transactions);
    }
    catch (error) {
        (0, logger_1.logError)(error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
});
// POST /transaction
transactionRoute.post('/', async (req, res) => {
    const transaction = req.body;
    (0, logger_1.logInfo)('POST /transaction');
    if (!transaction) {
        return res.status(400).json({ message: "Transaction data is required" });
    }
    try {
        const newTransaction = await (0, transactionService_1.createTransaction)(transaction);
        res.status(201).json(newTransaction);
    }
    catch (error) {
        (0, logger_1.logError)(error.message);
        res.status(400).json({ message: error.message });
    }
});
