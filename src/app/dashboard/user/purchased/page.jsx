"use client";

import { useEffect, useState } from "react";
import { useSession, authClient } from "@/lib/auth-client";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Loader2 } from "lucide-react";

const PurchasedRecipesPage = () => {
  const { data: session } = useSession();

  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  
useEffect(() => {
  const fetchPurchasedRecipes = async () => {
    if (!session?.user?.id) return;

    try {
      setLoading(true);
      setError("");

      // Get JWT token from Better Auth
      const tokenResponse = await authClient.token();
      const token =
        tokenResponse?.data?.token || tokenResponse?.token;

      if (!token) {
        throw new Error(
          "Authentication token not found. Please login again."
        );
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/users/${session.user.id}/purchased`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch purchased recipes");
      }

      const data = await response.json();
      setRecipes(data);

    } catch (error) {
      console.error(error);
      setError("Could not load purchased recipes.");
    } finally {
      setLoading(false);
    }
  };

  fetchPurchasedRecipes();
}, [session?.user?.id]);
 

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#A61D87]" size={32} />
      </div>
    );
  }

  return (
    <section className="w-full">
      {/* Page Header */}
      <div className="mb-7 border-b border-[#E9E2EA] pb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-[#3D2439]">
          Purchased Recipes
        </h1>

        <p className="text-sm text-[#8B7D89] mt-2">
          Recipes you've unlocked
        </p>
      </div>

      {error ? (
        <p className="text-red-500 text-sm">{error}</p>
      ) : recipes.length === 0 ? (
        <div className="bg-white border border-[#E9E2EA] rounded-xl p-10 text-center">
          <ShoppingBag
            size={40}
            className="mx-auto text-[#A61D87] mb-4"
          />

          <h2 className="text-xl font-semibold text-[#3D2439]">
            No Purchased Recipes Yet
          </h2>

          <p className="text-[#8B7D89] mt-2 mb-6">
            Your purchased recipes will appear here.
          </p>

          <Link
            href="/browse-recipes"
            className="inline-block bg-[#A61D87] text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-[#86166D] transition"
          >
            Browse Recipes
          </Link>
        </div>
      ) : (
        <>
          <div className="bg-white border border-[#E9E2EA] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead>
                  <tr className="border-b border-[#E9E2EA] bg-[#FCFAFC]">
                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-[#8B7D89]">
                      Recipe
                    </th>

                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-[#8B7D89]">
                      Author
                    </th>

                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-[#8B7D89]">
                      Amount Paid
                    </th>

                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-[#8B7D89]">
                      Date
                    </th>

                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-[#8B7D89]">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {recipes.map((recipe) => (
                    <tr
                      key={recipe.purchaseId}
                      className="border-b border-[#F0EBF0] last:border-b-0 hover:bg-[#FCFAFC] transition"
                    >
                      {/* Recipe */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-11 h-11 rounded-lg overflow-hidden shrink-0 bg-[#F2EAF3]">
                            {recipe.image ? (
                              <Image
                                src={recipe.image}
                                alt={recipe.recipeName}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            ) : (
                              <ShoppingBag className="w-full h-full p-3 text-[#A61D87]" />
                            )}
                          </div>

                          <span className="text-sm font-semibold text-[#3D2439]">
                            {recipe.recipeName}
                          </span>
                        </div>
                      </td>

                      {/* Author */}
                      <td className="px-5 py-4 text-sm text-[#8B7D89]">
  {recipe.author?.name ||
    recipe.authorName ||
    recipe.userName ||
    "Unknown"}
</td>

                      {/* Amount */}
                      <td className="px-5 py-4 text-sm font-semibold text-[#3D2439]">
                        ${Number(recipe.amount || 0).toFixed(2)}
                      </td>

                      {/* Purchase Date */}
                      <td className="px-5 py-4 text-sm text-[#8B7D89]">
                        {recipe.purchasedAt
                          ? new Date(recipe.purchasedAt).toLocaleDateString(
                              "en-GB"
                            )
                          : "N/A"}
                      </td>

                      {/* Action */}
                      <td className="px-5 py-4">
                        <Link
                          href={`/recipe/${recipe._id}`}
                          className="inline-block border border-[#E9E2EA] rounded-lg px-4 py-2 text-xs font-semibold text-[#3D2439] hover:bg-[#A61D87] hover:text-white hover:border-[#A61D87] transition"
                        >
                          View Recipe
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-xs text-[#8B7D89] mt-4">
            Total purchased recipes: {recipes.length}
          </p>
        </>
      )}
    </section>
  );
};

export default PurchasedRecipesPage;
