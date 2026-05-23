import { NextRequest, NextResponse } from "next/server";
import {
  Transaction,
  balanceServiceUrl,
  serviceRequest,
} from "@/lib/bankingServices";

export async function GET(request: NextRequest) {
  const accountId = request.nextUrl.searchParams.get("accountId");
  const transactionId = request.nextUrl.searchParams.get("transactionId");

  if (!accountId && !transactionId) {
    return NextResponse.json(
      { message: "accountId or transactionId is required" },
      { status: 400 }
    );
  }

  try {
    const path = transactionId
      ? `/api/transaction/${encodeURIComponent(transactionId)}`
      : `/api/transaction?accountId=${encodeURIComponent(accountId as string)}`;
    const result = await serviceRequest<Transaction | Transaction[]>(
      `${balanceServiceUrl}${path}`
    );
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Transaction lookup failed" },
      { status: 502 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const transaction = await serviceRequest<Transaction | null>(
      `${balanceServiceUrl}/api/transaction`,
      {
        method: "POST",
        body,
      }
    );
    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Transaction creation failed" },
      { status: 502 }
    );
  }
}
