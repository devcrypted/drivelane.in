# Drivelane

A fast, modern car listing app built on Cloudflare Pages + Workers, Cloudflare D1, R2, and Google OAuth. Includes favorites, image proxying, and a contact form via Web3Forms.

## Tech

- Frontend: HTML, CSS, JS (no heavy framework). Progressive enhancements.
- Backend: Cloudflare Pages Functions (Workers runtime)
- DB: Cloudflare D1 (Users, Cars, Favorites)
- Storage: Cloudflare R2 (car images)
- Auth: Google OAuth2 (PKCE) via Worker routes
- Forms: Web3Forms

## Local Dev

- Install Wrangler (global) and deps
- npm install
- npm i -g wrangler
- Copy `.env.example` to `.env` and fill values for local testing.
- Start local dev (Pages + Functions):
- npm run dev:functions
- Local URL prints in terminal (usually <http://127.0.0.1:8788>)

## Cloudflare Setup

1) Create D1 DB: drivelane-db
    - wrangler d1 create drivelane-db
    - Paste the database_id into wrangler.toml
    - Apply migration:
       - wrangler d1 migrations apply drivelane-db
2) Create R2 bucket: drivelane-cars
    - Upload car images; note their object keys (e.g., swift-2019-1.jpg)
3) Pages project
    - Connect GitHub repo to Cloudflare Pages
    - Build command: none; Output folder: public
    - Enable Functions (./functions)
4) Environment variables (Pages > Settings > Environment Variables)
    - GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
    - GOOGLE_REDIRECT_URI=https://drivelane.in/api/auth/callback
    - WEB3FORMS_ACCESS_KEY
    - SESSION_COOKIE_NAME=dl_session
    - SESSION_TTL_SECONDS=604800

## Seeding Cars

- Add rows to D1 table `cars`: use scripts/seed.js to generate SQL or insert from dashboard.
- Ensure image_refs matches objects in R2 bucket.

## Admin: Adding a new car

1) Upload images to R2 bucket drivelane-cars
2) Insert a row into `cars` with JSON arrays for features and image_refs.

Example SQL:

```sql
INSERT INTO cars (name, description, features, price, seller_name, seller_contact, image_refs)
VALUES (
'Honda City 2018',
'Well-kept sedan with low mileage.',
'["Airbags","ABS","Android Auto"]',
780000,
'Deepak',
'+91-9000000003',
'["city-2018-1.jpg","city-2018-2.jpg"]'
);
```

## Environment Variables

- GOOGLE_CLIENT_ID: Google OAuth Client ID (Web)
- GOOGLE_CLIENT_SECRET: Client secret
- GOOGLE_REDIRECT_URI:
  - Prod: [https://drivelane.in/api/auth/callback](https://drivelane.in/api/auth/callback)
  - Local: [http://localhost:8788/api/auth/callback](http://localhost:8788/api/auth/callback)
- WEB3FORMS_ACCESS_KEY: Your Web3Forms access key
- CONTACT_EMAIL: [drivelane.in@gmail.com](mailto:drivelane.in@gmail.com)
- SESSION_COOKIE_NAME: dl_session
- SESSION_TTL_SECONDS: 604800

## Notes

- Favorites require login; session stored as HttpOnly cookie.
- Images served via Worker proxy from R2.
- SQL uses prepared statements in API to prevent injection.

## Deploy

- Push to GitHub and connect Cloudflare Pages.
- Set environment variables in Cloudflare project settings.
- Run migrations and seed.

See the bottom for full setup and environment variables.
