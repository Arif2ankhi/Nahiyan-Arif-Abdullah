# Nahiyan Arif Abdullah — Family Memories Archive

A personal family photo and video archive built with Next.js and Express.

## Structure

- `client/` — Next.js (App Router) + TypeScript + Tailwind CSS frontend
- `server/` — Express API with CORS enabled

## Getting started

### Server

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

Runs at `http://localhost:5000`. `GET /` returns a hello-world JSON response.

### Client

```bash
cd client
npm install
npm run dev
```

Runs at `http://localhost:3000`.

## Environment

Server placeholders live in `server/.env.example` (port, MongoDB, Better Auth, client URL, and Cloudinary). Local hero carousel images belong in `client/public/carousel/`.

Media files and environment files are ignored by Git.
