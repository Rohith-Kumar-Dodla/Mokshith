import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { privateMediaFolders } from '../../utils/privateMedia.js';
import express from 'express';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { csrfProtection } from '../../middlewares/csrf.middleware.js';
import { parseUpload } from '../../middlewares/upload.middleware.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { successResponse } from '../../utils/responseHandler.js';
import { uploadFile } from '../../services/fileUpload.service.js';
import AppError from '../../errors/AppError.js';

const router = express.Router();

router.post(
  '/image',
  authenticate,
  csrfProtection,
  parseUpload('image', { memoryOnly: true }),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError('Please upload an image file', 400);
    }

    const folder = req.body.folder || 'uploads';
    if (folder === 'homepage' && req.user.role !== 'SUPER_ADMIN') throw new AppError('Forbidden', 403);
    if (folder === 'cod-cash-proof') {
      if (req.user.role !== 'DELIVERY_PARTNER') throw new AppError('Forbidden', 403);
      const extension = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }[req.file.mimetype];
      if (!extension || !req.file.buffer) throw new AppError('Unsupported proof image', 400);

      const directory = path.resolve('private-uploads', 'cod-cash-proof');
      await fs.mkdir(directory, { recursive: true });
      const name = req.user.id + '-' + randomUUID() + extension;
      await fs.writeFile(path.join(directory, name), req.file.buffer, { flag: 'wx', mode: 0o600 });
      return successResponse(res, { url: 'private://cod-cash-proof/' + name, publicId: null }, 'Image uploaded successfully');
    }
    if (String(folder).split(/[\\/]/).some((segment) => privateMediaFolders.has(segment.toLowerCase()))) {
      throw new AppError('Use the dedicated document upload endpoint', 400);
    }
    const uploadResult = await uploadFile(req.file, folder, { allowLocalBuffer: true });

    successResponse(res, {
      url: uploadResult.url,
      publicId: uploadResult.publicId,
    }, 'Image uploaded successfully');
  })
);

export default router;
