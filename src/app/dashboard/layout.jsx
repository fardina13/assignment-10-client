"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import AdminDashboardSidebar from "@/components/dashboard/AdminDashboardSidebar";

import { Loader2 } from "lucide-react";

const DashboardLayout = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();

  const { data: session, isPending } = useSession();

  const user = session?.user;
  const isAdmin = user?.role === "admin";
  const isAdminRoute = pathname.startsWith("/dashboard/admin");

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      window.location.replace("/");
      return;
    }

    if (isAdminRoute && !isAdmin) {
      router.replace("/dashboard/user");
    }
  }, [isPending, user, isAdmin, isAdminRoute, router]);

  if (
    isPending ||
    !user ||
    (isAdminRoute && !isAdmin)
  ) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#FAFAFA]">
        <Loader2
          className="animate-spin text-[#A61D87]"
          size={35}
        />

        <p className="text-sm text-[#958995]">
          Checking authentication...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex">
      {isAdminRoute ? (
        <AdminDashboardSidebar />
      ) : (
        <DashboardSidebar />
      )}

      <main className="flex-1 min-w-0 p-5 md:p-8 lg:p-10">
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
