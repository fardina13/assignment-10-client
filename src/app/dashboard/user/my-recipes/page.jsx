"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import {
  ChefHat,
  Plus,
  Clock,
  Pencil,
  Trash2,
  Eye,
  Loader2,
  BookOpen,
  X,
  ImagePlus,
} from "lucide-react";

import { useSession, authClient } from "@/lib/auth-client";

const MyRecipes = () => {
  const { data: session, isPending } = useSession();

  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  // Edit Modal States
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [newImage, setNewImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [saving, setSaving] = useState(false);

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

  // Fetch JWT Token
  const getToken = async () => {
    const tokenResponse = await authClient.token();

    const token =
      tokenResponse?.data?.token || tokenResponse?.token;

    if (!token) {
      throw new Error(
        "Authentication token not found. Please login again."
      );
    }

    return token;
  };

  // Fetch logged-in user's recipes
  useEffect(() => {
    if (isPending || !session?.user?.id) return;

    let ignore = false;

    const fetchMyRecipes = async () => {
      try {
        setLoading(true);

        const token = await getToken();

        const res = await fetch(
          `${baseUrl}/users/${session.user.id}/recipes`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));

          throw new Error(
            errorData.message || "Failed to fetch recipes."
          );
        }

        const data = await res.json();

        if (!ignore) {
          setRecipes(data || []);
        }
      } catch (error) {
        console.error("Fetch my recipes error:", error);

        if (!ignore) {
          window.alert(
            error.message || "Unable to load your recipes."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchMyRecipes();

    return () => {
      ignore = true;
    };
  }, [session?.user?.id, isPending, baseUrl]);

  // Open Edit Modal
  const handleEdit = (recipe) => {
    const recipeImage = Array.isArray(recipe.image)
      ? recipe.image[0] || ""
      : recipe.image || "";

    setEditingRecipe(recipe);

    setEditForm({
      recipeName: recipe.recipeName || "",
      category: recipe.category || "",
      cuisineType: recipe.cuisineType || "",
      difficulty: recipe.difficulty || "Easy",
      preparationTime: recipe.preparationTime || "",
      ingredients: recipe.ingredients?.length
        ? recipe.ingredients
        : [""],
      instructions: recipe.instructions?.length
        ? recipe.instructions
        : [""],
      image: recipeImage,
    });

    setImagePreview(recipeImage);
    setNewImage(null);
  };

  // Close Edit Modal
  const closeEditModal = () => {
    setEditingRecipe(null);
    setEditForm({});
    setNewImage(null);
    setImagePreview("");
  };

  // Handle Input Changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle Ingredients and Instructions
  const handleArrayChange = (field, index, value) => {
    const updatedArray = [...editForm[field]];
    updatedArray[index] = value;

    setEditForm((prev) => ({
      ...prev,
      [field]: updatedArray,
    }));
  };

  const addArrayField = (field) => {
    setEditForm((prev) => ({
      ...prev,
      [field]: [...prev[field], ""],
    }));
  };

  const removeArrayField = (field, index) => {
    if (editForm[field].length === 1) return;

    setEditForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  // Handle Image Change
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      window.alert("Please select a valid image.");
      e.target.value = "";
      return;
    }

    setNewImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // Update Recipe
  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      let updatedImage = editForm.image;

      // Upload new image to ImgBB
      if (newImage) {
        const formData = new FormData();
        formData.append("image", newImage);

        const uploadRes = await fetch(
          `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`,
          {
            method: "POST",
            body: formData,
          }
        );

        const uploadData = await uploadRes.json();

        if (!uploadRes.ok || !uploadData.success) {
          throw new Error("Image upload failed.");
        }

        updatedImage = uploadData.data.url;
      }

      const updatedData = {
        ...editForm,
        preparationTime: Number(editForm.preparationTime),
        ingredients: editForm.ingredients.filter(
          (item) => item.trim()
        ),
        instructions: editForm.instructions.filter(
          (item) => item.trim()
        ),
        image: updatedImage,
      };

      const res = await fetch(
        `/api/user/recipes/${editingRecipe._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updatedData),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || "Failed to update recipe."
        );
      }

      // Update local recipe list
      setRecipes((prev) =>
        prev.map((recipe) =>
          recipe._id === editingRecipe._id
            ? { ...recipe, ...updatedData }
            : recipe
        )
      );

      window.alert("Recipe updated successfully!");
      closeEditModal();
    } catch (error) {
      console.error("Update recipe error:", error);

      window.alert(
        error.message || "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete Recipe
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this recipe?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      const token = await getToken();

      const res = await fetch(`${baseUrl}/recipes/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));

        throw new Error(
          errorData.message || "Failed to delete recipe."
        );
      }

      setRecipes((prev) =>
        prev.filter((recipe) => recipe._id !== id)
      );

      window.alert("Recipe deleted successfully!");
    } catch (error) {
      console.error("Delete recipe error:", error);

      window.alert(
        error.message || "Something went wrong."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Loading State
  if (isPending || loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2
          className="animate-spin text-[#A61D87]"
          size={35}
        />

        <p className="text-sm text-[#958995]">
          Loading your recipes...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-7">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EAE4EB] pb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-11 h-11 rounded-xl bg-[#F8EDF6] flex items-center justify-center">
              <ChefHat
                size={23}
                className="text-[#A61D87]"
              />
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-[#3D2439]">
              My Recipes
            </h1>
          </div>

          <p className="text-sm text-[#958995]">
            Manage and organize your delicious creations.
          </p>
        </div>

        <Link
          href="/dashboard/user/add-recipe"
          className="inline-flex items-center justify-center gap-2 bg-[#A61D87] hover:bg-[#86156D] text-white px-5 py-3 rounded-lg text-sm font-semibold transition-colors"
        >
          <Plus size={18} />
          Add Recipe
        </Link>
      </div>

      {/* Recipe Count */}
      <div className="bg-white border border-[#EAE4EB] rounded-xl p-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-[#F8EDF6] flex items-center justify-center">
          <BookOpen
            size={23}
            className="text-[#A61D87]"
          />
        </div>

        <div>
          <p className="text-2xl font-bold text-[#3D2439]">
            {recipes.length}
          </p>

          <p className="text-xs text-[#958995]">
            Published Recipes
          </p>
        </div>
      </div>

      {/* Empty State */}
      {recipes.length === 0 ? (
        <div className="bg-white border border-[#EAE4EB] rounded-xl py-16 px-5 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#F8EDF6] flex items-center justify-center mb-5">
            <ChefHat
              size={30}
              className="text-[#A61D87]"
            />
          </div>

          <h2 className="text-xl font-bold text-[#3D2439]">
            No Recipes Yet!
          </h2>

          <p className="text-sm text-[#958995] mt-2 max-w-sm mx-auto">
            You haven't shared any recipes yet. Start sharing
            your favorite dishes with the community.
          </p>

          <Link
            href="/dashboard/user/add-recipe"
            className="inline-flex items-center gap-2 mt-6 bg-[#A61D87] text-white px-5 py-3 rounded-lg text-sm font-semibold hover:bg-[#86156D] transition-colors"
          >
            <Plus size={17} />
            Create Your First Recipe
          </Link>
        </div>
      ) : (
        /* Recipes Table */
        <div className="bg-white border border-[#EAE4EB] rounded-xl overflow-hidden">
          <div className="px-6 py-5 border-b border-[#EAE4EB]">
            <h2 className="text-lg font-bold text-[#3D2439]">
              All Recipes
            </h2>

            <p className="text-sm text-[#958995] mt-1">
              View, edit or delete your published recipes.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[850px]">
              <thead className="bg-[#FCF8FC] text-sm text-[#746477]">
                <tr>
                  <th className="px-6 py-5 font-semibold">
                    Recipe
                  </th>
                  <th className="px-6 py-5 font-semibold">
                    Category
                  </th>
                  <th className="px-6 py-5 font-semibold">
                    Cuisine
                  </th>
                  <th className="px-6 py-5 font-semibold">
                    Difficulty
                  </th>
                  <th className="px-6 py-5 font-semibold">
                    Preparation
                  </th>
                  <th className="px-6 py-5 font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EAE4EB]">
                {recipes.map((recipe) => {
                  const recipeImage = Array.isArray(recipe.image)
                    ? recipe.image[0]
                    : recipe.image;

                  return (
                    <tr
                      key={recipe._id}
                      className="hover:bg-[#FCF8FC] transition-colors"
                    >
                      {/* Recipe */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4">
                          <div className="relative w-14 h-14 shrink-0 rounded-lg overflow-hidden bg-[#F8EDF6]">
                            {recipeImage && (
                              <Image
                                src={recipeImage}
                                alt={recipe.recipeName || "Recipe"}
                                fill
                                sizes="56px"
                                className="object-cover"
                              />
                            )}
                          </div>

                          <div>
                            <p className="text-base font-semibold text-[#3D2439]">
                              {recipe.recipeName}
                            </p>

                            <p className="text-sm text-[#958995] mt-1">
                              {recipe.cuisineType}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-6 py-5">
                        <span className="inline-flex px-3 py-1.5 rounded-full bg-[#F8EDF6] text-[#A61D87] text-sm font-medium">
                          {recipe.category}
                        </span>
                      </td>

                      {/* Cuisine */}
                      <td className="px-6 py-5 text-base text-[#746477]">
                        {recipe.cuisineType}
                      </td>

                      {/* Difficulty */}
                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex px-3 py-1.5 rounded-full text-sm font-medium ${
                            recipe.difficulty === "Easy"
                              ? "bg-green-50 text-green-700"
                              : recipe.difficulty === "Medium"
                              ? "bg-yellow-50 text-yellow-700"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          {recipe.difficulty}
                        </span>
                      </td>

                      {/* Preparation Time */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2 text-base text-[#746477]">
                          <Clock size={17} />
                          {recipe.preparationTime} min
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/recipes/${recipe._id}`}
                            title="View Recipe"
                            className="p-2.5 rounded-lg border border-[#EAE4EB] text-[#746477] hover:text-[#A61D87] hover:border-[#A61D87] transition-colors"
                          >
                            <Eye size={17} />
                          </Link>

                          <button
                            onClick={() => handleEdit(recipe)}
                            title="Edit Recipe"
                            className="p-2.5 rounded-lg border border-[#E9C8E1] text-[#A61D87] hover:bg-[#F8EDF6] transition-colors"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => handleDelete(recipe._id)}
                            disabled={deletingId === recipe._id}
                            title="Delete Recipe"
                            className="p-2.5 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                          >
                            {deletingId === recipe._id ? (
                              <Loader2
                                size={17}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Recipe Modal */}
      {editingRecipe && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl max-h-[90vh] rounded-2xl shadow-xl overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#EAE4EB]">
              <div>
                <h2 className="text-xl font-bold text-[#3D2439]">
                  Edit Recipe
                </h2>

                <p className="text-sm text-[#958995] mt-1">
                  Update your recipe details.
                </p>
              </div>

              <button
                type="button"
                onClick={closeEditModal}
                disabled={saving}
                className="p-2 rounded-lg text-[#746477] hover:bg-[#F8EDF6] transition-colors"
              >
                <X size={21} />
              </button>
            </div>

            {/* Modal Form */}
            <form
              onSubmit={handleUpdate}
              className="overflow-y-auto p-6 space-y-5"
            >
              {/* Recipe Name */}
              <div>
                <label className="block text-sm font-semibold text-[#3D2439] mb-2">
                  Recipe Name
                </label>

                <input
                  type="text"
                  name="recipeName"
                  value={editForm.recipeName}
                  onChange={handleInputChange}
                  required
                  className="w-full border border-[#E9DCE8] rounded-lg px-4 py-3 text-sm outline-none focus:border-[#A61D87]"
                />
              </div>

              {/* Category and Cuisine */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#3D2439] mb-2">
                    Category
                  </label>

                  <input
                    type="text"
                    name="category"
                    value={editForm.category}
                    onChange={handleInputChange}
                    required
                    className="w-full border border-[#E9DCE8] rounded-lg px-4 py-3 text-sm outline-none focus:border-[#A61D87]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#3D2439] mb-2">
                    Cuisine Type
                  </label>

                  <input
                    type="text"
                    name="cuisineType"
                    value={editForm.cuisineType}
                    onChange={handleInputChange}
                    required
                    className="w-full border border-[#E9DCE8] rounded-lg px-4 py-3 text-sm outline-none focus:border-[#A61D87]"
                  />
                </div>
              </div>

              {/* Difficulty and Preparation Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#3D2439] mb-2">
                    Difficulty
                  </label>

                  <select
                    name="difficulty"
                    value={editForm.difficulty}
                    onChange={handleInputChange}
                    required
                    className="w-full border border-[#E9DCE8] rounded-lg px-4 py-3 text-sm outline-none focus:border-[#A61D87] bg-white"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#3D2439] mb-2">
                    Preparation Time (minutes)
                  </label>

                  <input
                    type="number"
                    name="preparationTime"
                    value={editForm.preparationTime}
                    onChange={handleInputChange}
                    min="1"
                    required
                    className="w-full border border-[#E9DCE8] rounded-lg px-4 py-3 text-sm outline-none focus:border-[#A61D87]"
                  />
                </div>
              </div>

              {/* Ingredients */}
              <div>
                <label className="block text-sm font-semibold text-[#3D2439] mb-2">
                  Ingredients
                </label>

                <div className="space-y-2">
                  {editForm.ingredients.map((ingredient, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={ingredient}
                        onChange={(e) =>
                          handleArrayChange(
                            "ingredients",
                            index,
                            e.target.value
                          )
                        }
                        required
                        placeholder={`Ingredient ${index + 1}`}
                        className="flex-1 min-w-0 border border-[#E9DCE8] rounded-lg px-4 py-3 text-sm outline-none focus:border-[#A61D87]"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          removeArrayField("ingredients", index)
                        }
                        disabled={editForm.ingredients.length === 1}
                        className="p-3 text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-30"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => addArrayField("ingredients")}
                  className="mt-3 text-sm font-semibold text-[#A61D87] hover:underline"
                >
                  + Add Ingredient
                </button>
              </div>

              {/* Instructions */}
              <div>
                <label className="block text-sm font-semibold text-[#3D2439] mb-2">
                  Instructions
                </label>

                <div className="space-y-2">
                  {editForm.instructions.map((instruction, index) => (
                    <div key={index} className="flex gap-2">
                      <textarea
                        value={instruction}
                        onChange={(e) =>
                          handleArrayChange(
                            "instructions",
                            index,
                            e.target.value
                          )
                        }
                        required
                        rows={2}
                        placeholder={`Step ${index + 1}`}
                        className="flex-1 min-w-0 border border-[#E9DCE8] rounded-lg px-4 py-3 text-sm outline-none focus:border-[#A61D87] resize-y"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          removeArrayField("instructions", index)
                        }
                        disabled={editForm.instructions.length === 1}
                        className="p-3 text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-30"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => addArrayField("instructions")}
                  className="mt-3 text-sm font-semibold text-[#A61D87] hover:underline"
                >
                  + Add Instruction
                </button>
              </div>

              {/* Recipe Image */}
              <div>
                <label className="block text-sm font-semibold text-[#3D2439] mb-2">
                  Recipe Image
                </label>

                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  {imagePreview && (
                    <div className="relative w-32 h-28 rounded-lg overflow-hidden bg-[#F8EDF6] shrink-0">
                      <Image
                        src={imagePreview}
                        alt="Recipe preview"
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  )}

                  <label className="flex items-center justify-center gap-2 border border-dashed border-[#D8B8D2] rounded-lg px-5 py-4 text-sm text-[#A61D87] cursor-pointer hover:bg-[#FCF8FC] transition-colors">
                    <ImagePlus size={19} />
                    Choose New Image

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-5 border-t border-[#EAE4EB]">
                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={saving}
                  className="px-5 py-3 rounded-lg border border-[#EAE4EB] text-[#746477] text-sm font-semibold hover:bg-[#FCF8FC] transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#A61D87] hover:bg-[#86156D] text-white text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyRecipes;
