import type {
  NextFunction,
  Request,
  Response,
} from 'express';

import {AppError} from '../errors/AppError.js';
import {prisma} from '../lib/prisma.js';
import {verifyAccessToken} from '../lib/jwt.js';

export async function requireAuth(
  request: Request,
  _response: Response,
  next: NextFunction,
) {
  try {
    const authorization = request.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      throw new AppError(
        401,
        'Token de autenticação não informado.',
      );
    }

    const token = authorization.slice(7).trim();

    if (!token) {
      throw new AppError(
        401,
        'Token de autenticação não informado.',
      );
    }

    const payload = verifyAccessToken(token);

    const user = await prisma.user.findUnique({
      where: {
        id: payload.userId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    if (!user) {
      throw new AppError(401, 'Usuário não encontrado.');
    }

    request.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
