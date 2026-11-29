import {AppError} from '../errors/AppError.js';
import {unlink} from 'node:fs/promises';
import path from 'node:path';
import {prisma} from '../lib/prisma.js';
import {cacheProduct, getCachedProduct, productChanged} from '../lib/redis.js';
import type {
  CreateProductInput,
  UpdateProductInput,
} from '../schemas/productSchema.js';

type ProductRecord = {
  id: number;
  name: string;
  description: string;
  priceInCents: number;
  stock: number;
  category: string;
  imagePath: string | null;
  createdById: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy: {
    id: number;
    name: string;
  };
};

const pendingDetails = new Map<number, symbol>();

const productInclude = {
  createdBy: {
    select: {
      id: true,
      name: true,
    },
  },
} as const;

function serializeProduct(product: ProductRecord) {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    price: product.priceInCents / 100,
    priceInCents: product.priceInCents,
    stock: product.stock,
    category: product.category,
    imageUrl: product.imagePath,
    createdById: product.createdById,
    createdBy: product.createdBy,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

async function removeStoredImage(imagePath: string | null) {
  if (!imagePath?.startsWith('/uploads/products/')) {
    return;
  }

  const filename = path.basename(imagePath);

  try {
    await unlink(path.resolve('uploads', 'products', filename));
  } catch (error) {
    const errorCode = (error as NodeJS.ErrnoException).code;

    if (errorCode !== 'ENOENT') {
      throw error;
    }
  }
}

export async function listProducts(search?: string) {
  const products = await prisma.product.findMany({
    where: search
      ? {
          OR: [
            {
              name: {
                contains: search,
              },
            },
            {
              description: {
                contains: search,
              },
            },
            {
              category: {
                contains: search,
              },
            },
          ],
        }
      : undefined,
    include: productInclude,
    orderBy: {
      createdAt: 'desc',
    },
  });

  return products.map(serializeProduct);
}

export async function findProductById(id: number) {
  const cached = await getCachedProduct<ReturnType<typeof serializeProduct>>(id);
  if (cached) return cached;
  const read = Symbol();
  pendingDetails.set(id, read);
  try {
    const product = await prisma.product.findUnique({
      where: {id},
      include: productInclude,
    });

    if (!product) {
      throw new AppError(404, 'Produto não encontrado.');
    }

    const serialized = serializeProduct(product);
    if (pendingDetails.get(id) === read) {
      await cacheProduct(id, serialized);
    }
    return serialized;
  } finally {
    if (pendingDetails.get(id) === read) pendingDetails.delete(id);
  }
}

async function invalidateProduct(id: number, action: string) {
  // Uma leitura iniciada antes da mutação não deve repovoar o cache.
  pendingDetails.delete(id);
  await productChanged(id, action);
}

export async function createProduct(
  input: CreateProductInput,
  createdById: number,
) {
  const product = await prisma.product.create({
    data: {
      ...input,
      createdById,
    },
    include: productInclude,
  });

  await invalidateProduct(product.id, 'criado');
  return serializeProduct(product);
}

export async function updateProduct(
  id: number,
  input: UpdateProductInput,
) {
  const product = await prisma.product.update({
    where: {
      id,
    },
    data: input,
    include: productInclude,
  });

  await invalidateProduct(id, 'atualizado');
  return serializeProduct(product);
}

export async function deleteProduct(id: number) {
  const existingProduct = await prisma.product.findUnique({
    where: {id},
  });

  if (!existingProduct) {
    throw new AppError(404, 'Produto não encontrado.');
  }

  await prisma.product.delete({
    where: {
      id,
    },
  });

  await invalidateProduct(id, 'excluído');
  await removeStoredImage(existingProduct.imagePath);
}

export async function updateProductImage(
  id: number,
  imagePath: string,
) {
  const existingProduct = await prisma.product.findUnique({
    where: {id},
  });

  if (!existingProduct) {
    await removeStoredImage(imagePath);
    throw new AppError(404, 'Produto não encontrado.');
  }

  const product = await prisma.product.update({
    where: {id},
    data: {imagePath},
    include: productInclude,
  });

  await invalidateProduct(id, 'imagem_atualizada');
  await removeStoredImage(existingProduct.imagePath);

  return serializeProduct(product);
}
