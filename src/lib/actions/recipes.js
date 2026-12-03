'use server';
import { headers } from 'next/headers';
import { auth } from '@/lib/auth';

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;


// Add New Recipe
// Add New Recipe
export const addRecipe = async (newRecipeData) => {
  // Check logged-in user
  const headersList = await headers();

  const session = await auth.api.getSession({
    headers: headersList,
  });

  if (!session) {
    throw new Error('Please login first.');
  }

  // Prepare trusted recipe data
  const recipeData = {
    ...newRecipeData,
    author: {
      userId: session.user.id,
      name: session.user.name,
      email: session.user.email,
      image: session.user.image,
    },
  };

  const res = await fetch(`${baseUrl}/recipes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-user-api-secret': process.env.USER_API_SECRET,
      'x-user-id': session.user.id,
    },
    body: JSON.stringify(recipeData),
  });

  const result = await res.json();

  if (!res.ok) {
    throw new Error(result.message || 'Failed to add recipe');
  }

  return result;
};


// Get All Recipes (Search, Filter & Pagination)
export const getRecipes = async ({
    category = '',
    page = 1,
    limit = 9
} = {}) => {

    const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
    });

    if (category && category !== 'All') {
        params.set('category', category);
    }

    const res = await fetch(
        `${baseUrl}/recipes?${params.toString()}`,
        {
            cache: 'no-store',
        }
    );

    const result = await res.json();

    if (!res.ok) {
        throw new Error(result.message || 'Failed to fetch recipes');
    }

    return result;
};


// Get Single Recipe By ID
export const getRecipeById = async (id) => {

    const res = await fetch(`${baseUrl}/recipes/${id}`, {
        cache: 'no-store',
    });

    const result = await res.json();

    if (!res.ok) {
        throw new Error(result.message || 'Failed to fetch recipe details');
    }

    return result;
};



// Get Featured Recipes
export const getFeaturedRecipes = async () => {
    const res = await fetch(`${baseUrl}/recipes/featured`, {
        cache: 'no-store',
    });

    const result = await res.json();

    if (!res.ok) {
        throw new Error(result.message || 'Failed to fetch featured recipes');
    }

    return result;
};


// Get Most Popular Recipes
export const getPopularRecipes = async () => {
    const res = await fetch(`${baseUrl}/recipes/popular`, {
        cache: 'no-store',
    });

    const result = await res.json();

    if (!res.ok) {
        throw new Error(result.message || 'Failed to fetch popular recipes');
    }

    return result;
};

// Get User Recipe Usage and Membership
export const getRecipeLimit = async (userId) => {
  const res = await fetch(
    `${baseUrl}/users/${userId}/recipe-limit`,
    { cache: 'no-store' }
  );

  const result = await res.json();

  if (!res.ok) {
    throw new Error(result.message || 'Failed to fetch recipe usage');
  }

  return result;
};