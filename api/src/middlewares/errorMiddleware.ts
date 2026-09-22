import type {ErrorRequestHandler} from 'express';
import multer from 'multer';
import {ZodError} from 'zod';

import {AppError} from '../errors/AppError.js';

export const errorMiddleware: ErrorRequestHandler = (
  error,
  _request,
  response,
  _next,
) => {
  if (error instanceof multer.MulterError) {
    const message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'A imagem deve possuir no máximo 5 MB.'
        : 'Não foi possível processar o arquivo enviado.';

    response.status(400).json({message});
    return;
  }

  if (error instanceof ZodError) {
    response.status(400).json({
      message: 'Dados inválidos.',
      issues: error.issues.map(issue => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      message: error.message,
    });
    return;
  }

  if (error instanceof SyntaxError) {
    response.status(400).json({
      message: 'O corpo JSON da requisição é inválido.',
    });
    return;
  }

  console.error('Erro interno não tratado:', error);

  response.status(500).json({
    message: 'Erro interno do servidor.',
  });
};
