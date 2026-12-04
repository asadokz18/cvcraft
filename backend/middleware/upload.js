import multer from 'multer';
import { ApiError } from '../utils/helper.js';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 2 * 1024 * 1024;

/** Memory storage – files go straight to Cloudinary, never to the (read-only) serverless disk. */
export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED.includes(file.mimetype)) return cb(new ApiError(400, 'Only JPG, PNG or WEBP images are allowed.'));
    cb(null, true);
  },
});

/** Verifies magic bytes so a renamed non-image file cannot pass the mimetype check. */
export const verifyImageSignature = (req, _res, next) => {
  const buf = req.file?.buffer;
  if (!buf) return next(new ApiError(400, 'Please choose an image to upload.'));
  const hex = buf.subarray(0, 12).toString('hex');
  const isJpeg = hex.startsWith('ffd8ff');
  const isPng = hex.startsWith('89504e470d0a1a0a');
  const isWebp = hex.startsWith('52494646') && buf.subarray(8, 12).toString() === 'WEBP';
  if (!isJpeg && !isPng && !isWebp) return next(new ApiError(400, 'The file is not a valid image.'));
  next();
};
