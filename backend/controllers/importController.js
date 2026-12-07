import Category from '../models/Category.js';
import { ApiError, asyncHandler, sendSuccess } from '../utils/helper.js';
import { parseCVFromPdf } from '../utils/cvPdfParser.js';

// POST /api/import/pdf (guest or authenticated)
export const importCVPdf = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).select('slug name skills');
  const result = await parseCVFromPdf(req.file.buffer, categories);
  if (result.empty) {
    throw new ApiError(422, 'This PDF appears to be a scanned image without selectable text. Please upload a text-based PDF CV.');
  }
  sendSuccess(res, { cv: result.cv, meta: result.meta }, 200, 'CV extracted from PDF.');
});
