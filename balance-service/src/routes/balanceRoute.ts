import { Router, Request, Response } from "express";
import { getBalance, createBalance, updateBalance } from "../service/balanceService";
import { logInfo, logError } from "../config/logger";

const balanceRoute = Router();

balanceRoute.get("/", async (req: Request, res: Response) => {
    const accountId = req.query.accountId as string;
    if (!accountId) {
        return res.status(400).json({ error: "Account ID is required" });
    }

    try {
        const balance = await getBalance(accountId);
        res.status(200).json({ balance });
    } catch (error: any) {
        logError(error.message);
        res.status(500).json({ error: error.message });
    }
});

balanceRoute.post("/", async (req: Request, res: Response) => {
    const { accountId, amount } = req.body;
    const balanceAmount = Number(amount);
    const date = new Date();

    if (!accountId || !Number.isFinite(balanceAmount)) {
        return res.status(400).json({ error: "Account ID and valid amount are required" });
    }

    try {
        const balance = await createBalance(accountId, balanceAmount, date);
        if (!balance) {
            return res.status(500).json({ error: "Balance creation failed" });
        }
        res.status(201).json({ balance });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

balanceRoute.put("/", async (req: Request, res: Response) => {
    const { accountId, amount } = req.body;
    const balanceAmount = Number(amount);
    const updateDate = new Date();

    if (!accountId || !Number.isFinite(balanceAmount)) {
        return res.status(400).json({ error: "Account ID and valid amount are required" });
    }

    try {
        const balance = await updateBalance(accountId, balanceAmount, updateDate);
        if (!balance) {
            return res.status(500).json({ error: "Balance update failed" });
        }
        res.status(200).json({ balance });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export {balanceRoute};
