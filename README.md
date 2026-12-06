# RecipeHub – Recipe Sharing Platform

RecipeHub is a recipe-sharing platform where users can explore different recipes, share their own cooking ideas, and discover new dishes. The platform also includes premium features, recipe purchases, and an admin dashboard for managing the website.

This project was developed as part of Programming Hero's Assignment 10.

## Live Website

- **Live Site:** https://assignment-10-client-murex.vercel.app/
- **Client Repository:** https://github.com/fardina13/assignment-10-client
- **Server Repository:** https://github.com/fardina13/assignment-10-server

## Features

### User Features
- Create an account using email and password.
- Sign in with Google.
- Browse recipes by category.
- Search and explore different recipes.
- View detailed recipe information.
- Add, edit, and delete personal recipes.
- Like recipes and save them to favourites.
- Report inappropriate recipes.
- Purchase premium recipes using Stripe.
- View purchased recipes and transaction history.
- Manage personal profile information.

### Premium Features
- Purchase premium membership.
- Access unlimited recipe creation for premium users.
- Purchase individual premium recipes.

### Admin Features
- View an overview of platform activities.
- Manage all recipes.
- Edit, delete, and feature recipes.
- Review and manage reported content.
- Block and unblock users.
- View transaction history.
- Manage platform content from the admin dashboard.

### Additional Features
- Fully responsive design for mobile, tablet, and desktop.
- Dark and light theme toggle.
- Server-side pagination for recipe browsing.
- Category-based recipe filtering.
- Loading states and error handling.
- Protected routes and role-based dashboard access.
- Image uploads using ImgBB.
- Smooth UI animations.

## Technologies Used

### Frontend
- Next.js
- React
- Tailwind CSS
- HeroUI
- Better Auth
- Framer Motion
- JavaScript

### Backend
- Node.js
- Express.js
- MongoDB

### Authentication & Payment
- Better Auth
- Google Authentication
- Stripe

### Other Tools
- ImgBB
- Git & GitHub
- Vercel

## User Roles

**Normal User**
- Browse and explore recipes.
- Create up to 2 recipes.
- Like and save recipes.
- Purchase premium recipes.
- Manage personal recipes and profile.

**Premium User**
- Access premium features.
- Create unlimited recipes.
- Purchase premium recipes.

**Admin**
- Manage users and recipes.
- Moderate reported content.
- Feature selected recipes.
- Monitor transactions.

## Payment Integration

Stripe is integrated to handle premium recipe purchases and membership-related payments. Purchased recipes are saved to the database so users can access their purchase history.

## Security

- Authentication using Better Auth.
- Protected dashboard routes.
- Role-based access control.
- Environment variables for sensitive credentials.
- Server-side validation for protected operations.

## Developer

Developed by **Fardina Absar**

This project helped me practice frontend development, backend API integration, authentication, database management, payment integration, and building a complete full-stack application.
