"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getPopularRecipes } from "@/lib/actions/recipes";

const PopularRecipes = () => {
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPopularRecipes = async () => {
            try {
                const data = await getPopularRecipes();
                setRecipes(data || []);
            } catch (error) {
                console.error("Popular recipes error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchPopularRecipes();
    }, []);

    if (!loading && recipes.length === 0) return null;

    return (
        <section className="bg-white py-30 md:py-20">
            <div className="max-w-5xl mx-auto px-4 md:px-6">

                {/* Section Header */}
                <div className="mb-8 text-center">
    <h2 className="text-2xl md:text-3xl font-bold text-[#3D2439]">
        Popular Recipes
    </h2>
    <p className="text-sm text-gray-500 mt-2">
        The highest liked recipes across our platform.
    </p>
</div>

                <div className="border-t border-gray-200" />

                {loading ? (
                    <p className="text-center py-12 text-gray-500">
                        Loading popular recipes...
                    </p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6">
                        {recipes.map((recipe, index) => {
                            const recipeImage = Array.isArray(recipe.image)
                                ? recipe.image[0]
                                : recipe.image;

                            return (
                                <Link
                                    key={recipe._id}
                                    href={`/recipe/${recipe._id}`}
                                    className="flex items-center gap-3 py-5 border-b border-gray-200 min-w-0 hover:bg-gray-50 transition px-2"
                                >
                                    {/* Ranking Number */}
                                    <span
                                        className={`shrink-0 w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold ${
                                            index < 3
                                                ? "bg-[#3D2439] text-white"
                                                : "bg-gray-100 text-gray-500"
                                        }`}
                                    >
                                        {index + 1}
                                    </span>

                                    {/* Recipe Image */}
                                    <div className="relative w-12 h-12 shrink-0 rounded-lg overflow-hidden bg-gray-100">
                                        {recipeImage && (
                                            <Image
                                                src={recipeImage}
                                                alt={recipe.recipeName}
                                                fill
                                                sizes="48px"
                                                className="object-cover"
                                            />
                                        )}
                                    </div>

                                    {/* Recipe Details */}
                                    <div className="min-w-0 flex-1">
                                        <h3 className="text-sm font-semibold text-gray-900 truncate">
                                            {recipe.recipeName}
                                        </h3>

                                        <p className="text-xs text-gray-500 mt-1 truncate">
                                            {recipe.author?.name || "Unknown"} 
                                            {" · "}
                                            {recipe.category || "Recipe"}
                                        </p>
                                    </div>

                                    {/* Likes */}
                                    <div className="shrink-0 flex items-center gap-1 text-gray-600">
                                        <span className="text-base">♡</span>
                                        <span className="text-xs font-medium">
                                            {recipe.likesCount || 0}
                                        </span>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}

                
            </div>
        </section>
    );
};

export default PopularRecipes;
