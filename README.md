This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
-----------------------------------------------------------------------------------------------------------
/*
BACKEND DEVELOPMENT GUIDELINES FOR THE NETSTREAM APP

1. Project Overview
To the Backend Team,
Welcome to the NetStream project! The frontend, a feature-rich clone of a modern streaming service like Netflix, has reached its initial completion using a mock data layer. This document serves as a comprehensive guide for building the backend API that will replace this mock data and bring the application to life.
The frontend is built with:
Framework: Next.js 14+ (using the App Router)
Language: TypeScript
Styling: Tailwind CSS
Animation: Framer Motion
State Management: React Hooks and Context API for client-side state (User Profile, Theme).
The frontend's structure and data needs should be considered the "source of truth" for the API you will be building.

2. Recommended Backend Architecture & Stack
For seamless integration and development, we recommend the following:
Runtime/Framework: Node.js with Express.js or NestJS. This keeps the entire stack in the JavaScript/TypeScript ecosystem, simplifying collaboration. NestJS is particularly recommended for its structured, opinionated architecture which is great for building robust APIs.
Database: PostgreSQL. Its relational nature is perfect for managing user data, relationships for "My List", and other structured data. An ORM like Prisma is highly recommended to simplify database interactions and ensure type safety between the database and the API.
Authentication: JSON Web Tokens (JWT). The frontend is designed to be stateless. Upon login/registration, the backend should issue a JWT. The frontend will store this token and send it in the Authorization: Bearer <token> header for all protected requests.
Primary Data Source for Media: The Movie Database (TMDB) API. It is not feasible for us to manage a movie and TV show database from scratch. The backend should act as a proxy to the TMDB API. This has two major benefits:
It keeps our TMDB API key secure on the backend.
It allows us to cache results and augment TMDB data with our own application-specific data (e.g., user ratings, "My List" status) before sending it to the frontend.
3. API Specification


All API endpoints should be versioned, for example: /api/v1/...
3.1. Data Models
The frontend operates on a primary MediaItem type defined in src/data/mockData.ts. The API responses should match this structure closely.
MediaItem Model (What the frontend expects):
code
JSON
{
  "id": "string", // Can be the TMDB ID
  "title": "string",
  "overview": "string",
  "posterPath": "string", // Full URL: e.g., https://image.tmdb.org/t/p/w500/path.jpg
  "backdropPath": "string", // Full URL: e.g., https://image.tmdb.org/t/p/original/path.jpg
  "releaseYear": "string",
  "rating": "string", // e.g., "PG-13", "TV-MA"
  "duration": "string | null", // For movies, e.g., "2h 28m"
  "seasons": "number | null", // For TV shows
  "category": "'movie' | 'tv'",
  "genres": ["string"],
  "cast": [
    {
      "name": "string",
      "character": "string",
      "profilePath": "string" // Full URL
    }
  ],
  "similar": [
    {
      "id": "string",
      "title": "string",
      "posterPath": "string", // Full URL
      "category": "'movie' | 'tv'"
    }
  ]
}
User Model:
code
JSON
{
  "id": "string", // UUID
  "name": "string",
  "email": "string",
  "createdAt": "timestamp"
}
3.2. Authentication Endpoints
These endpoints manage user registration and login.
POST /api/v1/auth/register
Body: { "name": "string", "email": "string", "password": "string" }
Action: Create a new user in the database. Hash the password.
Success Response (201): { "user": User, "token": "jwt_token_string" }
Error Response (400): { "error": "Email already in use." }
POST /api/v1/auth/login
Body: { "email": "string", "password": "string" }
Action: Validate credentials. If valid, generate a JWT.
Success Response (200): { "user": User, "token": "jwt_token_string" }
Error Response (401): { "error": "Invalid credentials." }
3.3. Media Content Endpoints (Public)
These endpoints fetch movie/TV show data by proxying requests to TMDB.
GET /api/v1/media/browse
Action: Fetches the content for the main browse page carousels. This will require multiple calls to TMDB (e.g., for trending, popular movies, top-rated shows).
Success Response (200): An array of category objects.
code
JSON
[
  {
    "id": "trending",
    "title": "Trending Now",
    "items": [MediaItem, MediaItem, ...]
  },
  {
    "id": "popular-movies",
    "title": "Popular Movies",
    "items": [MediaItem, MediaItem, ...]
  }
]
GET /api/v1/media/search?query=<search_term>&filter=<type>
Action: Searches TMDB for media.
Params:
query (string, required): The user's search term.
filter (string, optional): Can be 'movie' or 'tv'. If omitted, search all types.
Success Response (200): { "results": [MediaItem, MediaItem, ...] }
GET /api/v1/media/:id
Action: Fetches the complete details for a single movie or TV show. This will require multiple TMDB calls: one for the main details, another for cast (/credits), and a third for recommendations (/recommendations).
Success Response (200): A single MediaItem object, fully populated.
Error Response (404): { "error": "Media not found." }
3.4. User-Specific Endpoints (Protected)
These endpoints require a valid JWT in the Authorization header. The backend should parse the token to identify the user.
GET /api/v1/users/me
Action: Retrieves the profile of the currently logged-in user.
Success Response (200): A User object.
GET /api/v1/my-list
Action: Fetches all media items the user has added to their list. This will involve querying your my_list join table for all mediaIds associated with the userId, and then fetching the details for those IDs from TMDB.
Success Response (200): { "myList": [MediaItem, MediaItem, ...] }
POST /api/v1/my-list
Body: { "mediaId": "string" }
Action: Adds a new media item to the user's list. Create a record in your database linking the userId and mediaId.
Success Response (201): { "message": "Item added to list." }
Error Response (409): { "error": "Item already in list." }
DELETE /api/v1/my-list/:mediaId
Action: Removes a media item from the user's list. Delete the corresponding record from your database.
Success Response (200): { "message": "Item removed from list." }
4. Getting Started & Collaboration
Initial Focus: The highest priority is the Authentication API (/register, /login). Getting this working will unblock a significant portion of the frontend functionality.
TMDB API Key: The backend team will need to acquire a free API key from The Movie Database. This key must be stored securely as an environment variable on the server.
Communication: Please use Postman or a similar tool to test your endpoints. We can collaborate on defining the exact TMDB endpoints to call for each feature (e.g., which "trending" or "popular" endpoint to use).
*/