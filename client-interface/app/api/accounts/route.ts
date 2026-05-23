import { NextRequest, NextResponse } from "next/server";
import {
  Account,
  accountServiceUrl,
  serviceRequest,
} from "@/lib/bankingServices";

export async function GET(request: NextRequest) {
  const accountId = request.nextUrl.searchParams.get("accountId");

  if (!accountId) {
    return NextResponse.json(
      { message: "accountId is required" },
      { status: 400 }
    );
  }

  try {
    const account = await serviceRequest<Account>(
      `${accountServiceUrl}/api/accounts/${encodeURIComponent(accountId)}`
    );
    return NextResponse.json(account);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Account lookup failed" },
      { status: 502 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const account = await serviceRequest<Account>(
      `${accountServiceUrl}/api/accounts`,
      {
        method: "POST",
        body,
      }
    );
    return NextResponse.json(account, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Account creation failed" },
      { status: 502 }
    );
  }
}
