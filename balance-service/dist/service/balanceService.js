"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createBalance = exports.updateBalance = exports.getBalance = void 0;
const Balance_1 = __importDefault(require("../models/Balance"));
const logger_1 = require("../config/logger");
const getBalance = async (accountId) => {
    try {
        const balance = await Balance_1.default.findOne({ accountId });
        if (balance) {
            (0, logger_1.logInfo)(`Balance for account ${accountId} found`);
            return balance;
        }
        else {
            (0, logger_1.logError)(`Balance for account ${accountId} not found`);
            return null;
        }
    }
    catch (error) {
        (0, logger_1.logError)(`Error getting balance for account ${accountId}: ${error.message}`);
        return null;
    }
};
exports.getBalance = getBalance;
const updateBalance = async (accountId, balance, updateDate) => {
    try {
        const updatedBalance = await Balance_1.default.findOneAndUpdate({ accountId }, { $set: { balance, date: updateDate } }, { new: true, upsert: true });
        if (updatedBalance) {
            (0, logger_1.logInfo)(`Balance for account ${accountId} updated`);
            return updatedBalance;
        }
        else {
            (0, logger_1.logError)(`Error updating balance for account ${accountId}`);
            return null;
        }
    }
    catch (error) {
        (0, logger_1.logError)(`Error updating balance for account ${accountId}: ${error.message}`);
        return null;
    }
};
exports.updateBalance = updateBalance;
const createBalance = async (accountId, balance, createdDate) => {
    try {
        const savedBalance = await Balance_1.default.findOneAndUpdate({ accountId }, { $setOnInsert: { accountId }, $set: { balance, date: createdDate } }, { new: true, upsert: true });
        if (savedBalance) {
            (0, logger_1.logInfo)(`Balance for account ${accountId} created`);
            return savedBalance;
        }
        else {
            (0, logger_1.logError)(`Error creating balance for account ${accountId}`);
            return null;
        }
    }
    catch (error) {
        (0, logger_1.logError)(`Error creating balance for account ${accountId}: ${error.message}`);
        return null;
    }
};
exports.createBalance = createBalance;
