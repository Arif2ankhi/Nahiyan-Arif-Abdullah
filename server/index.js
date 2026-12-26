import "dotenv/config";
import { randomUUID } from "node:crypto";
import { MongoClient, ObjectId } from "mongodb";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { fromNodeHeaders, toNodeHandler } from "better-auth/node";
import { v2 as cloudinary } from "cloudinary";
import cors from "cors";
import express from "express";
import multer from "multer";

const {
  PORT = 5000,
  MONGODB_URI,
  BETTER_AUTH_SECRET,
  BETTER_AUTH_URL = process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:5000",
  CLIENT_URL = "http://localhost:3000",
  CORS_ORIGIN,
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
} = process.env;

const allowedOrigins = [
  ...new Set(
    ["http://localhost:3000", CLIENT_URL, CORS_ORIGIN]
      .filter(Boolean)
      .flatMap((value) => value.split(","))
      .map((value) => value.trim().replace(/\/+$/, ""))
      .filter(Boolean),
  ),
];

if (!MONGODB_URI) throw new Error("MONGODB_URI is required");
if (!BETTER_AUTH_SECRET) throw new Error("BETTER_AUTH_SECRET is required");

const globalForMongo = globalThis;

async function getMongoClient() {
  if (!globalForMongo.__familyMemoriesMongoClientPromise) {
    const mongoClient = new MongoClient(MONGODB_URI);
    globalForMongo.__familyMemoriesMongoClientPromise = mongoClient
      .connect()
      .then(() => mongoClient)
      .catch((error) => {
        globalForMongo.__familyMemoriesMongoClientPromise = undefined;
        throw error;
      });
  }

  return globalForMongo.__familyMemoriesMongoClientPromise;
}

const client = await getMongoClient();
const db = client.db("abdullah");
const media = db.collection("media");
await media.createIndex({ publicId: 1 }, { unique: true });
await media.createIndex({ year: 1, category: 1, type: 1 });

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024, files: 1 },
});

const auth = betterAuth({
  database: mongodbAdapter(db),
  baseURL: BETTER_AUTH_URL,
  secret: BETTER_AUTH_SECRET,
  trustedOrigins: allowedOrigins,
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        input: false,
        defaultValue: "user",
      },
    },
  },
  emailAndPassword: { enabled: true },
  socialProviders: {
    google: {
      clientId: GOOGLE_CLIENT_ID,
      clientSecret: GOOGLE_CLIENT_SECRET,
    },
  },
});

const app = express();

app.use(cors({ origin: allowedOrigins, credentials: true }));

// Mount Better Auth before the JSON parser so it can read the raw request body.
app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());

function isAdminUser(user) {
  return user?.role === "admin";
}

async function requireAuth(req, res, next) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  next();
}

async function requireAdmin(req, res, next) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  if (!isAdminUser(session.user)) {
    return res.status(403).json({ error: "Forbidden" });
  }

  next();
}

function uploadBuffer(buffer, options) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
    stream.end(buffer);
  });
}

app.get("/", (_req, res) => {
  res.json({ message: "Hello from the Family Memories Archive API" });
});

app.get("/api/health", async (_req, res) => {
  try {
    await getMongoClient();
    await db.command({ ping: 1 });
    res.status(200).json({ status: "ok", db: "connected" });
  } catch (error) {
    console.error("Health check failed:", error);
    res.status(503).json({ status: "error", db: "disconnected" });
  }
});

app.get("/api/media", requireAuth, async (req, res) => {
  const filter = {};
  for (const key of ["year", "category", "type"]) {
    const value = req.query[key];
    if (typeof value === "string" && value.trim()) {
      filter[key] = value.trim();
    }
  }

  if (filter.type && !["image", "video"].includes(filter.type)) {
    return res.status(400).json({ error: "Invalid media type" });
  }

  const items = await media.find(filter).sort({ createdAt: -1 }).toArray();
  res.json(items);
});

app.post("/api/media/upload", requireAuth, upload.any(), async (req, res) => {
  const file = Array.isArray(req.files) ? req.files[0] : undefined;
  const year = typeof req.body?.year === "string" ? req.body.year.trim() : "";
  const category =
    typeof req.body?.category === "string" ? req.body.category.trim() : "";

  if (!file) {
    return res.status(400).json({ error: "A photo or video file is required" });
  }
  if (!year || !category) {
    return res.status(400).json({ error: "Year and category are required" });
  }

  const type = file.mimetype.startsWith("image/")
    ? "image"
    : file.mimetype.startsWith("video/")
      ? "video"
      : null;

  if (!type) {
    return res
      .status(400)
      .json({ error: "Only image or video files are allowed" });
  }

  const uploaded = await uploadBuffer(file.buffer, {
    resource_type: type,
    folder: `memories/${year}/${category}`,
    public_id: `${Date.now()}-${randomUUID().slice(0, 8)}`,
  });

  const item = {
    publicId: uploaded.public_id,
    url: uploaded.secure_url,
    type,
    year,
    category,
    filename: file.originalname,
    format: uploaded.format,
    width: uploaded.width ?? null,
    height: uploaded.height ?? null,
    bytes: uploaded.bytes ?? null,
    createdAt: new Date(),
  };

  const { insertedId } = await media.insertOne(item);
  res.status(201).json({ _id: insertedId, ...item });
});

app.delete("/api/media/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid media id" });
  }

  const _id = new ObjectId(id);
  const item = await media.findOne({ _id });

  if (!item) {
    return res.status(404).json({ error: "Media not found" });
  }
  if (!item.publicId) {
    return res
      .status(400)
      .json({ error: "Media is missing a Cloudinary public ID" });
  }

  await cloudinary.uploader.destroy(item.publicId, {
    resource_type: item.type === "video" ? "video" : "image",
    invalidate: true,
  });
  await media.deleteOne({ _id });

  res.json({ success: true, id });
});

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

if (process.env.VERCEL !== "1") {
  const server = app.listen(PORT, () => {
    // console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Server running  for Abdullah`);
  });

  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, async () => {
      server.close();
      await client.close();
      process.exit(0);
    });
  }
}

export default app;
