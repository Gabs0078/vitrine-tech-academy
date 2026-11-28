import 'dotenv/config';

import {startEvents} from './lib/redis.js';
import {app} from './app.js';

void startEvents();

const port = Number(process.env.PORT) || 3333;

app.listen(port, '0.0.0.0', () => {
  console.log(`Vitrine Mobile API executando na porta ${port}`);
});
