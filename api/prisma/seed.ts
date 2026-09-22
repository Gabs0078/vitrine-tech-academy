import bcrypt from 'bcryptjs';

import {UserRole} from '../src/generated/prisma/enums.js';
import {prisma} from '../src/lib/prisma.js';

const HASH_ROUNDS = 12;

async function main() {
  const [adminPasswordHash, userPasswordHash] = await Promise.all([
    bcrypt.hash('Admin@123', HASH_ROUNDS),
    bcrypt.hash('User@123', HASH_ROUNDS),
  ]);

  const admin = await prisma.user.upsert({
    where: {
      email: 'admin@vitrine.com',
    },
    update: {
      name: 'Administrador',
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
    },
    create: {
      name: 'Administrador',
      email: 'admin@vitrine.com',
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: {
      email: 'user@vitrine.com',
    },
    update: {
      name: 'Usuário',
      passwordHash: userPasswordHash,
      role: UserRole.USER,
    },
    create: {
      name: 'Usuário',
      email: 'user@vitrine.com',
      passwordHash: userPasswordHash,
      role: UserRole.USER,
    },
  });

  const seedProducts = [
    {
      name: 'Mouse Gamer',
      description: 'Mouse ergonômico com iluminação RGB e seis botões.',
      priceInCents: 19990,
      stock: 12,
      category: 'Periféricos',
    },
    {
      name: 'Teclado Mecânico',
      description: 'Teclado mecânico compacto com switches vermelhos.',
      priceInCents: 29990,
      stock: 8,
      category: 'Periféricos',
    },
    {
      name: 'Headset Wireless',
      description: 'Headset sem fio com microfone removível.',
      priceInCents: 34990,
      stock: 5,
      category: 'Áudio',
    },
    {
      name: 'Monitor 24 polegadas',
      description: 'Monitor Full HD IPS com taxa de atualização de 180 Hz.',
      priceInCents: 109990,
      stock: 3,
      category: 'Monitores',
    },
  ];

  for (const product of seedProducts) {
    await prisma.product.upsert({
      where: {
        name_createdById: {
          name: product.name,
          createdById: admin.id,
        },
      },
      update: {
        description: product.description,
        priceInCents: product.priceInCents,
        stock: product.stock,
        category: product.category,
      },
      create: {
        ...product,
        imagePath: null,
        createdById: admin.id,
      },
    });
  }

  console.log('Seed concluído com sucesso.');
  console.log('Usuário administrador: admin@vitrine.com');
  console.log('Usuário comum: user@vitrine.com');
  console.log(`${seedProducts.length} produtos disponíveis.`);
}

main()
  .catch(error => {
    console.error('Falha ao executar o seed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
