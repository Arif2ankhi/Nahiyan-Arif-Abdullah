Read AGENTS.md and build the minimal MVP in this monorepo:

1. Server (`server/index.js` + `package.json`):
   - Express server with CORS for `CLIENT_URL`, MongoDB connection, Better Auth (email/password), Cloudinary config.
   - Single file only (`server/index.js`).
   - Protected GET `/api/media` supporting query params: `year`, `category`, `type`.
   - Also create `server/upload-folder.js` to bulk-upload images/videos from a local folder path passed via CLI arg (`node upload-folder.js <folderPath> <year> <category>`) to Cloudinary and save URLs/metadata to MongoDB.

2. Client (`client/`):
   - Next.js App Router + Tailwind + shadcn/ui + `next-themes` (dark/light toggle with Sun & Moon icons) + `lucide-react`.
   - Two-row Navbar:
     * Top row: centered full name "Nahiyan Arif Abdullah"; right side has Day/Night toggle (Sun/Moon) + Sign In / Sign Up links (or Sign Out if logged in).
     * Bottom row: centered links: Home, 2021-22, 2022-23, 2023-24, 2025-26, Family, Videos.
   - Home page: Carousel using local images in `client/public/carousel/` with autoplay.
   - Dynamic route `/year/[slug]`, plus `/family`, `/videos`, `/sign-in`, `/sign-up`.
   - Use responsive grid cards for photos and `<video controls>` for videos. Keep code clean and concise.
