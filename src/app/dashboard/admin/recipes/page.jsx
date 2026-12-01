"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const AdminRecipesPage = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const response = await fetch("/api/admin/recipes", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load recipes");
        }

        setRecipes(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRecipes();
  }, []);

  const handleFeature = async (recipe) => {
    try {
      setUpdatingId(recipe._id);

      const newStatus = !recipe.isFeatured;

      const response = await fetch(
        `/api/admin/recipes/${recipe._id}/feature`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            isFeatured: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update recipe");
      }

      setRecipes((prevRecipes) =>
        prevRecipes.map((item) =>
          item._id === recipe._id
            ? { ...item, isFeatured: newStatus }
            : item
        )
      );

      setToast(
        newStatus
          ? "Recipe featured successfully!"
          : "Recipe unfeatured successfully!"
      );

      setTimeout(() => setToast(""), 3000);
    } catch (err) {
      setToast(err.message);
      setTimeout(() => setToast(""), 3000);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#3D2439]">
          Manage Recipes
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          View and manage all recipes submitted to RecipeHub.
        </p>
      </div>

      {toast && (
        <div className="rounded-lg border border-[#EAE4EB] bg-white px-4 py-3 text-sm text-[#3D2439]">
          {toast}
        </div>
      )}

      <div className="rounded-xl border border-[#EAE4EB] bg-white p-5">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-semibold text-[#3D2439]">
            All Recipes
          </h2>
          <span className="text-sm text-gray-500">
            Total: {recipes.length}
          </span>
        </div>

        {loading ? (
          <p className="py-10 text-center text-gray-500">
            Loading recipes...
          </p>
        ) : error ? (
          <p className="py-10 text-center text-red-500">{error}</p>
        ) : recipes.length === 0 ? (
          <p className="py-10 text-center text-gray-500">
            No recipes found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#EAE4EB] text-gray-500">
                  <th className="px-3 py-3 font-medium">Recipe</th>
                  <th className="px-3 py-3 font-medium">Category</th>
                  <th className="px-3 py-3 font-medium">Price</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {recipes.map((recipe) => {
                  const recipeImage = Array.isArray(recipe.image)
                    ? recipe.image[0]
                    : recipe.image;

                  return (
                    <tr
                      key={recipe._id}
                      className="border-b border-[#F1EDF1] last:border-0"
                    >
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                            {recipeImage && (
                              <Image
                                src={recipeImage}
                                alt={recipe.recipeName || "Recipe"}
                                fill
                                sizes="56px"
                                unoptimized
                                className="object-cover"
                              />
                            )}
                          </div>

                          <span className="font-medium text-[#3D2439]">
                            {recipe.recipeName || "Untitled"}
                          </span>
                        </div>
                      </td>

                      <td className="px-3 py-4 text-gray-600">
                        {recipe.category || "—"}
                      </td>

                      <td className="px-3 py-4 text-gray-600">
                        ${recipe.price ?? 0}
                      </td>

                      <td className="px-3 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            recipe.isFeatured
                              ? "bg-purple-50 text-[#A61D87]"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {recipe.isFeatured ? "Featured" : "Regular"}
                        </span>
                      </td>

                      <td className="px-3 py-4 text-right">
                        <button
                          onClick={() => handleFeature(recipe)}
                          disabled={updatingId === recipe._id}
                          className={`mr-2 rounded-lg px-3 py-1.5 text-xs font-medium transition disabled:opacity-50 ${
                            recipe.isFeatured
                              ? "border border-[#EAE4EB] text-[#3D2439] hover:bg-gray-50"
                              : "bg-[#A61D87] text-white hover:bg-[#86166D]"
                          }`}
                        >
                          {updatingId === recipe._id
                            ? "Updating..."
                            : recipe.isFeatured
                              ? "Unfeature"
                              : "Feature"}
                        </button>

                        <button
                          disabled
                          className="mr-2 rounded-lg border border-[#EAE4EB] px-3 py-1.5 text-xs text-gray-400"
                        >
                          Edit
                        </button>

                        <button
                          disabled
                          className="rounded-lg border border-red-100 px-3 py-1.5 text-xs text-red-300"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminRecipesPage;
