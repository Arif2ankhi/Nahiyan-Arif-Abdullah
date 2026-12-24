# Nahiyan Arif Abdullah — Family Memories Archive

A private family photo and video archive built with Next.js and Express.

## Structure

- `client/` — Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- `server/` — Express API with MongoDB, Better Auth (email/password), and Cloudinary
- `client/public/carousel/` — local hero images (`1.jpg`–`8.jpg`)

## Setup

### Server

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

Fill in `server/.env` with your MongoDB, Better Auth, Google, and Cloudinary credentials. The API runs at `http://localhost:5000`.

Better Auth endpoints are mounted at `/api/auth/*`. Media endpoints require a valid session cookie:

```http
GET /api/media?year=2023-24&category=family&type=image
POST /api/media/upload
DELETE /api/media/:id
```

- `GET /api/media` — filters (`year`, `category`, `type`) are optional; `type` is `image` or `video`. Items include `_id` and `publicId`.
- `POST /api/media/upload` — multipart form with a `photo` or `video` file, `year`, and `category`. Uploads to Cloudinary and saves the metadata in MongoDB.
- `DELETE /api/media/:id` — deletes the Cloudinary asset (`image` or `video` resource type) and its MongoDB record.

File size limit for uploads is 100 MB.

### Client

```bash
cd client
cp .env.example .env.local
npm install
npm run dev
```

The client runs at `http://localhost:3000` and proxies `/api/*` to the Express API. Set `API_URL` in `client/.env.local` if the API is not at `http://localhost:5000`.

### Google Sign-In

Add your Google OAuth credentials to `server/.env`:

```dotenv
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

Keep `BETTER_AUTH_URL` set to the public app origin (`http://localhost:3000` locally). The Next.js `/api/*` proxy forwards auth requests, so Google redirects back through the client origin.

In Google Cloud Console, add this authorized redirect URI:

```text
http://localhost:3000/api/auth/callback/google
```

For production, use `<BETTER_AUTH_URL>/api/auth/callback/google` with `BETTER_AUTH_URL` set to your deployed site origin.

## Browse and Upload Media

1. Sign up or sign in to view protected collections.
2. Upload from the app on the `/upload` page (drag and drop a photo or video, pick a chapter year and category), or bulk upload from a folder:
   - Put local media in a folder (for example, `my-memories/2023-24/`; ignored by Git).
   - Run the bulk uploader from `server/`:

```bash
node upload-folder.js <folderPath> <year> <category>
# Example:
node upload-folder.js ../my-memories/2023-24 2023-24 family
```

Images and videos are uploaded to Cloudinary under `memories/<year>/<category>/`, and their URLs and metadata are saved to MongoDB. Re-running the bulk uploader skips files already uploaded with the same public ID.

Signed-in users can delete any memory from the gallery cards (Trash button → confirm). This removes both the Cloudinary asset and the MongoDB record.

## Chapters

Year pages use poetic chapter titles in the navbar **Chapters** menu, home cards, and page headers:

- `2021-22` — Little Arrival
- `2022-23` — First Steps
- `2023-24` — Tiny Explorer
- `2024-25` — Curious Mind
- `2025-26` — School Days
- `2026-27` — Growing Wings
- `2027-30` — Rising Star

## Routes

- `/` — home with autoplay hero carousel and Explore Memories cards
- `/year/2021-22` … `/year/2027-30` — chapter collections
- `/family` — family collection (`category=family`)
- `/videos` — all videos
- `/upload` — in-app upload form (signed in)
- `/sign-in`, `/sign-up` — email/password and Google authentication
