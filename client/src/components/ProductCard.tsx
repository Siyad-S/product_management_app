'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, ImageIcon, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Product } from '@/types';
import { formatPrice } from '@/lib/formatPrice';
import { formatVariantLabel, getVariantKey } from '@/lib/formatVariant';
import {
  useDeleteProductMutation,
  useToggleWishlistMutation,
} from '@/store/api';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ConfirmModal } from '@/components/ui/confirm-modal';

export function ProductCard({ product }: { product: Product }) {
  const [toggleWishlist, { isLoading }] = useToggleWishlistMutation();
  const [deleteProduct, { isLoading: isDeleting }] =
    useDeleteProductMutation();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const lowestPrice =
    product.minPrice ??
    (product.variants?.length
      ? Math.min(...product.variants.map((v) => v.price))
      : 0);

  const isWishlisted = Boolean(product.isWishlisted);

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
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

  const handleOpenDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteProduct(product._id).unwrap();
      toast.success('Product deleted');
      setConfirmOpen(false);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        'Failed to delete product';
      toast.error(msg);
    }
  };

  return (
    <>
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        className="h-full"
      >
        <Link href={`/products/${product._id}`} className="group block h-full">
          <Card className="flex h-full flex-col overflow-hidden transition-all duration-200 hover:border-[#4F46E5]/40 hover:shadow-lg hover:shadow-indigo-500/5">
            <div className="relative flex h-44 w-full items-center justify-center overflow-hidden bg-slate-100">
              {product.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <ImageIcon className="h-12 w-12 text-slate-300 transition-transform duration-300 group-hover:scale-110" />
              )}

              <motion.button
                type="button"
                whileTap={{ scale: 0.82 }}
                onClick={handleToggleWishlist}
                disabled={isLoading}
                aria-label={
                  isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'
                }
                className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-white/95 shadow-sm backdrop-blur-xs transition hover:scale-105 disabled:opacity-60"
              >
                <Heart
                  className={`h-4 w-4 transition-colors ${
                    isWishlisted
                      ? 'fill-[#EF4444] text-[#EF4444]'
                      : 'text-slate-400 group-hover:text-rose-400'
                  }`}
                />
              </motion.button>
            </div>

            <div className="flex flex-1 flex-col gap-2 p-4">
              <h3 className="line-clamp-1 text-sm font-semibold text-[#0F172A] transition-colors group-hover:text-[#4F46E5]">
                {product.name}
              </h3>
              <p className="text-sm font-bold text-[#4F46E5]">
                From {formatPrice(lowestPrice)}
              </p>

              <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {product.variants?.map((variant, idx) => (
                    <Badge
                      key={getVariantKey(variant) || idx}
                      className="rounded-md px-2"
                    >
                      {formatVariantLabel(variant)}
                    </Badge>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleOpenDelete}
                  aria-label={`Delete ${product.name}`}
                  className="shrink-0 cursor-pointer rounded-md p-1.5 text-[#64748B] transition hover:bg-red-50 hover:text-[#EF4444]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </Card>
        </Link>
      </motion.div>

      <ConfirmModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete product"
        description={`Are you sure you want to delete "${product.name}"? This action cannot be undone.`}
        isLoading={isDeleting}
      />
    </>
  );
}
