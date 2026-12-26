# Nahiyan Arif Abdullah — Family Memories Archive

A full-stack monorepo web application for organizing, browsing, uploading, and managing family photos, videos, and albums.

## Live Links
- **Live Client (Frontend):** https://nahiyan-arif-abdullah-client.vercel.app
- **Live Server (Backend API):** https://nahiyan-arif-abdullah-server.vercel.app
- **GitHub Repository:** https://github.com/Arif2ankhi/Nahiyan-Arif-Abdullah
- **API Health Check:** https://nahiyan-arif-abdullah-server.vercel.app/api/health

## Key Features
- Organize and browse family memories across **Home**, **Chapters**, **Family**, **Little Creations**, and **Videos**
- Authentication and role-based access control powered by **Better Auth** (including Google OAuth)
- Media upload, storage, and delivery via **Cloudinary**
- **MongoDB Atlas** database with a global cached connection and a `GET /api/health` keep-alive endpoint

## Tech Stack
- **Frontend (`client/`):** Next.js, React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend (`server/`):** Node.js, Express.js, MongoDB Atlas, Better Auth, Cloudinary
- **Deployment:** Vercel (deployed as two separate standalone projects: `client` and `server`)

## Folder Structure
```text
Nahiyan-Arif-Abdullah/
├── client/          # Next.js frontend application
├── server/          # Express.js backend API
└── README.md        # Project documentation
```
### User1 : nusrat@jahan.com 
### User2: james@bond.com
### admin@gmail.com
### Sign in with Google 