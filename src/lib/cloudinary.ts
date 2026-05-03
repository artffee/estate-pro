import { v2 as cloudinary } from "cloudinary";

let configured = false;

function ensure() {
  if (configured) return;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  configured = true;
}

export async function uploadBase64(
  data: string,
  folder: string,
): Promise<string | null> {
  if (!process.env.CLOUDINARY_CLOUD_NAME) return null;
  ensure();
  try {
    const res = await cloudinary.uploader.upload(data, {
      folder,
      resource_type: "image",
      overwrite: false,
    });
    return res.secure_url;
  } catch (err) {
    console.error("[cloudinary] image upload failed:", err);
    return null;
  }
}

export function uploadBuffer(
  buffer: Buffer,
  folder: string,
  filename: string,
  resourceType: "raw" | "image" = "raw",
): Promise<string | null> {
  if (!process.env.CLOUDINARY_CLOUD_NAME) return Promise.resolve(null);
  ensure();
  return new Promise((resolve) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        public_id: filename,
        format: "pdf",
        overwrite: true,
      },
      (err, res) => {
        if (err) {
          console.error("[cloudinary] buffer upload failed:", err);
          resolve(null);
          return;
        }
        resolve(res?.secure_url ?? null);
      },
    );
    stream.end(buffer);
  });
}
