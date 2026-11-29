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
      `${process.env.NEXT_PUBLIC_BASE_URL}/admin/users`,
      {
        headers: {
          "x-admin-api-secret": process.env.ADMIN_API_SECRET,
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch users");
    }

    const users = await response.json();

    return NextResponse.json(users);
  } catch (error) {
    console.error("Admin users error:", error);

    return NextResponse.json(
      { message: "Failed to fetch users" },
      { status: 500 }
    );
  }
}

// Block or Unblock a user
async function updateUserStatus(request, action) {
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

    const { userId } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { message: "User ID is required" },
        { status: 400 }
      );
    }

    const endpoint = action === "block" ? "block" : "unblock";

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/admin/users/${userId}/${endpoint}`,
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
    console.error("Update user status error:", error);

    return NextResponse.json(
      { message: "Failed to update user status" },
      { status: 500 }
    );
  }
}

// Update user status using Better Auth Admin Plugin
export async function PATCH(request) {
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

    const { userId, action } = await request.json();

    if (!userId || !["block", "unblock"].includes(action)) {
      return NextResponse.json(
        { message: "Invalid request" },
        { status: 400 }
      );
    }

    if (action === "block") {
      await auth.api.banUser({
        body: {
          userId,
          banReason: "Blocked by admin",
        },
        headers: await headers(),
      });
    } else {
      await auth.api.unbanUser({
        body: {
          userId,
        },
        headers: await headers(),
      });
    }

    return NextResponse.json({
      success: true,
      message:
        action === "block"
          ? "User blocked successfully"
          : "User unblocked successfully",
    });
  } catch (error) {
    console.error("User status update error:", error);

    return NextResponse.json(
      { message: error.message || "Failed to update user status" },
      { status: 500 }
    );
  }
}
