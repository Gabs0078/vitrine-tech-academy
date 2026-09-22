import type {
  NextFunction,
  Request,
  Response,
} from 'express';

import {UserRole} from '../generated/prisma/enums.js';
import {AppError} from '../errors/AppError.js';

export function requireAdmin(
  request: Request,
  _response: Response,
  next: NextFunction,
) {
  if (!request.user) {
    next(new AppError(401, 'Usuário não autenticado.'));
    return;
  }

  if (request.user.role !== UserRole.ADMIN) {
    next(
      new AppError(
        403,
        'Apenas administradores podem realizar esta operação.',
      ),
    );
    return;
  }

  next();
}
