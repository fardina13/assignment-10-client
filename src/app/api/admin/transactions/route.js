import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function GET() {
  try {
    // Verify logged-in user
    const session = await auth.api.getSession({
      headers: await headers(),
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

    // Fetch transactions from backend
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/admin/transactions`,
      {
        method: "GET",
        headers: {
          "x-admin-api-secret": process.env.ADMIN_API_SECRET,
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch transactions");
    }

    const transactions = await response.json();

    return NextResponse.json(transactions);

  } catch (error) {
    console.error("Admin transactions error:", error);

    return NextResponse.json(
      { message: "Failed to load transactions" },
      { status: 500 }
    );
  }
}
