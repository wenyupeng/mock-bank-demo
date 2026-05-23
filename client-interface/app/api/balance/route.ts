import { NextRequest, NextResponse } from "next/server";
import {
  Balance,
  balanceServiceUrl,
  serviceRequest,
} from "@/lib/bankingServices";

interface BalanceResponse {
  balance: Balance | null;
}

export async function GET(request: NextRequest) {
  const accountId = request.nextUrl.searchParams.get("accountId");

  if (!accountId) {
    return NextResponse.json(
      { message: "accountId is required" },
      { status: 400 }
    );
  }

  try {
    const result = await serviceRequest<BalanceResponse>(
      `${balanceServiceUrl}/api/balance?accountId=${encodeURIComponent(accountId)}`
    );
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Balance lookup failed" },
      { status: 502 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await serviceRequest<BalanceResponse>(
      `${balanceServiceUrl}/api/balance`,
      {
        method: "POST",
        body,
      }
    );
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Balance creation failed" },
      { status: 502 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const result = await serviceRequest<BalanceResponse>(
      `${balanceServiceUrl}/api/balance`,
      {
        method: "PUT",
        body,
      }
    );
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Balance update failed" },
      { status: 502 }
    );
  }
}
