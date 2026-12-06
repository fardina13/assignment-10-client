"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

const MembershipSuccessContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("Verifying your payment...");

  useEffect(() => {
    const verifyMembership = async () => {
      if (!sessionId) {
        setStatus("error");
        setMessage("Payment session was not found.");
        return;
      }

      try {
        const response = await fetch("/api/membership/verify", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ sessionId }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Payment verification failed.");
        }

        setStatus("success");
        setMessage("Your Premium Membership is now active!");
      } catch (error) {
        setStatus("error");
        setMessage(error.message);
      }
    };

    verifyMembership();
  }, [sessionId]);

  return (
    <div className="w-full max-w-lg rounded-2xl border border-[#3D2439]/10 bg-white p-8 text-center shadow-sm">
      {status === "loading" && (
        <>
          <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-4 border-[#A61D87]/20 border-t-[#A61D87]" />
          <h1 className="text-2xl font-bold text-[#3D2439]">
            Verifying Payment
          </h1>
        </>
      )}

      {status === "success" && (
        <>
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
            ✓
          </div>
          <h1 className="text-3xl font-bold text-[#3D2439]">
            Welcome to Premium!
          </h1>
        </>
      )}

      {status === "error" && (
        <>
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl text-red-600">
            !
          </div>
          <h1 className="text-2xl font-bold text-[#3D2439]">
            Verification Failed
          </h1>
        </>
      )}

      <p className="mt-3 text-gray-600">{message}</p>

      {status !== "loading" && (
        <button
          onClick={() => router.push("/")}
          className="mt-7 rounded-full bg-[#A61D87] px-7 py-3 font-semibold text-white transition hover:bg-[#3D2439]"
        >
          Back to Home
        </button>
      )}
    </div>
  );
};

const MembershipSuccessFallback = () => (
  <div className="w-full max-w-lg rounded-2xl border border-[#3D2439]/10 bg-white p-8 text-center shadow-sm">
    <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-4 border-[#A61D87]/20 border-t-[#A61D87]" />
    <h1 className="text-2xl font-bold text-[#3D2439]">Verifying Payment</h1>
    <p className="mt-3 text-gray-600">Verifying your payment...</p>
  </div>
);

const MembershipSuccessPage = () => {
  return (
    <main className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <Suspense fallback={<MembershipSuccessFallback />}>
        <MembershipSuccessContent />
      </Suspense>
    </main>
  );
};

export default MembershipSuccessPage;
