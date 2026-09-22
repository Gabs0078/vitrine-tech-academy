import {z} from 'zod';

const nameSchema = z
  .string()
  .trim()
  .min(2, 'O nome deve possuir pelo menos 2 caracteres.')
  .max(120, 'O nome deve possuir no máximo 120 caracteres.');

const descriptionSchema = z
  .string()
  .trim()
  .min(10, 'A descrição deve possuir pelo menos 10 caracteres.')
  .max(
    1000,
    'A descrição deve possuir no máximo 1000 caracteres.',
  );

const priceInCentsSchema = z.coerce
  .number()
  .int('O preço deve ser informado em centavos inteiros.')
  .positive('O preço deve ser maior que zero.')
  .max(100000000, 'O preço informado é muito elevado.');

const stockSchema = z.coerce
  .number()
  .int('O estoque deve ser um número inteiro.')
  .min(0, 'O estoque não pode ser negativo.')
  .max(1000000, 'O estoque informado é muito elevado.');

const categorySchema = z
  .string()
  .trim()
  .min(2, 'A categoria deve possuir pelo menos 2 caracteres.')
  .max(
    60,
    'A categoria deve possuir no máximo 60 caracteres.',
  );

export const createProductSchema = z
  .object({
    name: nameSchema,
    description: descriptionSchema,
    priceInCents: priceInCentsSchema,
    stock: stockSchema,
    category: categorySchema,
  })
  .strict();

export const updateProductSchema = z
  .object({
    name: nameSchema.optional(),
    description: descriptionSchema.optional(),
    priceInCents: priceInCentsSchema.optional(),
    stock: stockSchema.optional(),
    category: categorySchema.optional(),
  })
  .strict()
  .refine(
    input => Object.keys(input).length > 0,
    'Informe pelo menos um campo para atualização.',
  );

export const productIdSchema = z.object({
  id: z.coerce
    .number()
    .int('O identificador deve ser um número inteiro.')
    .positive('O identificador deve ser positivo.'),
});

export const listProductsQuerySchema = z.object({
  search: z
    .string()
    .trim()
    .max(100, 'A pesquisa deve possuir no máximo 100 caracteres.')
    .optional(),
});

export type CreateProductInput = z.infer<
  typeof createProductSchema
>;

export type UpdateProductInput = z.infer<
  typeof updateProductSchema
>
