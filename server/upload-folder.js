import "dotenv/config";
import { createHash } from "node:crypto";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { MongoClient } from "mongodb";
import { v2 as cloudinary } from "cloudinary";

const IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".avif",
  ".heic",
  ".heif",
]);
const VIDEO_EXTENSIONS = new Set([
  ".mp4",
  ".mov",
  ".webm",
  ".m4v",
  ".avi",
  ".mkv",
]);

const [folderArg, yearArg, categoryArg] = process.argv.slice(2);

if (!folderArg || !yearArg || !categoryArg) {
  console.error("Usage: node upload-folder.js <folderPath> <year> <category>");
  process.exit(1);
}

const slugify = (value) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const year = slugify(yearArg);
const category = slugify(categoryArg);

if (!year || !category) {
  console.error("Year and category must contain letters or numbers.");
  process.exit(1);
}

const {
  MONGODB_URI,
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
} = process.env;

if (
  !MONGODB_URI ||
  !CLOUDINARY_CLOUD_NAME ||
  !CLOUDINARY_API_KEY ||
  !CLOUDINARY_API_SECRET
) {
  console.error("Set MONGODB_URI and the CLOUDINARY_* variables in server/.env first.");
  process.exit(1);
}

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
});

const folderPath = path.resolve(folderArg);

async function collectFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(fullPath)));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }

  return files;
}

function buildPublicId(filePath) {
  const relative = path.relative(folderPath, filePath).split(path.sep).join("/");
  const parsed = path.parse(relative);
  const name =
    slugify(parsed.name) ||
    `file-${createHash("sha1").update(relative).digest("hex").slice(0, 8)}`;
  const extension = slugify(parsed.ext.slice(1));
  const directories = parsed.dir.split("/").filter(Boolean).map(slugify).filter(Boolean);

  return [
    "memories",
    year,
    category,
    ...directories,
    extension ? `${name}-${extension}` : name,
  ].join("/");
}

async function main() {
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  const media = client.db("abdullah").collection("media");

  try {
    await media.createIndex({ publicId: 1 }, { unique: true });

    const files = await collectFiles(folderPath);
    let uploaded = 0;
    let skipped = 0;
    let failed = 0;

    for (const filePath of files) {
      const extension = path.extname(filePath).toLowerCase();
      const type = IMAGE_EXTENSIONS.has(extension)
        ? "image"
        : VIDEO_EXTENSIONS.has(extension)
          ? "video"
          : null;

      if (!type) continue;

      const filename = path.relative(folderPath, filePath).split(path.sep).join("/");
      const publicId = buildPublicId(filePath);

      try {
        const existing = await media.findOne(
          { publicId },
          { projection: { _id: 1 } },
        );

        if (existing) {
          skipped += 1;
          console.log(`Skipped duplicate: ${filename}`);
          continue;
        }

        const result = await cloudinary.uploader.upload(filePath, {
          resource_type: "auto",
          public_id: publicId,
          overwrite: false,
        });

        await media.insertOne({
          publicId: result.public_id,
          url: result.secure_url,
          type,
          year,
          category,
          filename,
          format: result.format,
          width: result.width ?? null,
          height: result.height ?? null,
          bytes: result.bytes ?? null,
          createdAt: new Date(),
        });

        uploaded += 1;
        console.log(`Uploaded ${type}: ${filename}`);
      } catch (error) {
        if (error?.code === 11000) {
          skipped += 1;
          console.log(`Skipped duplicate: ${filename}`);
          continue;
        }

        failed += 1;
        console.error(`Failed: ${filename} - ${error?.message ?? error}`);
      }
    }

    console.log(`Done. Uploaded: ${uploaded}, skipped: ${skipped}, failed: ${failed}`);
    if (failed > 0) process.exitCode = 1;
  } finally {
    await client.close();
  }
}

await main();
