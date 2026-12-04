import { v2 as cloudinary } from 'cloudinary';

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (cloudName && apiKey && apiSecret) {
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });
}

export const isCloudinaryConfigured = () => Boolean(cloudName && apiKey && apiSecret);

export function uploadBuffer(buffer, { folder, publicId, mimeType = 'image/jpeg' } = {}) {
  if (!isCloudinaryConfigured()) {
    return Promise.resolve({ url: `data:${mimeType};base64,${buffer.toString('base64')}`, publicId: '' });
  }

  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      {
        folder: [process.env.CLOUDINARY_FOLDER, folder].filter(Boolean).join('/'),
        public_id: publicId,
        resource_type: 'image',
        overwrite: Boolean(publicId),
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    ).end(buffer);
  });
}

export async function deleteImage(publicId) {
  if (!publicId || !isCloudinaryConfigured()) return;
  await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
}
