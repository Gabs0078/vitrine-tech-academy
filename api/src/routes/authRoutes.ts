import {Router} from 'express';
import {rateLimit} from 'express-rate-limit';

import {
  loginController,
  meController,
  registerController,
} from '../controllers/authController.js';
import {requireAuth} from '../middlewares/authMiddleware.js';

export const authRoutes = Router();

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message:
      'Muitas tentativas de autenticação. Tente novamente mais tarde.',
  },
});

authRoutes.post(
  '/register',
  authRateLimiter,
  registerController,
);

authRoutes.post(
  '/login',
  authRateLimiter,
  loginController,
);

authRoutes.get('/me', requireAuth, meController);
