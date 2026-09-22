import 'dotenv/config';

import {app} from './app.js';

const port = Number(process.env.PORT) || 3333;

app.listen(port, '0.0.0.0', () => {
  console.log(`Vitrine Mobile API executando na porta ${port}`);
});
