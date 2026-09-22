import type {
  NextFunction,
  Request,
  Response,
} from 'express';

import {AppError} from '../errors/AppError.js';
import {
  createProductSchema,
  listProductsQuerySchema,
  productIdSchema,
  updateProductSchema,
} from '../schemas/productSchema.js';
import {
  createProduct,
  deleteProduct,
  findProductById,
  listProducts,
  updateProduct,
  updateProductImage,
} from '../services/productService.js';

export async function listProductsController(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const query = listProductsQuerySchema.parse(request.query);
    const products = await listProducts(query.search);

    response.status(200).json({
      products,
      count: products.length,
    });
  } catch (error) {
    next(error);
  }
}

export async function findProductController(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const {id} = productIdSchema.parse(request.params);
    const product = await findProductById(id);

    response.status(200).json({
      product,
    });
  } catch (error) {
    next(error);
  }
}

export async function createProductController(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    if (!request.user) {
      throw new AppError(401, 'Usuário não autenticado.');
    }

    const input = createProductSchema.parse(request.body);
    const product = await createProduct(
      input,
      request.user.id,
    );

    response.status(201).json({
      product,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProductController(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const {id} = productIdSchema.parse(request.params);
    const input = updateProductSchema.parse(request.body);
    const product = await updateProduct(id, input);

    response.status(200).json({
      product,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteProductController(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const {id} = productIdSchema.parse(request.params);

    await deleteProduct(id);

    response.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function uploadProductImageController(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const {id} = productIdSchema.parse(request.params);

    if (!request.file) {
      throw new AppError(400, 'Selecione uma imagem para o produto.');
    }

    const imagePath = `/uploads/products/${request.file.filename}`;
    const product = await updateProductImage(id, imagePath);

    response.status(200).json({product});
  } catch (error) {
    next(error);
  }
}
