'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Heart, ImageIcon, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  useDeleteProductMutation,
  useGetProductQuery,
  useToggleWishlistMutation,
} from '@/store/api';
import { formatPrice } from '@/lib/formatPrice';
import {
  formatVariantLabel,
  getVariantAttributes,
  getVariantKey,
} from '@/lib/formatVariant';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { PageTransition } from '@/components/ui/motion';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, isLoading, isError } = useGetProductQuery(id);
  const [toggleWishlist, { isLoading: isToggling }] =
    useToggleWishlistMutation();
  const [deleteProduct, { isLoading: isDeleting }] =
    useDeleteProductMutation();
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  
  const product = data?.data;

  const defaultVariantKey = useMemo(() => {
    if (!product?.variants?.length) return null;
    const sorted = [...product.variants].sort((a, b) => a.price - b.price);
    return getVariantKey(sorted[0]);
  }, [product]);

  const [selectedVariantKey, setSelectedVariantKey] = useState<string | null>(
    null
  );
  const activeVariantKey = selectedVariantKey ?? defaultVariantKey;
  const activeVariant =
    product?.variants?.find((v) => getVariantKey(v) === activeVariantKey) ||
    product?.variants?.[0];

  const attributeColumns = useMemo(() => {
    if (!product?.variants?.length) return ['Variant'];
    const keys = new Set<string>();
    product.variants.forEach((v) => {
      Object.keys(getVariantAttributes(v)).forEach((k) => keys.add(k));
    });
    return keys.size > 0 ? Array.from(keys) : ['Variant'];
  }, [product]);

  if (isLoading) {
    return (
      <Card className="p-6">
        <Skeleton className="h-80 w-full" />
      </Card>
    );
  }

  if (isError || !product) {
    return (
      <Card className="p-8 text-center">
        <p className="text-base font-semibold text-[#0F172A]">
          Product not found
        </p>
        <Link
          href="/products"
          className="mt-4 inline-block text-sm font-medium text-[#4F46E5] hover:underline"
        >
          Back to products
        </Link>
      </Card>
    );
  }

  const categoryName =
    typeof product.category === 'object' ? product.category.name : 'Category';
  const subCategoryName =
    typeof product.subCategory === 'object'
      ? product.subCategory.name
      : 'Sub-category';

  const qty = activeVariant?.qty ?? 0;
  const stockBadge =
    qty === 0
      ? { label: 'Out of stock', variant: 'danger' as const }
      : qty <= 5
        ? { label: 'Only few left', variant: 'warning' as const }
        : { label: 'In stock', variant: 'success' as const };

  const isWishlisted = Boolean(product.isWishlisted);

  const handleToggleWishlist = async () => {
    try {
      await toggleWishlist({
        productId: product._id,
        isWishlisted,
      }).unwrap();
      toast.success(
        isWishlisted ? 'Removed from wishlist' : 'Added to wishlist'
      );
    } catch {
      toast.error('Failed to update wishlist');
    }
  };

  const handleDeleteProduct = async () => {
    try {
      await deleteProduct(product._id).unwrap();
      toast.success('Product deleted');
      router.replace('/products');
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        'Failed to delete product';
      toast.error(msg);
    }
  };

  return (
    <PageTransition className="space-y-4">
      <nav className="flex flex-wrap items-center gap-y-1 text-xs font-medium text-[#64748B]">
        <span>{categoryName}</span>
        <span className="mx-2">&gt;</span>
        <span>{subCategoryName}</span>
        <span className="mx-2">&gt;</span>
        <span className="text-[#0F172A]">{product.name}</span>
      </nav>

      <Card className="grid gap-6 p-4 sm:p-6 md:grid-cols-2 md:gap-8">
        <div className="relative flex h-60 items-center justify-center overflow-hidden rounded-xl border border-[#E2E8F0] bg-slate-100 sm:h-80">
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageIcon className="h-16 w-16 text-slate-300" />
          )}
        </div>

        <div className="space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">{product.name}</h1>
            {product.description && (
              <p className="mt-1.5 text-sm text-[#64748B]">
                {product.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="text-2xl font-bold text-[#4F46E5]">
              {formatPrice(activeVariant?.price)}
            </span>
            <Badge variant={stockBadge.variant}>{stockBadge.label}</Badge>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#64748B]">
              Select {attributeColumns.join(' / ')}
            </p>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((variant, idx) => {
                const variantKey = getVariantKey(variant);
                const selected = variantKey === getVariantKey(activeVariant || variant);
                return (
                  <Button
                    key={variantKey || idx}
                    variant={selected ? 'primary' : 'secondary'}
                    onClick={() => setSelectedVariantKey(variantKey)}
                    className="px-3.5 py-1.5 text-xs"
                  >
                    {formatVariantLabel(variant)}
                  </Button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-[#64748B]">
              Quantity available: {qty} units
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              variant="danger"
              onClick={handleToggleWishlist}
              disabled={isToggling}
              className="w-full py-2.5 sm:flex-1"
            >
              <Heart
                className={`h-4 w-4 ${isWishlisted ? 'fill-[#EF4444]' : ''}`}
              />
              {isWishlisted ? 'Wishlisted' : 'Add to wishlist'}
            </Button>

            <Link
              href={`/products/${product._id}/edit`}
              className="w-full sm:flex-1"
            >
              <Button variant="secondary" className="w-full py-2.5 text-[#4F46E5]">
                <Pencil className="h-4 w-4" />
                Edit product
              </Button>
            </Link>

            <Button
              variant="danger"
              onClick={() => setConfirmDeleteOpen(true)}
              className="w-full py-2.5 sm:w-auto"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#64748B]">
              All variants
            </p>
            <div className="overflow-x-auto rounded-lg border border-[#E2E8F0]">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-[#64748B]">
                  <tr>
                    {attributeColumns.map((col) => (
                      <th key={col} className="px-3 py-2">
                        {col}
                      </th>
                    ))}
                    <th className="px-3 py-2">Price</th>
                    <th className="px-3 py-2">Qty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {product.variants.map((variant, idx) => {
                    const variantKey = getVariantKey(variant);
                    const attrs = getVariantAttributes(variant);
                    const isSelected =
                      activeVariant && variantKey === getVariantKey(activeVariant);
                    return (
                      <tr
                        key={variantKey || idx}
                        className={isSelected ? 'bg-[#EEF2FF]/70 font-semibold' : ''}
                      >
                        {attributeColumns.map((col) => (
                          <td key={col} className="px-3 py-2">
                            {attrs[col] || '-'}
                          </td>
                        ))}
                        <td className="px-3 py-2">
                          {formatPrice(variant.price)}
                        </td>
                        <td className="px-3 py-2">{variant.qty}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Card>

      <ConfirmModal
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDeleteProduct}
        title="Delete product"
        description={`Are you sure you want to delete "${product.name}"? This action cannot be undone.`}
        isLoading={isDeleting}
      />
    </PageTransition>
  );
}
