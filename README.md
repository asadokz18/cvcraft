# CVCraft

CVCraft is a full-stack CV builder. Create and customize a CV with a live preview, then export it as a designed PDF, an ATS-friendly text PDF, or print it. The app includes guest drafts, user accounts, a CV dashboard, and an admin area for managing users and catalog content.

## Features

- Profession and template catalog with search and filters
- Guided CV editor with autosave, live preview, writing suggestions, and design controls
- PDF export and print support
- Guest drafts stored in the browser and account-backed CVs
- Authentication, email verification, password reset, and profile management
- Admin dashboard for users, CVs, templates, categories, and site settings
- Optional Cloudinary image uploads, SMTP email, and AI writing suggestions

## Repository layout

```text
backend/    Express API, MongoDB models, routes, and seed data
frontend/   React single-page app built with Vite
```

## Requirements

- Node.js 18 or later
- MongoDB (local instance or MongoDB Atlas)
- Optional: Cloudinary for hosted images, SMTP credentials for email, and an Anthropic or OpenAI API key for AI suggestions

## Run locally

Create `backend/.env` with at least:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/cvcraft
JWT_SECRET=replace-with-a-random-secret-at-least-32-characters-long
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=choose-a-strong-password
```

`ADMIN_NAME` and `PORT` are optional; the defaults are `Administrator` and `5000`. Add optional service variables as needed (see [Environment variables](#environment-variables)).

In one terminal:

```bash
cd backend
npm install
npm run dev
```

The API runs at `http://localhost:5000`; the health endpoint is `http://localhost:5000/api/health`. On startup, the backend seeds categories and templates if their collections are empty, initializes settings, and creates the configured admin account if no admin account exists yet.

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend defaults to `http://localhost:5000/api`; to use another API URL, create `frontend/.env` and set:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

## Commands

| Directory | Command | Purpose |
|---|---|---|
| `backend` | `npm run dev` | Start the API with Node watch mode |
| `backend` | `npm start` | Start the API |
| `backend` | `npm run seed` | Upsert built-in categories and templates, settings, and the configured admin |
| `backend` | `npm test` | Run API tests (requires a reachable test MongoDB) |
| `frontend` | `npm run dev` | Start the Vite development server |
| `frontend` | `npm run build` | Build the app into `frontend/dist` |
| `frontend` | `npm run preview` | Preview the production build locally |

For tests, point `MONGODB_URI` at a separate test database before running `npm test`, for example `mongodb://127.0.0.1:27017/cvcraft_test`.

## Environment variables

Backend variables are read from `backend/.env`:

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string (required) |
| `JWT_SECRET` | JWT signing secret; use a random value of at least 32 characters (required) |
| `JWT_EXPIRES_IN` | Token lifetime (optional; library default applies) |
| `PORT` | Local API port (defaults to `5000`) |
| `NODE_ENV` | Runtime mode, such as `development`, `test`, or `production` |
| `CLIENT_URL` | Comma-separated allowed frontend origins; first origin is used in email links |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Create the initial admin if no admin user exists |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER` | Optional hosted image storage |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Optional email delivery configuration |
| `ANTHROPIC_API_KEY` or `OPENAI_API_KEY`, `AI_MODEL` | Optional AI writing suggestions and model selection |

The frontend uses `VITE_API_URL` to set the API base URL. Do not put backend secrets in frontend environment variables.

Without email credentials, verification and password reset links are logged by the backend mailer. Without Cloudinary, uploaded images can be stored with CV data. AI suggestions have a local fallback.

## Deployment on Vercel

The repository has separate Vercel configurations for the API and the frontend. Create two Vercel projects:

1. Set the backend project's root directory to `backend`. Configure the backend environment variables, including `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL` set to the frontend's deployed origin. The API health route is `/api/health`.
2. Set the frontend project's root directory to `frontend`. Set `VITE_API_URL` to the deployed backend URL followed by `/api`, then deploy. The frontend rewrite serves the SPA for client-side routes.
3. Ensure MongoDB network access allows the deployed backend to connect. Redeploy the backend if its `CLIENT_URL` changes.

## API overview

All application routes are under `/api`. The API includes:

- `/auth` — registration, login, logout, current user, email verification, and password reset
- `/users` — profile, password, avatar, saved templates, and account deletion
- `/cvs` — create, list, read, update, duplicate, delete, and download tracking for CVs
- `/categories` and `/templates` — public catalog reads and admin catalog management
- `/admin` — admin dashboard and user, CV, and settings management
- `/health`, `/settings`, `/stats`, `/upload`, and `/ai` — health check and supporting endpoints

Protected routes use `Authorization: Bearer <token>`. The API returns JSON with a `success` field and uses standard HTTP status codes for errors.

## Security and launch notes

Passwords are hashed, protected routes use JWT and role checks, CV operations check ownership, and the API applies input validation, sanitization, rate limits, security headers, and CORS restrictions. Keep secrets in environment variables and use a strong admin password. Review the privacy policy and terms in `frontend/src/pages/Legal.jsx` before publishing; replace placeholder testimonials in `frontend/src/utils/siteContent.js` with approved quotes.
