import {prisma} from '../lib/prisma.js';

async function checkDatabase() {
  const [usersCount, productsCount] = await Promise.all([
    prisma.user.count(),
    prisma.product.count(),
  ]);

  console.log('Conexão com SQLite realizada com sucesso.');
  console.log(`Usuários cadastrados: ${usersCount}`);
  console.log(`Produtos cadastrados: ${productsCount}`);
}

checkDatabase()
  .catch(error => {
    console.error('Falha ao acessar o banco:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
