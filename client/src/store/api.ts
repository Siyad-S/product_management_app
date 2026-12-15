import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_URL } from '@/lib/constants';
import type {
  ApiSingleResponse,
  AuthResponse,
  Category,
  PaginatedResponse,
  Product,
  SubCategory,
  User,
  Variant,
} from '@/types';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: API_URL,
    credentials: 'include',
  }),
  tagTypes: ['Category', 'SubCategory', 'Product', 'Wishlist'],
  endpoints: (builder) => ({
    // Auth
    signup: builder.mutation<
      AuthResponse,
      { name: string; email: string; password: string }
    >({
      query: (body) => ({
        url: '/auth/signup',
        method: 'POST',
        body,
      }),
    }),
    login: builder.mutation<
      AuthResponse,
      { email: string; password: string }
    >({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
    }),
    logoutUser: builder.mutation<{ success: boolean; message: string }, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
    }),
    getMe: builder.query<{ success: boolean; user: User }, void>({
      query: () => '/auth/me',
    }),

    // Categories
    getCategories: builder.query<
      PaginatedResponse<Category>,
      { search?: string; page?: number; limit?: number } | void
    >({
      query: (params) => ({
        url: '/categories/list',
        params: params || undefined,
      }),
      providesTags: ['Category'],
    }),
    addCategory: builder.mutation<ApiSingleResponse<Category>, { name: string }>({
      query: (body) => ({
        url: '/categories/create',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Category'],
    }),
    updateCategory: builder.mutation<
      ApiSingleResponse<Category>,
      { id: string; name: string }
    >({
      query: ({ id, name }) => ({
        url: `/categories/update/${id}`,
        method: 'PUT',
        body: { name },
      }),
      invalidatesTags: ['Category', 'SubCategory', 'Product'],
    }),
    deleteCategory: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/categories/delete/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Category', 'SubCategory', 'Product'],
    }),

    // Sub-categories
    getSubCategories: builder.query<
      PaginatedResponse<SubCategory>,
      { category?: string; search?: string; page?: number; limit?: number } | void
    >({
      query: (params) => ({
        url: '/subcategories/list',
        params: params || undefined,
      }),
      providesTags: ['SubCategory'],
    }),
    addSubCategory: builder.mutation<
      ApiSingleResponse<SubCategory>,
      { name: string; category: string; variantAttributes?: string[] }
    >({
      query: (body) => ({
        url: '/subcategories/create',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['SubCategory', 'Category'],
    }),
    updateSubCategory: builder.mutation<
      ApiSingleResponse<SubCategory>,
      {
        id: string;
        name?: string;
        category?: string;
        variantAttributes?: string[];
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/subcategories/update/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['SubCategory', 'Category', 'Product'],
    }),
    deleteSubCategory: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/subcategories/delete/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['SubCategory', 'Category', 'Product'],
    }),

    // Products
    getProducts: builder.query<
      PaginatedResponse<Product>,
      {
        search?: string;
        subCategory?: string;
        page?: number;
        limit?: number;
      } | void
    >({
      query: (params) => ({
        url: '/products/list',
        params: params || undefined,
      }),
      serializeQueryArgs: ({ endpointName, queryArgs }) => {
        const search = queryArgs?.search || '';
        const subCategory = queryArgs?.subCategory || '';
        return `${endpointName}-${search}-${subCategory}`;
      },
      merge: (currentCache, newItems, { arg }) => {
        if (!arg?.page || arg.page <= 1) {
          return newItems;
        }
        const existingIds = new Set(currentCache.data.map((item) => item._id));
        const nextItems = newItems.data.filter(
          (item) => !existingIds.has(item._id)
        );
        return {
          ...newItems,
          data: [...currentCache.data, ...nextItems],
        };
      },
      forceRefetch: ({ currentArg, previousArg }) =>
        currentArg?.page !== previousArg?.page,
      providesTags: ['Product'],
    }),
    getProduct: builder.query<ApiSingleResponse<Product>, string>({
      query: (id) => `/products/${id}`,
      providesTags: (_result, _err, id) => [{ type: 'Product', id }, 'Product'],
    }),
    addProduct: builder.mutation<
      ApiSingleResponse<Product>,
      | FormData
      | {
          name: string;
          description?: string;
          image?: string;
          subCategory: string;
          variants: Variant[];
        }
    >({
      query: (body) => ({
        url: '/products/create',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Product', 'SubCategory'],
    }),
    updateProduct: builder.mutation<
      ApiSingleResponse<Product>,
      | { id: string; body: FormData }
      | {
          id: string;
          name?: string;
          description?: string;
          image?: string;
          subCategory?: string;
          variants?: Variant[];
        }
    >({
      query: (arg) => ({
        url: `/products/update/${arg.id}`,
        method: 'PUT',
        body: 'body' in arg ? arg.body : (({ id: _id, ...rest }) => rest)(arg),
      }),
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'Product', id },
        'Product',
        'Wishlist',
      ],
    }),
    deleteProduct: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/products/delete/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Product', 'SubCategory', 'Wishlist'],
    }),

    // Wishlist
    getWishlist: builder.query<
      PaginatedResponse<Product>,
      { page?: number; limit?: number } | void
    >({
      query: (params) => ({
        url: '/wishlist/list',
        params: params || undefined,
      }),
      serializeQueryArgs: ({ endpointName, queryArgs }) =>
        `${endpointName}-${queryArgs?.limit ?? 'default'}`,
      merge: (currentCache, newItems, { arg }) => {
        if (!arg?.page || arg.page <= 1) {
          return newItems;
        }
        const existingIds = new Set(currentCache.data.map((item) => item._id));
        const nextItems = newItems.data.filter(
          (item) => !existingIds.has(item._id)
        );
        return {
          ...newItems,
          data: [...currentCache.data, ...nextItems],
        };
      },
      forceRefetch: ({ currentArg, previousArg }) =>
        currentArg?.page !== previousArg?.page,
      providesTags: ['Wishlist'],
    }),
    toggleWishlist: builder.mutation<
      { success: boolean },
      { productId: string; isWishlisted: boolean }
    >({
      query: ({ productId, isWishlisted }) => ({
        url: `/wishlist/${productId}`,
        method: isWishlisted ? 'DELETE' : 'POST',
      }),
      async onQueryStarted(
        { productId, isWishlisted },
        { dispatch, getState, queryFulfilled }
      ) {
        const patches: Array<{ undo: () => void }> = [];

        const productEntries = api.util.selectInvalidatedBy(getState(), [
          'Product',
        ]);
        for (const entry of productEntries) {
          if (entry.endpointName === 'getProducts') {
            patches.push(
              dispatch(
                api.util.updateQueryData(
                  'getProducts',
                  entry.originalArgs as {
                    search?: string;
                    subCategory?: string;
                    page?: number;
                    limit?: number;
                  },
                  (draft) => {
                    const target = draft.data.find((p) => p._id === productId);
                    if (target) {
                      target.isWishlisted = !isWishlisted;
                    }
                  }
                )
              )
            );
          }
        }

        patches.push(
          dispatch(
            api.util.updateQueryData('getProduct', productId, (draft) => {
              if (draft.data) {
                draft.data.isWishlisted = !isWishlisted;
              }
            })
          )
        );

        if (isWishlisted) {
          const wishlistEntries = api.util.selectInvalidatedBy(getState(), [
            'Wishlist',
          ]);
          for (const entry of wishlistEntries) {
            if (entry.endpointName === 'getWishlist') {
              patches.push(
                dispatch(
                  api.util.updateQueryData(
                    'getWishlist',
                    entry.originalArgs as { page?: number; limit?: number },
                    (draft) => {
                      const before = draft.data.length;
                      draft.data = draft.data.filter(
                        (p) => p._id !== productId
                      );
                      if (draft.data.length < before && draft.total > 0) {
                        draft.total -= 1;
                      }
                    }
                  )
                )
              );
            }
          }
        }

        try {
          await queryFulfilled;
        } catch {
          patches.forEach((p) => p.undo());
        }
      },
      invalidatesTags: ['Wishlist', 'Product'],
    }),
  }),
});

export const {
  useSignupMutation,
  useLoginMutation,
  useLogoutUserMutation,
  useLazyGetMeQuery,
  useGetCategoriesQuery,
  useAddCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useGetSubCategoriesQuery,
  useAddSubCategoryMutation,
  useUpdateSubCategoryMutation,
  useDeleteSubCategoryMutation,
  useGetProductsQuery,
  useGetProductQuery,
  useAddProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useGetWishlistQuery,
  useToggleWishlistMutation,
} = api;
