import type {Product} from '../types/Product';

export const mockProducts: Product[] = [
  {
    id: 1,
    name: 'Mouse Gamer',
    description: 'Mouse ergonômico com iluminação RGB e seis botões.',
    price: 199.9,
    stock: 12,
    category: 'Periféricos',
    imageUrl: null,
  },
  {
    id: 2,
    name: 'Teclado Mecânico',
    description: 'Teclado mecânico compacto com switches vermelhos.',
    price: 299.9,
    stock: 8,
    category: 'Periféricos',
    imageUrl: null,
  },
  {
    id: 3,
    name: 'Headset Wireless',
    description: 'Headset sem fio com microfone removível.',
    price: 349.9,
    stock: 5,
    category: 'Áudio',
    imageUrl: null,
  },
  {
    id: 4,
    name: 'Monitor 24 polegadas',
    description: 'Monitor Full HD IPS com taxa de atualização de 180 Hz.',
    price: 1099.9,
    stock: 3,
    category: 'Monitores',
    imageUrl: null,
  },
];
