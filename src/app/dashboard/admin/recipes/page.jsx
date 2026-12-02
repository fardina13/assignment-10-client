"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const AdminRecipesPage = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast] = useState("");

  // Edit Modal States
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [newImage, setNewImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [saving, setSaving] = useState(false);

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

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(""), 3000);
  };

  // Feature / Unfeature Recipe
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

      showToast(
        newStatus
          ? "Recipe featured successfully!"
          : "Recipe unfeatured successfully!"
      );
    } catch (err) {
      showToast(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  // Delete Recipe
  const handleDelete = async (recipe) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${recipe.recipeName}"?`
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(recipe._id);

      const response = await fetch(
        `/api/admin/recipes/${recipe._id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete recipe");
      }

      setRecipes((prevRecipes) =>
        prevRecipes.filter((item) => item._id !== recipe._id)
      );

      showToast("Recipe deleted successfully!");
    } catch (err) {
      showToast(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  // Open Edit Modal
  const handleEdit = (recipe) => {
    const recipeImage = Array.isArray(recipe.image)
      ? recipe.image[0]
      : recipe.image || "";

    setEditingRecipe(recipe);

    setEditForm({
      recipeName: recipe.recipeName || "",
      category: recipe.category || "",
      cuisineType: recipe.cuisineType || "",
      difficulty: recipe.difficulty || "Easy",
      preparationTime: recipe.preparationTime || "",
      ingredients:
        recipe.ingredients?.length > 0
          ? [...recipe.ingredients]
          : [""],
      instructions:
        recipe.instructions?.length > 0
          ? [...recipe.instructions]
          : [""],
      image: recipeImage,
    });

    setImagePreview(recipeImage);
    setNewImage(null);
  };

  // Close Edit Modal
  const closeEditModal = () => {
    if (saving) return;

    setEditingRecipe(null);
    setEditForm(null);
    setNewImage(null);
    setImagePreview("");
  };

  // Update Form Fields
  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Update Ingredients
  const handleIngredientChange = (index, value) => {
    const updatedIngredients = [...editForm.ingredients];
    updatedIngredients[index] = value;

    setEditForm((prev) => ({
      ...prev,
      ingredients: updatedIngredients,
    }));
  };

  const addIngredient = () => {
    setEditForm((prev) => ({
      ...prev,
      ingredients: [...prev.ingredients, ""],
    }));
  };

  const removeIngredient = (index) => {
    if (editForm.ingredients.length === 1) return;

    setEditForm((prev) => ({
      ...prev,
      ingredients: prev.ingredients.filter(
        (_, i) => i !== index
      ),
    }));
  };

  // Update Instructions
  const handleInstructionChange = (index, value) => {
    const updatedInstructions = [...editForm.instructions];
    updatedInstructions[index] = value;

    setEditForm((prev) => ({
      ...prev,
      instructions: updatedInstructions,
    }));
  };

  const addInstruction = () => {
    setEditForm((prev) => ({
      ...prev,
      instructions: [...prev.instructions, ""],
    }));
  };

  const removeInstruction = (index) => {
    if (editForm.instructions.length === 1) return;

    setEditForm((prev) => ({
      ...prev,
      instructions: prev.instructions.filter(
        (_, i) => i !== index
      ),
    }));
  };

  // Select New Image
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image.");
      return;
    }

    setNewImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // Save Edited Recipe
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!editingRecipe || !editForm) return;

    const ingredients = editForm.ingredients
      .map((item) => item.trim())
      .filter(Boolean);

    const instructions = editForm.instructions
      .map((item) => item.trim())
      .filter(Boolean);

    if (!ingredients.length || !instructions.length) {
      showToast("Please add ingredients and instructions.");
      return;
    }

    try {
      setSaving(true);

      let imageUrl = editForm.image;

      // Upload new image to ImgBB if selected
      if (newImage) {
        const formData = new FormData();
        formData.append("image", newImage);

        const imageResponse = await fetch(
          `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`,
          {
            method: "POST",
            body: formData,
          }
        );

        const imageResult = await imageResponse.json();

        if (!imageResponse.ok || !imageResult.success) {
          throw new Error("Image upload failed.");
        }

        imageUrl = imageResult.data.url;
      }

      const updatedData = {
        recipeName: editForm.recipeName.trim(),
        category: editForm.category,
        cuisineType: editForm.cuisineType.trim(),
        difficulty: editForm.difficulty,
        preparationTime: Number(editForm.preparationTime),
        ingredients,
        instructions,
        image: imageUrl,
      };

      const response = await fetch(
        `/api/admin/recipes/${editingRecipe._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updatedData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update recipe");
      }

      // Update the table without fetching again
      setRecipes((prevRecipes) =>
        prevRecipes.map((item) =>
          item._id === editingRecipe._id
            ? { ...item, ...updatedData }
            : item
        )
      );

      setEditingRecipe(null);
      setEditForm(null);
      setNewImage(null);
      setImagePreview("");

      showToast("Recipe updated successfully!");
    } catch (err) {
      showToast(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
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

      {/* Recipes Table */}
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
          <p className="py-10 text-center text-red-500">
            {error}
          </p>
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
                          disabled={
                            updatingId === recipe._id ||
                            deletingId === recipe._id
                          }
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
                          onClick={() => handleEdit(recipe)}
                          disabled={
                            deletingId === recipe._id ||
                            updatingId === recipe._id
                          }
                          className="mr-2 rounded-lg border border-[#E9C8E1] px-3 py-1.5 text-xs font-medium text-[#A61D87] hover:bg-[#F8EDF6] disabled:opacity-50"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(recipe)}
                          disabled={
                            deletingId === recipe._id ||
                            updatingId === recipe._id
                          }
                          className="rounded-lg border border-red-100 px-3 py-1.5 text-xs text-red-500 hover:bg-red-50 disabled:opacity-50"
                        >
                          {deletingId === recipe._id
                            ? "Deleting..."
                            : "Delete"}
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

      {/* Edit Recipe Modal */}
      {editingRecipe && editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between border-b border-[#EAE4EB] pb-4">
              <div>
                <h2 className="text-xl font-bold text-[#3D2439]">
                  Edit Recipe
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Update your recipe information.
                </p>
              </div>

              <button
                type="button"
                onClick={closeEditModal}
                disabled={saving}
                className="rounded-lg px-3 py-1 text-2xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-5">
              {/* Recipe Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-[#3D2439]">
                  Recipe Name
                </label>
                <input
                  type="text"
                  name="recipeName"
                  value={editForm.recipeName}
                  onChange={handleFormChange}
                  required
                  className="w-full rounded-lg border border-[#EAE4EB] px-4 py-3 text-sm outline-none focus:border-[#A61D87]"
                />
              </div>

              {/* Category and Cuisine */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#3D2439]">
                    Category
                  </label>
                  <input
                    type="text"
                    name="category"
                    value={editForm.category}
                    onChange={handleFormChange}
                    required
                    className="w-full rounded-lg border border-[#EAE4EB] px-4 py-3 text-sm outline-none focus:border-[#A61D87]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#3D2439]">
                    Cuisine Type
                  </label>
                  <input
                    type="text"
                    name="cuisineType"
                    value={editForm.cuisineType}
                    onChange={handleFormChange}
                    required
                    className="w-full rounded-lg border border-[#EAE4EB] px-4 py-3 text-sm outline-none focus:border-[#A61D87]"
                  />
                </div>
              </div>

              {/* Difficulty and Preparation Time */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#3D2439]">
                    Difficulty
                  </label>
                  <select
                    name="difficulty"
                    value={editForm.difficulty}
                    onChange={handleFormChange}
                    required
                    className="w-full rounded-lg border border-[#EAE4EB] bg-white px-4 py-3 text-sm outline-none focus:border-[#A61D87]"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#3D2439]">
                    Preparation Time (minutes)
                  </label>
                  <input
                    type="number"
                    name="preparationTime"
                    min="1"
                    value={editForm.preparationTime}
                    onChange={handleFormChange}
                    required
                    className="w-full rounded-lg border border-[#EAE4EB] px-4 py-3 text-sm outline-none focus:border-[#A61D87]"
                  />
                </div>
              </div>

              {/* Ingredients */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-sm font-semibold text-[#3D2439]">
                    Ingredients
                  </label>

                  <button
                    type="button"
                    onClick={addIngredient}
                    className="text-sm font-medium text-[#A61D87] hover:underline"
                  >
                    + Add Ingredient
                  </button>
                </div>

                <div className="space-y-2">
                  {editForm.ingredients.map((ingredient, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={ingredient}
                        onChange={(e) =>
                          handleIngredientChange(index, e.target.value)
                        }
                        placeholder={`Ingredient ${index + 1}`}
                        className="w-full rounded-lg border border-[#EAE4EB] px-4 py-2.5 text-sm outline-none focus:border-[#A61D87]"
                      />

                      <button
                        type="button"
                        onClick={() => removeIngredient(index)}
                        disabled={editForm.ingredients.length === 1}
                        className="rounded-lg border border-red-100 px-3 text-red-500 hover:bg-red-50 disabled:opacity-30"
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Instructions */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-sm font-semibold text-[#3D2439]">
                    Instructions
                  </label>

                  <button
                    type="button"
                    onClick={addInstruction}
                    className="text-sm font-medium text-[#A61D87] hover:underline"
                  >
                    + Add Step
                  </button>
                </div>

                <div className="space-y-2">
                  {editForm.instructions.map((instruction, index) => (
                    <div key={index} className="flex gap-2">
                      <textarea
                        rows={2}
                        value={instruction}
                        onChange={(e) =>
                          handleInstructionChange(index, e.target.value)
                        }
                        placeholder={`Step ${index + 1}`}
                        className="w-full resize-y rounded-lg border border-[#EAE4EB] px-4 py-2.5 text-sm outline-none focus:border-[#A61D87]"
                      />

                      <button
                        type="button"
                        onClick={() => removeInstruction(index)}
                        disabled={editForm.instructions.length === 1}
                        className="rounded-lg border border-red-100 px-3 text-red-500 hover:bg-red-50 disabled:opacity-30"
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recipe Image */}
              <div>
                <label className="mb-2 block text-sm font-medium text-[#3D2439]">
                  Recipe Image
                </label>

                {imagePreview && (
                  <div className="relative mb-3 h-48 w-full overflow-hidden rounded-xl bg-gray-100">
                    <Image
                      src={imagePreview}
                      alt="Recipe preview"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                )}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full rounded-lg border border-[#EAE4EB] p-3 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-[#F8EDF6] file:px-3 file:py-2 file:text-[#A61D87]"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Leave empty to keep the current image.
                </p>
              </div>

              {/* Modal Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-[#EAE4EB] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={saving}
                  className="rounded-lg border border-[#EAE4EB] px-5 py-2.5 text-sm font-medium text-[#3D2439] hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#A61D87] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#86166D] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRecipesPage;
