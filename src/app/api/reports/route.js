import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function POST(request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { message: "Please login first" },
        { status: 401 }
      );
    }

    const { recipeId, reason } = await request.json();

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/reports`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-api-secret": process.env.USER_API_SECRET,
          "x-user-id": session.user.id,
          "x-user-email": session.user.email,
        },
        body: JSON.stringify({ recipeId, reason }),
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Recipe report error:", error);

    return NextResponse.json(
      { message: "Failed to submit report" },
      { status: 500 }
    );
  }
}
