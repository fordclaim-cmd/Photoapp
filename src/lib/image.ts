import sharp from "sharp";
import exifr from "exifr";

interface ImageMetadata {
  width: number;
  height: number;
  latitude?: number;
  longitude?: number;
  takenAt?: Date;
}

export async function processImage(buffer: Buffer): Promise<{
  original: Buffer;
  thumbnail: Buffer;
  metadata: ImageMetadata;
}> {
  const image = sharp(buffer);
  const sharpMeta = await image.metadata();

  // Extract EXIF/GPS data
  let exifData: Record<string, unknown> = {};
  try {
    exifData = (await exifr.parse(buffer, {
      gps: true,
      exif: true,
    })) || {};
  } catch {
    // EXIF parsing can fail for some images
  }

  const metadata: ImageMetadata = {
    width: sharpMeta.width || 0,
    height: sharpMeta.height || 0,
    latitude: exifData.latitude as number | undefined,
    longitude: exifData.longitude as number | undefined,
    takenAt: exifData.DateTimeOriginal
      ? new Date(exifData.DateTimeOriginal as string)
      : undefined,
  };

  // Auto-rotate based on EXIF orientation
  const original = await sharp(buffer).rotate().jpeg({ quality: 85 }).toBuffer();

  // Generate thumbnail (400px wide)
  const thumbnail = await sharp(buffer)
    .rotate()
    .resize(400, 400, { fit: "cover" })
    .jpeg({ quality: 70 })
    .toBuffer();

  return { original, thumbnail, metadata };
}
