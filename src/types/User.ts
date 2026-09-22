export type UserRole = 'USER' | 'ADMIN';

export type User = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
};

export type AuthResponse = {
  user: User;
  accessToken: string;
};
