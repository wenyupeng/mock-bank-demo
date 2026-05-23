"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.balanceRoute = void 0;
const express_1 = require("express");
const balanceService_1 = require("../service/balanceService");
const logger_1 = require("../config/logger");
const balanceRoute = (0, express_1.Router)();
exports.balanceRoute = balanceRoute;
balanceRoute.get("/", async (req, res) => {
    const accountId = req.query.accountId;
    if (!accountId) {
        return res.status(400).json({ error: "Account ID is required" });
    }
    try {
        const balance = await (0, balanceService_1.getBalance)(accountId);
        res.status(200).json({ balance });
    }
    catch (error) {
        (0, logger_1.logError)(error.message);
        res.status(500).json({ error: error.message });
    }
});
balanceRoute.post("/", async (req, res) => {
    const { accountId, amount } = req.body;
    const balanceAmount = Number(amount);
    const date = new Date();
    if (!accountId || !Number.isFinite(balanceAmount)) {
        return res.status(400).json({ error: "Account ID and valid amount are required" });
    }
    try {
        const balance = await (0, balanceService_1.createBalance)(accountId, balanceAmount, date);
        if (!balance) {
            return res.status(500).json({ error: "Balance creation failed" });
        }
        res.status(201).json({ balance });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
balanceRoute.put("/", async (req, res) => {
    const { accountId, amount } = req.body;
    const balanceAmount = Number(amount);
    const updateDate = new Date();
    if (!accountId || !Number.isFinite(balanceAmount)) {
        return res.status(400).json({ error: "Account ID and valid amount are required" });
    }
    try {
        const balance = await (0, balanceService_1.updateBalance)(accountId, balanceAmount, updateDate);
        if (!balance) {
            return res.status(500).json({ error: "Balance update failed" });
        }
        res.status(200).json({ balance });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
