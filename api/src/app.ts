import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import path from 'node:path';

import {errorMiddleware} from './middlewares/errorMiddleware.js';
import {authRoutes} from './routes/authRoutes.js';
import {productRoutes} from './routes/productRoutes.js';

export const app = express();

app.disable('x-powered-by');
if (process.env.TRUST_PROXY === '1') {
  app.set('trust proxy', 1);
}

app.use(helmet());
app.use(cors());
app.use('/uploads', express.static(path.resolve('uploads')));
app.use(
  express.json({
    limit: '100kb',
  }),
);

app.get('/health', (_request, response) => {
  response.status(200).json({
    status: 'ok',
    service: 'vitrine-mobile-api',
  });
});

app.use('/auth', authRoutes);
app.use('/products', productRoutes);

app.use((_request, response) => {
  response.status(404).json({
    message: 'Rota não encontrada.',
  });
});

app.use(errorMiddleware);
