import {randomUUID} from 'node:crypto';
import path from 'node:path';

import multer from 'multer';

import {AppError} from '../errors/AppError.js';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const uploadDirectory = path.resolve('uploads', 'products');

const extensionByMimeType: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const acceptedExtensions = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
]);

const storage = multer.diskStorage({
  destination: uploadDirectory,
  filename: (_request, file, callback) => {
    const extension = extensionByMimeType[file.mimetype];
    callback(null, `${randomUUID()}${extension}`);
  },
});

export const productImageUpload = multer({
  storage,
  limits: {
    fileSize: MAX_IMAGE_SIZE,
    files: 1,
  },
  fileFilter: (_request, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const expectedExtension = extensionByMimeType[file.mimetype];

    if (!expectedExtension || !acceptedExtensions.has(extension)) {
      callback(
        new AppError(
          400,
          'Envie uma imagem JPG, PNG ou WEBP de até 5 MB.',
        ),
      );
      return;
    }

    const jpegExtensionMatches =
      file.mimetype === 'image/jpeg' &&
      (extension === '.jpg' || extension === '.jpeg');

    if (!jpegExtensionMatches && extension !== expectedExtension) {
      callback(
        new AppError(
          400,
          'A extensão da imagem não corresponde ao seu tipo.',
        ),
      );
      return;
    }

    callback(null, true);
  },
});
