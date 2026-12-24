export type MediaItem = {
  _id: string;
  publicId: string;
  url: string;
  type: "image" | "video";
  year: string;
  category: string;
  filename: string;
  format?: string;
  width?: number | null;
  height?: number | null;
  bytes?: number | null;
  createdAt?: string;
};
