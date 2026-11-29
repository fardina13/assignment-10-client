"use client";

import { useEffect, useState } from "react";
import {
  Users,
  BookOpen,
  Crown,
  Flag,
} from "lucide-react";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalRecipes: 0,
    totalPremiumMembers: 0,
    totalReports: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const response = await fetch("/api/admin/overview");

        if (!response.ok) {
          throw new Error("Failed to fetch overview");
        }

        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error("Overview error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, []);

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
    },
    {
      title: "Total Recipes",
      value: stats.totalRecipes,
      icon: BookOpen,
    },
    {
      title: "Premium Members",
      value: stats.totalPremiumMembers,
      icon: Crown,
    },
    {
      title: "Total Reports",
      value: stats.totalReports,
      icon: Flag,
    },
  ];

  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-bold text-[#3D2439]">
        Dashboard Overview
      </h1>

      <p className="text-[#8B7D89] mt-2">
        Welcome to RecipeHub Admin Dashboard.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mt-8">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="bg-white border border-[#EAE4EB] rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#8B7D89]">
                    {card.title}
                  </p>

                  <h2 className="text-3xl font-bold text-[#3D2439] mt-3">
                    {loading ? "..." : card.value}
                  </h2>
                </div>

                <div className="w-12 h-12 rounded-xl bg-[#F8F2F7] flex items-center justify-center">
                  <Icon
                    size={23}
                    strokeWidth={1.8}
                    className="text-[#A61D87]"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminDashboard;
