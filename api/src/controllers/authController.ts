import type {
  NextFunction,
  Request,
  Response,
} from 'express';

import {AppError} from '../errors/AppError.js';
import {
  loginSchema,
  registerSchema,
} from '../schemas/authSchema.js';
import {
  login,
  register,
} from '../services/authService.js';

export async function registerController(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const input = registerSchema.parse(request.body);
    const result = await register(input);

    response.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function loginController(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const input = loginSchema.parse(request.body);
    const result = await login(input);

    response.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export function meController(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  if (!request.user) {
    next(new AppError(401, 'Usuário não autenticado.'));
    return;
  }

  response.status(200).json({
    user: request.user,
  });
}
