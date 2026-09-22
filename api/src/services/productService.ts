import {AppError} from '../errors/AppError.js';
import {prisma} from '../lib/prisma.js';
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
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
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
  const product = await prisma.product.findUnique({
    where: {
      id,
    },
    include: productInclude,
  });

  if (!product) {
    throw new AppError(404, 'Produto não encontrado.');
  }

  return serializeProduct(product);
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

  return serializeProduct(product);
}

export async function updateProduct(
  id: number,
  input: UpdateProductInput,
) {
  await findProductById(id);

  const product = await prisma.product.update({
    where: {
      id,
    },
    data: input,
    include: productInclude,
  });

  return serializeProduct(product);
}

export async function deleteProduct(id: number) {
  await findProductById(id);

  await prisma.product.delete({
    where: {
      id,
    },
  });
}
