import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function POST(request) {
  try {
    // Check logged-in user
    const headersList = await headers();

    const session = await auth.api.getSession({
      headers: headersList,
    });

    if (!session) {
      return NextResponse.json(
        { error: "Please login first" },
        { status: 401 }
      );
    }

    const { sessionId } = await request.json();

    if (!sessionId) {
      return NextResponse.json(
        { error: "Session ID is required" },
        { status: 400 }
      );
    }

    // Verify Stripe payment
    const checkoutSession =
      await stripe.checkout.sessions.retrieve(sessionId);

    if (
      checkoutSession.payment_status !== "paid" ||
      checkoutSession.mode !== "payment" ||
      checkoutSession.amount_total !== 1000 ||
      checkoutSession.currency !== "usd"
    ) {
      return NextResponse.json(
        { error: "Invalid or incomplete payment" },
        { status: 400 }
      );
    }

    const { userId, type } = checkoutSession.metadata || {};

    if (
      type !== "membership" ||
      userId !== session.user.id
    ) {
      return NextResponse.json(
        { error: "Unauthorized payment verification" },
        { status: 403 }
      );
    }

    // Save membership and activate Premium
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/membership/activate`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-purchase-secret": process.env.PURCHASE_SECRET_KEY,
        },
        body: JSON.stringify({
          userId,
          sessionId: checkoutSession.id,
          amount: checkoutSession.amount_total / 100,
          paymentStatus: checkoutSession.payment_status,
          transactionId:
            typeof checkoutSession.payment_intent === "string"
              ? checkoutSession.payment_intent
              : checkoutSession.payment_intent?.id,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || "Failed to activate membership"
      );
    }

    return NextResponse.json({
      success: true,
      message: "Premium membership activated successfully",
    });

  } catch (error) {
    console.error("Membership verification error:", error);

    return NextResponse.json(
      { error: "Membership verification failed" },
      { status: 500 }
    );
  }
}
