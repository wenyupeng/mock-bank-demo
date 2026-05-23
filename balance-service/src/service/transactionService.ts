import Transaction from '../models/Transaction';
import Balance from '../models/Balance';
import {logInfo,logError} from '../config/logger';

interface TransactionParams{
    transactionType: string,
    transactionAmount: number,
    transactionDate: Date | string,
    fromAccountId: string,
    toAccountId: string,
}

export const createTransaction = async (transaction: TransactionParams) => {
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

    const fromAccount = await Balance.findOne({ accountId: fromAccountId });
    const toAccount = await Balance.findOne({ accountId: toAccountId });

    if (!fromAccount || !toAccount) {
        throw new Error('Both accounts must have balances before transfer');
    }

    if (fromAccount.balance < amount) {
        throw new Error('Insufficient balance');
    }

    const newTransaction = new Transaction({
        transactionId: crypto.randomUUID(),
        transactionType,
        transactionAmount: amount,
        transactionDate: transactionDate ? new Date(transactionDate) : new Date(),
        fromAccountId,
        toAccountId,
        status: 'pending',
    });        

    try{
        await newTransaction.save();
        await Balance.updateOne({ accountId: fromAccountId }, { $inc: { balance: -amount }, $set: { date: new Date() } });
        await Balance.updateOne({ accountId: toAccountId }, { $inc: { balance: amount }, $set: { date: new Date() } });
        logInfo(`Transaction created: ${newTransaction}`);
        newTransaction.status = 'completed';
        await newTransaction.save();
        logInfo(`Transaction status updated: ${newTransaction}`);
        return newTransaction;
    } catch(error) {
        logError(`Error creating transaction: ${error}`);
        throw error;
    }
}

export const getTransactionsByAccountId = async (accountId: string) => {
    const transactions = await Transaction.find({ $or: [{ fromAccountId: accountId }, { toAccountId: accountId }] }).sort({ transactionDate: -1 });
    return transactions;
}

export const getTransactionById = async (transactionId: string) => {
    const transaction = await Transaction.findOne({ transactionId });
    return transaction;
}
