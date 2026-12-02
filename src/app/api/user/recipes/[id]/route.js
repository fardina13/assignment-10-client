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

    const { id } = await params;
    const updatedData = await request.json();

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/users/recipes/${id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-user-api-secret": process.env.USER_API_SECRET,
          "x-user-id": session.user.id,
        },
        body: JSON.stringify(updatedData),
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("User recipe update error:", error);

    return NextResponse.json(
      { message: "Failed to update recipe" },
      { status: 500 }
    );
  }
}
