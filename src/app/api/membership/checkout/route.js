import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { stripe } from "@/lib/stripe";

export async function POST() {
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

    // Create Membership Checkout Session
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",

      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "RecipeHub Premium Membership",
              description: "Lifetime Premium Membership",
            },
            unit_amount: 1000,
          },
          quantity: 1,
        },
      ],

      metadata: {
        userId: session.user.id,
        type: "membership",
      },

      success_url: `${headersList.get("origin")}/membership/success?session_id={CHECKOUT_SESSION_ID}`,

      cancel_url: `${headersList.get("origin")}/membership`,
    });

    return NextResponse.json({
      url: checkoutSession.url,
    });

  } catch (error) {
    console.error("Membership checkout error:", error);

    return NextResponse.json(
      { error: "Membership checkout failed" },
      { status: 500 }
    );
  }
}
