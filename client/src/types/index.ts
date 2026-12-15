export interface User {
  _id: string;
  name: string;
  email: string;
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  subCategoryCount?: number;
  createdAt?: string;
}

export interface SubCategory {
  _id: string;
  name: string;
  category: string;
  variantAttributes?: string[];
  productCount?: number;
  createdAt?: string;
}

export interface Variant {
  attributes?: Record<string, string>;
  ram?: number;
  price: number;
  qty: number;
}

export interface PopulatedRef {
  _id: string;
  name: string;
  variantAttributes?: string[];
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  image?: string;
  category: PopulatedRef | string;
  subCategory: PopulatedRef | string;
  variants: Variant[];
  minPrice?: number;
  isWishlisted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSingleResponse<T> {
  success: boolean;
  data: T;
}

export interface AuthResponse {
  success: boolean;
  user: User;
}
