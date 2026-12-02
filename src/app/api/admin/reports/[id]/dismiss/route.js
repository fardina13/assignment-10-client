import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function PATCH(request, { params }) {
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

    const { id } = await params;

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/admin/reports/${id}/dismiss`,
      {
        method: "PATCH",
        headers: {
          "x-admin-api-secret": process.env.ADMIN_API_SECRET,
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Dismiss report API error:", error);

    return NextResponse.json(
      { message: "Failed to dismiss report" },
      { status: 500 }
    );
  }
}
