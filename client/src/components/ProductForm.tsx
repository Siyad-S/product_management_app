'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Info, ImagePlus, Loader2, Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  useAddProductMutation,
  useGetCategoriesQuery,
  useGetSubCategoriesQuery,
  useUpdateProductMutation,
} from '@/store/api';
import {
  CATEGORIES_PAGE_LIMIT,
  SUBCATEGORIES_PAGE_LIMIT,
} from '@/lib/constants';
import { getVariantAttributes } from '@/lib/formatVariant';
import type { Product } from '@/types';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface VariantDraft {
  attributes: Record<string, string>;
  price: string;
  qty: string;
}

interface FieldErrors {
  name?: string;
  category?: string;
  subCategory?: string;
  image?: string;
  variants?: string;
  variantRows?: Record<number, string>;
}

interface ApiErrorPayload {
  data?: {
    message?: string;
    errors?: Array<{ field?: string; message?: string }>;
  };
}

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function getRefId(ref: Product['category'] | undefined): string {
  if (!ref) return '';
  return typeof ref === 'object' ? ref._id : ref;
}

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const isEdit = Boolean(product);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(product?.name ?? '');
  const [categoryId, setCategoryId] = useState(() => getRefId(product?.category));
  const [subCategoryId, setSubCategoryId] = useState(() =>
    getRefId(product?.subCategory)
  );
  const [description, setDescription] = useState(product?.description ?? '');
  const [existingImageUrl, setExistingImageUrl] = useState(
    product?.image ?? ''
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(product?.image ?? '');
  const [isDragging, setIsDragging] = useState(false);

  const [variants, setVariants] = useState<VariantDraft[]>(() =>
    product?.variants?.length
      ? product.variants.map((v) => ({
          attributes: { ...getVariantAttributes(v) },
          price: String(v.price),
          qty: String(v.qty),
        }))
      : [{ attributes: {}, price: '', qty: '' }]
  );
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(existingImageUrl);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile, existingImageUrl]);

  const { data: categoriesData, isLoading: loadingCategories } =
    useGetCategoriesQuery({ page: 1, limit: CATEGORIES_PAGE_LIMIT });

  const { data: subCategoriesData, isLoading: loadingSubCategories } =
    useGetSubCategoriesQuery(
      { category: categoryId, page: 1, limit: SUBCATEGORIES_PAGE_LIMIT },
      { skip: !categoryId }
    );

  const [addProduct, { isLoading: isCreating }] = useAddProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const isSubmitting = isCreating || isUpdating;

  const categories = categoriesData?.data || [];
  const subCategories = subCategoriesData?.data || [];

  const activeAttributes = useMemo(() => {
    if (!subCategoryId) return [];

    const selectedSubCategory = subCategories.find(
      (s) => s._id === subCategoryId
    );
    if (selectedSubCategory?.variantAttributes?.length) {
      return selectedSubCategory.variantAttributes;
    }
    if (
      product?.subCategory &&
      typeof product.subCategory === 'object' &&
      product.subCategory._id === subCategoryId &&
      product.subCategory.variantAttributes?.length
    ) {
      return product.subCategory.variantAttributes;
    }
    return ['RAM (GB)'];
  }, [subCategories, subCategoryId, product]);

  const originalAttributes = useMemo(() => {
    if (
      product?.subCategory &&
      typeof product.subCategory === 'object' &&
      product.subCategory.variantAttributes?.length
    ) {
      return product.subCategory.variantAttributes;
    }
    return ['RAM (GB)'];
  }, [product]);

  const attributesChangedInEdit = useMemo(() => {
    if (!isEdit || !product || !subCategoryId) return false;
    if (subCategoryId === getRefId(product.subCategory)) return false;
    if (originalAttributes.length !== activeAttributes.length) return true;
    return originalAttributes.some(
      (attr, idx) =>
        attr.toLowerCase() !== (activeAttributes[idx] || '').toLowerCase()
    );
  }, [isEdit, product, subCategoryId, originalAttributes, activeAttributes]);

  const handleCategoryChange = (nextCategoryId: string) => {
    setCategoryId(nextCategoryId);
    setSubCategoryId('');
    setVariants([{ attributes: {}, price: '', qty: '' }]);
    setErrors((prev) => ({
      ...prev,
      category: undefined,
      subCategory: undefined,
      variantRows: undefined,
    }));
  };

  const handleSubCategoryChange = (nextSubCategoryId: string) => {
    setSubCategoryId(nextSubCategoryId);

    const nextSub = subCategories.find((s) => s._id === nextSubCategoryId);
    const nextAttrs = nextSub?.variantAttributes?.length
      ? nextSub.variantAttributes
      : ['RAM (GB)'];

    const emptyAttributes: Record<string, string> = {};
    for (const attr of nextAttrs) {
      emptyAttributes[attr] = '';
    }

    setVariants([{ attributes: emptyAttributes, price: '', qty: '' }]);

    setErrors((prev) => ({
      ...prev,
      subCategory: undefined,
      variantRows: undefined,
    }));
  };

  const handleFileSelect = (file: File | null | undefined) => {
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setErrors((prev) => ({
        ...prev,
        image: 'Only JPG, PNG, WEBP, or GIF images are allowed',
      }));
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        image: 'Image size must be 5MB or less',
      }));
      return;
    }

    setSelectedFile(file);
    setErrors((prev) => ({ ...prev, image: undefined }));
  };

  const handleClearImage = () => {
    setSelectedFile(null);
    setExistingImageUrl('');
    setPreviewUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setErrors((prev) => ({ ...prev, image: undefined }));
  };

  const handleAttributeChange = (
    index: number,
    attrName: string,
    value: string
  ) => {
    setVariants((prev) =>
      prev.map((row, idx) =>
        idx === index
          ? { ...row, attributes: { ...row.attributes, [attrName]: value } }
          : row
      )
    );
    clearRowError(index);
  };

  const handleVariantFieldChange = (
    index: number,
    field: 'price' | 'qty',
    value: string
  ) => {
    setVariants((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
    clearRowError(index);
  };

  const clearRowError = (index: number) => {
    setErrors((prev) => {
      if (!prev.variantRows?.[index] && !prev.variants) return prev;
      const nextRows = { ...(prev.variantRows || {}) };
      delete nextRows[index];
      return { ...prev, variants: undefined, variantRows: nextRows };
    });
  };

  const handleAddVariantRow = () => {
    setVariants((prev) => [...prev, { attributes: {}, price: '', qty: '' }]);
  };

  const handleRemoveVariantRow = (index: number) => {
    if (variants.length <= 1) return;
    setVariants((prev) => prev.filter((_, idx) => idx !== index));
    setErrors((prev) => ({ ...prev, variantRows: undefined }));
  };

  const validate = (): boolean => {
    const nextErrors: FieldErrors = {};
    const rowErrors: Record<number, string> = {};

    if (!name.trim()) {
      nextErrors.name = 'Product name is required';
    } else if (name.trim().length < 2) {
      nextErrors.name = 'Product name must be at least 2 characters';
    }
    if (!categoryId) {
      nextErrors.category = 'Category is required';
    }
    if (!subCategoryId) {
      nextErrors.subCategory = 'Sub-category is required';
    }

    if (variants.length < 1) {
      nextErrors.variants = 'At least one variant is required';
    } else {
      const seenKeys = new Set<string>();

      variants.forEach((row, index) => {
        const missingAttr = activeAttributes.find(
          (attr) => !(row.attributes[attr] || '').trim()
        );
        if (missingAttr) {
          rowErrors[index] = `${missingAttr}, price and qty are required`;
          return;
        }

        const key = activeAttributes
          .map(
            (attr) =>
              `${attr.toLowerCase()}:${(row.attributes[attr] || '').trim().toLowerCase()}`
          )
          .sort()
          .join('|');

        if (seenKeys.has(key)) {
          rowErrors[index] = 'Duplicate variant in same product';
          return;
        }
        seenKeys.add(key);

        if (row.price === '' || row.qty === '') {
          rowErrors[index] = 'Price and qty are required';
          return;
        }

        const price = Number(row.price);
        const qty = Number(row.qty);

        if (!Number.isFinite(price) || price < 0) {
          rowErrors[index] = 'Price must be 0 or greater';
          return;
        }
        if (!Number.isInteger(qty) || qty < 0) {
          rowErrors[index] = 'Qty must be a whole number 0 or greater';
        }
      });
    }

    if (Object.keys(rowErrors).length > 0) {
      nextErrors.variantRows = rowErrors;
    }

    setErrors(nextErrors);
    return (
      !nextErrors.name &&
      !nextErrors.category &&
      !nextErrors.subCategory &&
      !nextErrors.image &&
      !nextErrors.variants &&
      Object.keys(rowErrors).length === 0
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const normalizedVariants = variants.map((v) => {
      const attributes: Record<string, string> = {};
      for (const attr of activeAttributes) {
        attributes[attr] = (v.attributes[attr] || '').trim();
      }
      return {
        attributes,
        price: Number(v.price),
        qty: Number(v.qty),
      };
    });

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('description', description.trim());
    formData.append('subCategory', subCategoryId);
    formData.append('variants', JSON.stringify(normalizedVariants));

    if (selectedFile) {
      formData.append('image', selectedFile);
    } else {
      formData.append('image', existingImageUrl);
    }

    try {
      const res =
        isEdit && product
          ? await updateProduct({ id: product._id, body: formData }).unwrap()
          : await addProduct(formData).unwrap();

      toast.success(isEdit ? 'Product updated!' : 'Product added!');
      router.push(`/products/${res.data._id}`);
    } catch (err: unknown) {
      const payload = (err as ApiErrorPayload)?.data;
      if (Array.isArray(payload?.errors) && payload.errors.length > 0) {
        const nextErrors: FieldErrors = {};
        const rowErrors: Record<number, string> = {};
        for (const item of payload.errors) {
          if (!item.field || !item.message) continue;
          if (item.field === 'name') nextErrors.name = item.message;
          else if (item.field === 'subCategory')
            nextErrors.subCategory = item.message;
          else if (item.field === 'variants')
            nextErrors.variants = item.message;
          else if (item.field.startsWith('variants.')) {
            const idx = Number(item.field.split('.')[1]);
            if (Number.isInteger(idx) && !rowErrors[idx]) {
              rowErrors[idx] = item.message;
            }
          }
        }
        if (Object.keys(rowErrors).length > 0) {
          nextErrors.variantRows = rowErrors;
        }
        setErrors(nextErrors);
      }
      toast.error(payload?.message || 'Failed to save product');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid gap-6 lg:grid-cols-2"
    >
      <Card className="space-y-4 p-4 sm:p-5">
        <Input
          label="Product name *"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
          }}
          placeholder="e.g. Aero Laptop 14"
          error={errors.name}
        />

        <div>
          <label
            htmlFor="category"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B]"
          >
            Category *
          </label>
          <select
            id="category"
            value={categoryId}
            onChange={(e) => handleCategoryChange(e.target.value)}
            disabled={loadingCategories}
            className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 ${
              errors.category
                ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/20'
                : 'border-[#E2E8F0] focus:border-[#4F46E5] focus:ring-[#4F46E5]/20'
            }`}
          >
            <option value="">
              {loadingCategories ? 'Loading categories...' : 'Select category'}
            </option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1 text-xs font-medium text-[#EF4444]">
              {errors.category}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="subCategory"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B]"
          >
            Sub-category *
          </label>
          <select
            id="subCategory"
            value={subCategoryId}
            onChange={(e) => handleSubCategoryChange(e.target.value)}
            disabled={!categoryId || loadingSubCategories}
            className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-[#64748B] ${
              errors.subCategory
                ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/20'
                : 'border-[#E2E8F0] focus:border-[#4F46E5] focus:ring-[#4F46E5]/20'
            }`}
          >
            <option value="">
              {!categoryId
                ? 'Choose a category first'
                : loadingSubCategories
                  ? 'Loading sub-categories...'
                  : 'Select sub-category'}
            </option>
            {subCategories.map((sub) => (
              <option key={sub._id} value={sub._id}>
                {sub.name}
              </option>
            ))}
          </select>
          {errors.subCategory && (
            <p className="mt-1 text-xs font-medium text-[#EF4444]">
              {errors.subCategory}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="description"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B]"
          >
            Description
          </label>
          <textarea
            id="description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description..."
            className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B]">
            Image (Optional)
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(e) => handleFileSelect(e.target.files?.[0])}
            className="hidden"
          />

          {previewUrl ? (
            <div className="relative overflow-hidden rounded-xl border border-[#E2E8F0] bg-slate-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Product preview"
                className="h-44 w-full object-cover"
              />
              <div className="absolute right-2 top-2 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-lg border border-[#E2E8F0] bg-white/95 px-2.5 py-1 text-xs font-semibold text-[#0F172A] shadow-sm transition hover:bg-white"
                >
                  Change
                </button>
                <button
                  type="button"
                  onClick={handleClearImage}
                  aria-label="Remove image"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white/95 text-[#EF4444] shadow-sm transition hover:bg-red-50"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFileSelect(e.dataTransfer.files?.[0]);
              }}
              className={`flex w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed px-4 py-6 text-center transition ${
                isDragging
                  ? 'border-[#4F46E5] bg-[#EEF2FF]/60'
                  : 'border-[#E2E8F0] bg-slate-50/50 hover:border-[#4F46E5]/60 hover:bg-slate-50'
              }`}
            >
              <ImagePlus className="h-6 w-6 text-[#64748B]" />
              <span className="text-sm font-medium text-[#0F172A]">
                Click to upload or drag an image
              </span>
              <span className="text-xs text-[#64748B]">
                JPG, PNG, WEBP or GIF (max 5MB)
              </span>
            </button>
          )}

          {errors.image && (
            <p className="mt-1 text-xs font-medium text-[#EF4444]">
              {errors.image}
            </p>
          )}
        </div>
      </Card>

      <Card className="h-fit space-y-4 p-4 sm:p-5">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A]">Variants *</h2>
          <p className="text-xs text-[#64748B]">
            {subCategoryId ? (
              <>
                Attributes for this sub-category:{' '}
                <span className="font-medium text-[#0F172A]">
                  {activeAttributes.join(', ')}
                </span>
              </>
            ) : (
              'Select a sub-category to load its variant attributes'
            )}
          </p>
        </div>

        {!subCategoryId ? (
          <div className="rounded-lg border border-dashed border-[#E2E8F0] bg-slate-50/50 px-4 py-8 text-center text-sm text-[#64748B]">
            Choose a category and sub-category first to enter variants.
          </div>
        ) : (
          <>
            {attributesChangedInEdit && (
          <div className="flex items-start gap-2 rounded-lg border border-indigo-200 bg-[#EEF2FF]/70 px-3 py-2.5 text-xs text-[#4F46E5]">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Sub-category changed — variant fields updated to{' '}
              <strong>{activeAttributes.join(', ')}</strong>. Please fill in
              the new attribute values before saving.
            </span>
          </div>
        )}

        <div className="space-y-3">
          {variants.map((row, index) => {
            const rowError = errors.variantRows?.[index];
            return (
              <div
                key={index}
                className="space-y-2 rounded-lg border border-[#E2E8F0] bg-slate-50/50 p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                    Variant {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveVariantRow(index)}
                    disabled={variants.length <= 1}
                    aria-label="Remove variant"
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-red-200 bg-red-50 text-[#EF4444] transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {activeAttributes.map((attr) => (
                    <div key={attr}>
                      <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                        {attr} *
                      </label>
                      <input
                        type="text"
                        value={row.attributes[attr] || ''}
                        onChange={(e) =>
                          handleAttributeChange(index, attr, e.target.value)
                        }
                        placeholder={`e.g. ${attr}`}
                        className="w-full min-w-0 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                      Price (Rs.) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={row.price}
                      onChange={(e) =>
                        handleVariantFieldChange(index, 'price', e.target.value)
                      }
                      placeholder="54999"
                      className="w-full min-w-0 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                      Qty *
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={row.qty}
                      onChange={(e) =>
                        handleVariantFieldChange(index, 'qty', e.target.value)
                      }
                      placeholder="20"
                      className="w-full min-w-0 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20"
                    />
                  </div>
                </div>

                {rowError && (
                  <p className="text-xs font-medium text-[#EF4444]">
                    {rowError}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {errors.variants && (
          <p className="text-xs font-medium text-[#EF4444]">{errors.variants}</p>
        )}

            <Button
              type="button"
              variant="secondary"
              onClick={handleAddVariantRow}
              className="w-full border-[#4F46E5]/40 text-[#4F46E5] hover:bg-[#EEF2FF]"
            >
              <Plus className="h-4 w-4" />
              Add variant
            </Button>
          </>
        )}
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row lg:col-span-2 lg:justify-end">
        <Button
          type="button"
          variant="secondary"
          onClick={() =>
            router.push(
              isEdit && product ? `/products/${product._id}` : '/products'
            )
          }
          className="w-full sm:flex-1 lg:w-36 lg:flex-initial"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:flex-1 lg:w-44 lg:flex-initial"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Save product
        </Button>
      </div>
    </form>
  );
}
