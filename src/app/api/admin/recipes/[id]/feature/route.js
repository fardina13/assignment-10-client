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
    const { isFeatured } = await request.json();

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/admin/recipes/${id}/feature`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-api-secret": process.env.ADMIN_API_SECRET,
        },
        body: JSON.stringify({ isFeatured }),
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Feature recipe API error:", error);

    return NextResponse.json(
      { message: "Failed to update recipe" },
      { status: 500 }
    );
  }
}
