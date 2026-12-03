"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const MembershipPage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubscribe = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/membership/checkout", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to start checkout.");
      }

      if (!data.url) {
        throw new Error("Checkout URL was not received.");
      }

      window.location.href = data.url;
    } catch (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[75vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#3D2439]/10 bg-white shadow-lg">
        <div className="bg-[#3D2439] px-6 py-10 text-center text-white sm:px-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-pink-200">
            RecipeHub Membership
          </p>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Become a Premium Member
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/75">
            Enjoy more freedom and take your recipe sharing experience to the
            next level.
          </p>
        </div>

        <div className="px-6 py-9 sm:px-10">
          <div className="text-center">
            <p className="text-sm font-medium text-gray-500">
              One-time payment
            </p>

            <div className="mt-2 flex items-center justify-center gap-2">
              <span className="text-5xl font-bold text-[#3D2439]">$10</span>
              <span className="text-sm text-gray-500">/ Lifetime</span>
            </div>
          </div>

          <div className="my-8 h-px bg-gray-100" />

          <h2 className="mb-5 text-lg font-bold text-[#3D2439]">
            Premium Benefits
          </h2>

          <ul className="space-y-4">
            <li className="flex items-center gap-3 text-gray-700">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pink-100 text-sm text-[#A61D87]">
                ✓
              </span>
              Exclusive Premium Member Badge
            </li>

            <li className="flex items-center gap-3 text-gray-700">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pink-100 text-sm text-[#A61D87]">
                ✓
              </span>
              Unlimited Recipe Creation
            </li>

            <li className="flex items-center gap-3 text-gray-700">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pink-100 text-sm text-[#A61D87]">
                ✓
              </span>
              Lifetime Access — No Monthly Fees
            </li>
          </ul>

          {error && (
            <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            onClick={handleSubscribe}
            disabled={loading}
            className="mt-8 w-full rounded-full bg-[#A61D87] px-6 py-3.5 font-semibold text-white transition hover:bg-[#3D2439] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Redirecting to Checkout..." : "Get Premium Membership"}
          </button>

          <p className="mt-4 text-center text-xs text-gray-400">
            Secure one-time payment powered by Stripe.
          </p>
        </div>
      </div>
    </main>
  );
};

export default MembershipPage;
