"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, MouseEvent, useMemo, useState } from "react";
import { Account, Balance, Transaction } from "@/lib/bankingServices";

type Notice = { type: "success" | "error"; text: string };

async function readApi<T>(response: Response): Promise<T> {
  const payload = await response.json();

  if (!response.ok) {
    const message =
      typeof payload === "object" && payload !== null && "message" in payload
        ? String(payload.message)
        : "Request failed";
    throw new Error(message);
  }

  return payload as T;
}

export default function BankingPage() {
  const [accountForm, setAccountForm] = useState({
    accountId: "",
    accountType: "checking",
    openingBalance: "0",
  });
  const [balanceForm, setBalanceForm] = useState({
    accountId: "",
    amount: "0",
  });
  const [transactionForm, setTransactionForm] = useState({
    transactionType: "transfer" as Transaction["transactionType"],
    transactionAmount: "0",
    fromAccountId: "",
    toAccountId: "",
  });
  const [lookupAccountId, setLookupAccountId] = useState("");
  const [account, setAccount] = useState<Account | null>(null);
  const [balance, setBalance] = useState<Balance | null>(null);
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  const currentAmount = useMemo(
    () => Number.parseFloat(balanceForm.amount || "0"),
    [balanceForm.amount]
  );

  const showError = (error: unknown) => {
    setNotice({
      type: "error",
      text: error instanceof Error ? error.message : "Unexpected error",
    });
  };

  const loadBalance = async (accountId: string) => {
    const result = await readApi<{ balance: Balance | null }>(
      await fetch(`/api/balance?accountId=${encodeURIComponent(accountId)}`)
    );
    setBalance(result.balance);
    return result.balance;
  };

  const loadTransactions = async (accountId: string) => {
    const result = await readApi<Transaction[]>(
      await fetch(`/api/transactions?accountId=${encodeURIComponent(accountId)}`)
    );
    setTransactions(result);
    return result;
  };

  const createAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading("account");
    setNotice(null);

    try {
      const result = await readApi<Account>(
        await fetch("/api/accounts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            accountId: accountForm.accountId,
            accountType: accountForm.accountType,
          }),
        })
      );
      const openingBalance = Number.parseFloat(accountForm.openingBalance || "0");
      const balanceResult = await readApi<{ balance: Balance | null }>(
        await fetch("/api/balance", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            accountId: result.accountId,
            amount: Number.isFinite(openingBalance) ? openingBalance : 0,
          }),
        })
      );
      setAccount(result);
      setBalance(balanceResult.balance);
      setBalanceForm({
        accountId: result.accountId,
        amount: String(balanceResult.balance?.balance ?? openingBalance),
      });
      setLookupAccountId(result.accountId);
      setTransactionForm((value) => ({
        ...value,
        fromAccountId: value.fromAccountId || result.accountId,
      }));
      setNotice({ type: "success", text: "Account created with balance" });
    } catch (error) {
      showError(error);
    } finally {
      setLoading(null);
    }
  };

  const submitBalance = async (
    event: FormEvent<HTMLFormElement> | MouseEvent<HTMLButtonElement>,
    method: "POST" | "PUT"
  ) => {
    event.preventDefault();
    setLoading(method === "POST" ? "create-balance" : "update-balance");
    setNotice(null);

    try {
      const result = await readApi<{ balance: Balance | null }>(
        await fetch("/api/balance", {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            accountId: balanceForm.accountId,
            amount: currentAmount,
          }),
        })
      );
      setBalance(result.balance);
      setLookupAccountId(balanceForm.accountId);
      setNotice({
        type: "success",
        text: method === "POST" ? "Balance created" : "Balance updated",
      });
    } catch (error) {
      showError(error);
    } finally {
      setLoading(null);
    }
  };

  const getBalance = async () => {
    if (!lookupAccountId.trim()) {
      setNotice({ type: "error", text: "Enter an account ID first" });
      return;
    }

    setLoading("lookup");
    setNotice(null);

    try {
      const result = { balance: await loadBalance(lookupAccountId) };
      setBalance(result.balance);
      setBalanceForm((value) => ({ ...value, accountId: lookupAccountId }));
      setNotice({ type: "success", text: "Balance loaded" });
    } catch (error) {
      showError(error);
    } finally {
      setLoading(null);
    }
  };

  const createTransaction = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading("transaction");
    setNotice(null);

    try {
      const result = await readApi<Transaction | null>(
        await fetch("/api/transactions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...transactionForm,
            transactionAmount: Number.parseFloat(
              transactionForm.transactionAmount || "0"
            ),
            transactionDate: new Date().toISOString(),
          }),
        })
      );
      setTransaction(result);
      setLookupAccountId(transactionForm.fromAccountId);
      await loadBalance(transactionForm.fromAccountId);
      await loadTransactions(transactionForm.fromAccountId);
      setNotice({ type: "success", text: "Transfer completed" });
    } catch (error) {
      showError(error);
    } finally {
      setLoading(null);
    }
  };

  const getTransactions = async () => {
    if (!lookupAccountId.trim()) {
      setNotice({ type: "error", text: "Enter an account ID first" });
      return;
    }

    setLoading("transactions");
    setNotice(null);

    try {
      const result = await loadTransactions(lookupAccountId);
      setTransactions(result);
      setNotice({ type: "success", text: "Transactions loaded" });
    } catch (error) {
      showError(error);
    } finally {
      setLoading(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#f7f7f2] text-[#1f2933]">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <Link href="/" className="text-sm font-medium text-[#2d6a4f]">
              Back home
            </Link>
            <h1 className="mt-3 text-4xl font-bold">Mock Bank Workspace</h1>
            <p className="mt-2 max-w-2xl text-base text-[#52616b]">
              Manage accounts, balances, and transfers through account-service
              and balance-service.
            </p>
          </div>
          <Image
            src="/account-card.svg"
            alt="Account card"
            width={260}
            height={164}
            priority
            className="h-auto w-full max-w-[260px]"
          />
        </div>

        {notice && (
          <div
            className={`border px-4 py-3 text-sm ${
              notice.type === "success"
                ? "border-[#95d5b2] bg-[#d8f3dc] text-[#1b4332]"
                : "border-[#f4a261] bg-[#fff3e6] text-[#9c4221]"
            }`}
          >
            {notice.text}
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-2">
          <form
            onSubmit={createAccount}
            className="border border-[#d9ded7] bg-white p-5 shadow-sm"
          >
            <h2 className="text-xl font-semibold">Create Account</h2>
            <div className="mt-5 grid gap-4">
              <label className="grid gap-2 text-sm font-medium">
                Account ID
                <input
                  required
                  value={accountForm.accountId}
                  onChange={(event) =>
                    setAccountForm((value) => ({
                      ...value,
                      accountId: event.target.value,
                    }))
                  }
                  className="border border-[#cbd5d0] px-3 py-2"
                  placeholder="ACC-1001"
                />
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Account Type
                <select
                  value={accountForm.accountType}
                  onChange={(event) =>
                    setAccountForm((value) => ({
                      ...value,
                      accountType: event.target.value,
                    }))
                  }
                  className="border border-[#cbd5d0] px-3 py-2"
                >
                  <option value="checking">Checking</option>
                  <option value="savings">Savings</option>
                  <option value="credit">Credit</option>
                </select>
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Opening Balance
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={accountForm.openingBalance}
                  onChange={(event) =>
                    setAccountForm((value) => ({
                      ...value,
                      openingBalance: event.target.value,
                    }))
                  }
                  className="border border-[#cbd5d0] px-3 py-2"
                />
              </label>
              <button
                type="submit"
                className="bg-[#1b4332] px-4 py-2 font-semibold text-white disabled:opacity-60"
                disabled={loading === "account"}
              >
                {loading === "account" ? "Creating..." : "Create Account"}
              </button>
            </div>
            {account && (
              <div className="mt-5 border-t border-[#edf1ed] pt-4 text-sm text-[#52616b]">
                <p>Account ID: {account.accountId}</p>
                <p>Type: {account.accountType}</p>
                {account._id && <p>Mongo ID: {account._id}</p>}
              </div>
            )}
          </form>

          <form
            onSubmit={(event) => submitBalance(event, "POST")}
            className="border border-[#d9ded7] bg-white p-5 shadow-sm"
          >
            <h2 className="text-xl font-semibold">Balance</h2>
            <div className="mt-5 grid gap-4">
              <label className="grid gap-2 text-sm font-medium">
                Account ID
                <input
                  required
                  value={balanceForm.accountId}
                  onChange={(event) =>
                    setBalanceForm((value) => ({
                      ...value,
                      accountId: event.target.value,
                    }))
                  }
                  className="border border-[#cbd5d0] px-3 py-2"
                  placeholder="ACC-1001"
                />
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Amount
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={balanceForm.amount}
                  onChange={(event) =>
                    setBalanceForm((value) => ({
                      ...value,
                      amount: event.target.value,
                    }))
                  }
                  className="border border-[#cbd5d0] px-3 py-2"
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="submit"
                  className="bg-[#2d6a4f] px-4 py-2 font-semibold text-white disabled:opacity-60"
                  disabled={loading === "create-balance"}
                >
                  Create Balance
                </button>
                <button
                  type="button"
                  onClick={(event) => submitBalance(event, "PUT")}
                  className="border border-[#2d6a4f] px-4 py-2 font-semibold text-[#2d6a4f] disabled:opacity-60"
                  disabled={loading === "update-balance"}
                >
                  Update Balance
                </button>
              </div>
            </div>
            {balance && (
              <div className="mt-5 border-t border-[#edf1ed] pt-4 text-sm text-[#52616b]">
                <p>Account ID: {balance.accountId}</p>
                <p>Balance: ${balance.balance.toFixed(2)}</p>
              </div>
            )}
          </form>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <form
            onSubmit={createTransaction}
            className="border border-[#d9ded7] bg-white p-5 shadow-sm"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-semibold">Transfer</h2>
              <Image
                src="/money-flow.svg"
                alt="Money flow"
                width={160}
                height={90}
                className="h-auto w-full max-w-[160px]"
              />
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="grid gap-2 text-sm font-medium">
                Transaction Type
                <div className="border border-[#cbd5d0] bg-[#f7f7f2] px-3 py-2">
                  Transfer
                </div>
              </div>
              <label className="grid gap-2 text-sm font-medium">
                Amount
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={transactionForm.transactionAmount}
                  onChange={(event) =>
                    setTransactionForm((value) => ({
                      ...value,
                      transactionAmount: event.target.value,
                    }))
                  }
                  className="border border-[#cbd5d0] px-3 py-2"
                />
              </label>
              <label className="grid gap-2 text-sm font-medium">
                From Account ID
                <input
                  required
                  value={transactionForm.fromAccountId}
                  onChange={(event) =>
                    setTransactionForm((value) => ({
                      ...value,
                      fromAccountId: event.target.value,
                    }))
                  }
                  className="border border-[#cbd5d0] px-3 py-2"
                  placeholder="ACC-1001"
                />
              </label>
              <label className="grid gap-2 text-sm font-medium">
                To Account ID
                <input
                  required
                  value={transactionForm.toAccountId}
                  onChange={(event) =>
                    setTransactionForm((value) => ({
                      ...value,
                      toAccountId: event.target.value,
                    }))
                  }
                  className="border border-[#cbd5d0] px-3 py-2"
                  placeholder="ACC-2001"
                />
              </label>
            </div>
            <button
              type="submit"
              className="mt-5 bg-[#1b4332] px-4 py-2 font-semibold text-white disabled:opacity-60"
              disabled={loading === "transaction"}
            >
              {loading === "transaction" ? "Submitting..." : "Submit Transfer"}
            </button>
            {transaction && (
              <div className="mt-5 border-t border-[#edf1ed] pt-4 text-sm text-[#52616b]">
                <p>Transaction ID: {transaction.transactionId ?? "pending"}</p>
                <p>Status: {transaction.status ?? "submitted"}</p>
              </div>
            )}
          </form>

          <section className="border border-[#d9ded7] bg-white p-5 shadow-sm">
            <h2 className="text-xl font-semibold">Lookup</h2>
            <div className="mt-5 grid gap-3">
              <input
                value={lookupAccountId}
                onChange={(event) => setLookupAccountId(event.target.value)}
                className="border border-[#cbd5d0] px-3 py-2"
                placeholder="Account ID"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={getBalance}
                  className="bg-[#457b9d] px-4 py-2 font-semibold text-white disabled:opacity-60"
                  disabled={loading === "lookup"}
                >
                  Get Balance
                </button>
                <button
                  type="button"
                  onClick={getTransactions}
                  className="border border-[#457b9d] px-4 py-2 font-semibold text-[#315f7c] disabled:opacity-60"
                  disabled={loading === "transactions"}
                >
                  Get Transactions
                </button>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              {transactions.map((item) => (
                <article
                  key={item.transactionId ?? item._id}
                  className="border border-[#edf1ed] p-3 text-sm"
                >
                  <p className="font-semibold">
                    {item.transactionType} ${item.transactionAmount}
                  </p>
                  <p className="text-[#52616b]">
                    {item.fromAccountId} to {item.toAccountId}
                  </p>
                  <p className="text-[#52616b]">{item.status}</p>
                </article>
              ))}
              {transactions.length === 0 && (
                <p className="text-sm text-[#52616b]">No transactions loaded.</p>
              )}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
