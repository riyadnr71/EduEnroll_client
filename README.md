# EduEnroll Client

Responsive Next.js App Router client for EduEnroll. The UI calls the Express API for courses, auth, checkout, and role based dashboards; it does not use browser storage for authentication.

## Local setup

Install Node.js 20+, copy `.env.example` to `.env.local`, and set `NEXT_PUBLIC_API_URL` to the API origin plus `/api`:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The API must be running and its `CLIENT_URL` must include this origin. `NEXT_PUBLIC_APP_URL` is deployment configuration for the app origin.

Run the login redirect safety tests with `npm test`.

## Features

- Course catalog with server side search, category, level, price-ready API filters, sorting and pagination.
- Course detail and Stripe-hosted checkout redirect.
- Student email/password registration and login, plus Google OAuth sign in through the Express API.
- Student payment/enrollment dashboard; instructor metrics and own course list; admin statistics and user role/status controls.
- Instructor workspace with course editing, publishing/archive controls, paginated enrollment management, student payment status, and paid/pending revenue summaries.
- Admin workspace with platform statistics, user management, course moderation, enrollment actions, and read-only Stripe payment records.
- Student workspace with database-derived progress totals, editable profile/photo, password change for password accounts, searchable enrollment history, and paginated payment history.
- Responsive layout and request error, loading and empty states.

## Authentication

The browser sends credentialed requests to the API. The JWT is held in an HttpOnly cookie and is not accessible to client JavaScript. Protected UI redirects improve navigation only; the API enforces all permissions. Google sign in starts at `${NEXT_PUBLIC_API_URL}/auth/google`; configure its callback and Google credentials on the backend as described in the server README. The client never receives the Google client secret. Google OAuth tests use mocks; a real login requires valid Google Cloud Console configuration.

## Deployment

Deploy this directory to Vercel. Set `NEXT_PUBLIC_API_URL` to the Render API `/api` URL and `NEXT_PUBLIC_APP_URL` to the Vercel origin. Add the Vercel origin to the backend's `CLIENT_URL`. No live deployment URLs or test accounts have been provisioned.
