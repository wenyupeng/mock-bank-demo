export interface Account {
  _id?: string;
  accountId: string;
  accountType: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Balance {
  _id?: string;
  accountId: string;
  balance: number;
  date?: string;
  createdDate?: string;
  updateDate?: string;
}

export interface Transaction {
  _id?: string;
  transactionId?: string;
  transactionType: "deposit" | "withdrawal" | "transfer";
  transactionAmount: number;
  transactionDate: string;
  fromAccountId: string;
  toAccountId: string;
  status?: string;
}

export const accountServiceUrl =
  process.env.ACCOUNT_SERVICE_URL ?? "http://localhost:3001";

export const balanceServiceUrl =
  process.env.BALANCE_SERVICE_URL ?? "http://localhost:3000";

interface ServiceRequestOptions {
  method?: string;
  body?: unknown;
}

export async function serviceRequest<T>(
  url: string,
  options: ServiceRequestOptions = {}
): Promise<T> {
  const response = await fetch(url, {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
  });

  const contentType = response.headers.get("content-type");
  const payload = contentType?.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "object" && payload !== null && "message" in payload
        ? String(payload.message)
        : typeof payload === "object" && payload !== null && "error" in payload
          ? String(payload.error)
          : `Service request failed with status ${response.status}`;
    throw new Error(message);
  }

  return payload as T;
}
