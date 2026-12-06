"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getFeaturedRecipes } from "@/lib/actions/recipes";
import RecipeCard from "@/components/recipes/RecipeCard";

const FeaturedRecipes = () => {
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFeaturedRecipes = async () => {
            try {
                const data = await getFeaturedRecipes();
                setRecipes(data || []);
            } catch (error) {
                console.error("Featured recipes error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchFeaturedRecipes();
    }, []);

    if (!loading && recipes.length === 0) return null;

    return (
        <section className="bg-[#FFFDFC] py-30">
            <div className="mx-auto w-full max-w-[1440px] px-5 md:px-10 lg:px-16">

                <div className="text-center mb-10">
                    <p className="text-sm font-semibold tracking-widest uppercase text-[#A61D87] mb-3">
                        Handpicked For You
                    </p>

                    <h2 className="text-3xl md:text-4xl font-bold text-[#3D2439] mb-4">
                        Featured Recipes
                    </h2>

                    <p className="text-gray-500 max-w-2xl mx-auto">
                        Explore our specially selected recipes, chosen by the RecipeHub team.
                    </p>
                </div>

                {loading ? (
                    <p className="text-center py-10 text-gray-500">
                        Loading featured recipes...
                    </p>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                        {recipes.map((recipe) => (
                            <RecipeCard key={recipe._id} recipe={recipe} />
                        ))}
                    </div>
                )}

                

            </div>
        </section>
    );
};

export default FeaturedRecipes;
