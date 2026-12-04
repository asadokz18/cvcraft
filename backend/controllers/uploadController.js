import { ApiError, asyncHandler, sendSuccess } from '../utils/helper.js';
import { uploadBuffer } from '../library/cloudinary.js';

// POST /api/upload/image
export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file?.buffer) throw new ApiError(400, 'Please choose an image to upload.');

  const image = await uploadBuffer(req.file.buffer, { folder: 'uploads', mimeType: req.file.mimetype });
  sendSuccess(res, { image }, 201, 'Image uploaded.');
});
