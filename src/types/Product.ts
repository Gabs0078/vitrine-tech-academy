export type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  priceInCents: number;
  stock: number;
  category: string;
  imageUrl: string | null;
  createdById: number;
  createdBy: {
    id: number;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
};
