import {Router} from 'express';

import {
  createProductController,
  deleteProductController,
  findProductController,
  listProductsController,
  updateProductController,
} from '../controllers/productController.js';
import {requireAdmin} from '../middlewares/adminMiddleware.js';
import {requireAuth} from '../middlewares/authMiddleware.js';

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

productRoutes.delete(
  '/:id',
  requireAuth,
  requireAdmin,
  deleteProductController,
);
