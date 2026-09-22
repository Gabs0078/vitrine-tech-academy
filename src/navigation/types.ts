export type RootStackParamList = {
  Home: undefined;
  User: undefined;
  Login: undefined;
  Register: undefined;
  AdminProducts: undefined;
  ProductForm: {
    productId?: number;
  };
  ProductDetails: {
    productId: number;
  };
};
