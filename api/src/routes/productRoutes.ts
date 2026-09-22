import {Router} from 'express';

import {
  createProductController,
  deleteProductController,
  findProductController,
  listProductsController,
  updateProductController,
  uploadProductImageController,
} from '../controllers/productController.js';
import {requireAdmin} from '../middlewares/adminMiddleware.js';
import {requireAuth} from '../middlewares/authMiddleware.js';
import {productImageUpload} from '../middlewares/uploadMiddleware.js';

export const productRoutes = Router();

productRoutes.get('/', listProductsController);
productRoutes.get('/:id', findProductController);

productRoutes.post(
  '/',
  requireAuth,
  requireAdmin,
  createProductController,
);

productRoutes.put(
  '/:id',
  requireAuth,
  requireAdmin,
  updateProductController,
);

productRoutes.post(
  '/:id/image',
  requireAuth,
  requireAdmin,
  productImageUpload.single('image'),
  uploadProductImageController,
);

productRoutes.delete(
  '/:id',
  requireAuth,
  requireAdmin,
  deleteProductController,
);
