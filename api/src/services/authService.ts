import bcrypt from 'bcryptjs';

import {UserRole} from '../generated/prisma/enums.js';
import {AppError} from '../errors/AppError.js';
import {prisma} from '../lib/prisma.js';
import {signAccessToken} from '../lib/jwt.js';
import type {
  LoginInput,
  RegisterInput,
} from '../schemas/authSchema.js';

const HASH_ROUNDS = 12;

function serializeUser(user: {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function register(input: RegisterInput) {
  const existingUser = await prisma.user.findUnique({
    where: {
      email: input.email,
    },
  });

  if (existingUser) {
    throw new AppError(409, 'Este e-mail já está cadastrado.');
  }

  const passwordHash = await bcrypt.hash(
    input.password,
    HASH_ROUNDS,
  );

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      role: UserRole.USER,
    },
  });

  const accessToken = signAccessToken({
    userId: user.id,
    role: user.role,
  });

  return {
    user: serializeUser(user),
    accessToken,
  };
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: {
      email: input.email,
    },
  });

  if (!user) {
    throw new AppError(401, 'E-mail ou senha inválidos.');
  }

  const passwordMatches = await bcrypt.compare(
    input.password,
    user.passwordHash,
  );

  if (!passwordMatches) {
    throw new AppError(401, 'E-mail ou senha inválidos.');
  }

  const accessToken = signAccessToken({
    userId: user.id,
    role: user.role,
  });

  return {
    user: serializeUser(user),
    accessToken,
  };
}
