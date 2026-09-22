import jwt from 'jsonwebtoken';

import {UserRole} from '../generated/prisma/enums.js';
import {AppError} from '../errors/AppError.js';

export type AccessTokenPayload = {
  userId: number;
  role: UserRole;
};

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      'JWT_SECRET deve possuir pelo menos 32 caracteres.',
    );
  }

  return secret;
}

export function signAccessToken(user: AccessTokenPayload) {
  return jwt.sign(
    {
      role: user.role,
    },
    getJwtSecret(),
    {
      subject: String(user.userId),
      expiresIn: '1d',
    },
  );
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    const decoded = jwt.verify(token, getJwtSecret());

    if (typeof decoded === 'string') {
      throw new Error('Payload inválido.');
    }

    const userId = Number(decoded.sub);
    const role = decoded.role;

    const validRole =
      role === UserRole.USER || role === UserRole.ADMIN;

    if (!Number.isInteger(userId) || userId <= 0 || !validRole) {
      throw new Error('Payload inválido.');
    }

    return {
      userId,
      role,
    };
  } catch {
    throw new AppError(401, 'Token inválido ou expirado.');
  }
}
