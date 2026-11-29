import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (session.user.role !== "admin") {
      return NextResponse.json(
        { message: "Forbidden" },
        { status: 403 }
      );
    }

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/admin/overview`,
      {
        headers: {
          "x-admin-api-secret": process.env.ADMIN_API_SECRET,
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch overview statistics");
    }

    const data = await response.json();

    return NextResponse.json(data);
  } catch (error) {
    console.error("Admin overview error:", error);

    return NextResponse.json(
      { message: "Failed to load overview" },
      { status: 500 }
    );
  }
}
