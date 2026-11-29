import {Platform} from 'react-native';

import type {Product} from '../types/Product';
import type {AuthResponse, User} from '../types/User';

export const API_BASE_URL = Platform.select({
  android: 'http://10.0.2.2:8080',
  default: 'http://localhost:8080',
}) as string;

type ProductInput = {
  name: string;
  description: string;
  priceInCents: number;
  stock: number;
  category: string;
};

export type ImageFile = {
  uri: string;
  type: string;
  name: string;
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const isFormData = options.body instanceof FormData;
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (options.body && !isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {...options, headers});
  } catch {
    throw new ApiError('Não foi possível conectar à API.', 0);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new ApiError('A API retornou uma resposta inesperada.', response.status);
  }

  const data = await response.json();
  if (!response.ok) {
    throw new ApiError(
      data.message ?? 'Não foi possível concluir a operação.',
      response.status,
    );
  }

  return data as T;
}

export function loginRequest(email: string, password: string) {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({email, password}),
  });
}

export function registerRequest(
  name: string,
  email: string,
  password: string,
) {
  return apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({name, email, password}),
  });
}

export async function getCurrentUser(token: string) {
  const result = await apiRequest<{user: User}>(
    '/auth/me',
    {},
    token,
  );
  return result.user;
}

export async function listProducts(search = '') {
  const query = search.trim()
    ? `?search=${encodeURIComponent(search.trim())}`
    : '';
  const result = await apiRequest<{products: Product[]}>(
    `/products${query}`,
  );
  return result.products;
}

export async function getProduct(id: number) {
  const result = await apiRequest<{product: Product}>(`/products/${id}`);
  return result.product;
}

export async function createProduct(
  input: ProductInput,
  token: string,
) {
  const result = await apiRequest<{product: Product}>(
    '/products',
    {method: 'POST', body: JSON.stringify(input)},
    token,
  );
  return result.product;
}

export async function updateProduct(
  id: number,
  input: ProductInput,
  token: string,
) {
  const result = await apiRequest<{product: Product}>(
    `/products/${id}`,
    {method: 'PUT', body: JSON.stringify(input)},
    token,
  );
  return result.product;
}

export function deleteProduct(id: number, token: string) {
  return apiRequest<void>(
    `/products/${id}`,
    {method: 'DELETE'},
    token,
  );
}

export async function uploadProductImage(
  id: number,
  image: ImageFile,
  token: string,
) {
  const formData = new FormData();
  formData.append('image', image as unknown as Blob);

  const result = await apiRequest<{product: Product}>(
    `/products/${id}/image`,
    {method: 'POST', body: formData as unknown as RequestInit['body']},
    token,
  );
  return result.product;
}

export function resolveImageUrl(imageUrl: string | null) {
  if (!imageUrl) {
    return null;
  }

  return imageUrl.startsWith('http')
    ? imageUrl
    : `${API_BASE_URL}${imageUrl}`;
}
