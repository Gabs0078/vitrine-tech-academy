import {z} from 'zod';

const emailSchema = z
  .string()
  .trim()
  .email('Informe um e-mail válido.')
  .max(254, 'O e-mail deve possuir no máximo 254 caracteres.')
  .transform(value => value.toLowerCase());

const passwordSchema = z
  .string()
  .min(8, 'A senha deve possuir pelo menos 8 caracteres.')
  .refine(
    password => Buffer.byteLength(password, 'utf8') <= 72,
    'A senha deve possuir no máximo 72 bytes.',
  )
  .refine(
    password => /[a-z]/.test(password),
    'A senha deve possuir pelo menos uma letra minúscula.',
  )
  .refine(
    password => /[A-Z]/.test(password),
    'A senha deve possuir pelo menos uma letra maiúscula.',
  )
  .refine(
    password => /\d/.test(password),
    'A senha deve possuir pelo menos um número.',
  );

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'O nome deve possuir pelo menos 2 caracteres.')
      .max(100, 'O nome deve possuir no máximo 100 caracteres.'),
    email: emailSchema,
    password: passwordSchema,
  })
  .strict();

export const loginSchema = z
  .object({
    email: emailSchema,
    password: z
      .string()
      .min(1, 'Informe a senha.')
      .refine(
        password => Buffer.byteLength(password, 'utf8') <= 72,
        'A senha deve possuir no máximo 72 bytes.',
      ),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
