import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function GET() {
  try {
    const requestHeaders = await headers();

    // Verify logged-in user
    const session = await auth.api.getSession({
      headers: requestHeaders,
    });

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Verify admin role
    if (session.user.role !== "admin") {
      return NextResponse.json(
        { message: "Forbidden" },
        { status: 403 }
      );
    }

    // Get JWT token
    const { token } = await auth.api.getToken({
      headers: requestHeaders,
    });

    if (!token) {
      return NextResponse.json(
        { message: "Authentication token not found" },
        { status: 401 }
      );
    }

    // Fetch transactions from backend
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/admin/transactions`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

    const transactions = await response.json();

    return NextResponse.json(transactions, {
      status: response.status,
    });

  } catch (error) {
    console.error("Admin transactions error:", error);

    return NextResponse.json(
      { message: "Failed to load transactions" },
      { status: 500 }
    );
  }
}
