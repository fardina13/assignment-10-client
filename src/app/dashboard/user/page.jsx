"use client";

import { useEffect, useState } from "react";
import { useSession, authClient } from "@/lib/auth-client";

import StatsGrid from "@/components/dashboard/stats-grid";
import PremiumBadge from "@/components/dashboard/premium-badge";

import {
  ChefHat,
  Heart,
  ThumbsUp,
} from "lucide-react";

const UserDashboard = () => {
  const { data: session, isPending } = useSession();

  const [userStats, setUserStats] = useState([
    {
      title: "Total Recipes",
      value: 0,
      icon: ChefHat,
      href: "/dashboard/user/my-recipes",
    },
    {
      title: "Total Favorites",
      value: 0,
      icon: Heart,
      href: "/dashboard/user/favourites",
    },
    {
      title: "Total Likes Received",
      value: 0,
      icon: ThumbsUp,
      description: "Across all your recipes",
    },
  ]);

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

  // Fetch Dashboard Statistics
  useEffect(() => {
    if (isPending || !session?.user?.id) return;

    let ignore = false;

    const fetchDashboardStats = async () => {
      try {
        const userId = session.user.id;

        // Get JWT token from Better Auth
        const tokenResponse = await authClient.token();
        const token =
          tokenResponse?.data?.token || tokenResponse?.token;

        if (!token) {
          throw new Error(
            "Authentication token not found. Please login again."
          );
        }

        const [recipesRes, favoritesRes] = await Promise.all([
          fetch(`${baseUrl}/users/${userId}/recipes`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }),

          fetch(`${baseUrl}/users/${userId}/favorites`, {
            cache: "no-store",
          }),
        ]);

        if (!recipesRes.ok) {
          throw new Error("Failed to fetch your recipes.");
        }

        if (!favoritesRes.ok) {
          throw new Error("Failed to fetch your favorites.");
        }

        const recipes = await recipesRes.json();
        const favorites = await favoritesRes.json();

        const totalLikes = recipes.reduce(
          (total, recipe) => total + (recipe.likesCount || 0),
          0
        );

        if (!ignore) {
          setUserStats([
            {
              title: "Total Recipes",
              value: recipes.length,
              icon: ChefHat,
              href: "/dashboard/user/my-recipes",
            },
            {
              title: "Total Favorites",
              value: favorites.length,
              icon: Heart,
              href: "/dashboard/user/favourites",
            },
            {
              title: "Total Likes Received",
              value: totalLikes,
              icon: ThumbsUp,
              description: "Across all your recipes",
            },
          ]);
        }
      } catch (error) {
        console.error("Dashboard statistics error:", error);
      }
    };

    fetchDashboardStats();

    return () => {
      ignore = true;
    };
  }, [session?.user?.id, isPending, baseUrl]);

  if (isPending) {
    return (
      <div className="text-[#3D2439] p-5">
        Loading...
      </div>
    );
  }

  const user = session?.user;

  return (
    <div className="space-y-8">
      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#EAE4EB] pb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-[#3D2439]">
            Overview
          </h2>

          <p className="text-sm text-[#958995] mt-2">
            Welcome back, {user?.name || "Recipe Lover"}.
            Here's your dashboard overview.
          </p>
        </div>

        {/* Premium Badge */}
        <PremiumBadge isPremium={user?.isPremium === true} />
      </div>

      {/* Statistics Cards */}
      <StatsGrid stats={userStats} />
    </div>
  );
};

export default UserDashboard;
