'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Heart, Loader2 } from 'lucide-react';
import { useGetWishlistQuery } from '@/store/api';
import { ProductCard } from '@/components/ProductCard';
import { PRODUCTS_PAGE_LIMIT } from '@/lib/constants';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { PageTransition, StaggerItem } from '@/components/ui/motion';

export default function WishlistPage() {
  const [page, setPage] = useState(1);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const { data, isLoading, isFetching } = useGetWishlistQuery({
    page,
    limit: PRODUCTS_PAGE_LIMIT,
  });

  const products = data?.data || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isFetching && page < totalPages) {
          setPage((prev) => prev + 1);
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [isFetching, page, totalPages]);

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="text-2xl font-bold text-[#0F172A]">My wishlist</h1>
        <span className="text-sm text-[#64748B]">
          {total} {total === 1 ? 'item' : 'items'}
        </span>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Card key={idx} className="p-4">
              <Skeleton className="mb-4 h-36 w-full" />
              <Skeleton className="mb-2 h-4 w-2/3" />
              <Skeleton className="h-4 w-1/3" />
            </Card>
          ))}
        </div>
      ) : products.length === 0 ? (
        <Card className="flex flex-col items-center justify-center border-dashed px-4 py-12 text-center sm:py-16">
          <Heart className="mb-3 h-8 w-8 text-[#EF4444]" />
          <p className="text-base font-semibold text-[#0F172A]">
            Nothing saved yet
          </p>
          <p className="mt-1 text-sm text-[#64748B]">
            Tap the heart on any product to save it here.
          </p>
          <Link href="/products" className="mt-4 w-full min-[360px]:w-auto">
            <Button className="w-full min-[360px]:w-auto">Browse products</Button>
          </Link>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, index) => (
              <StaggerItem key={product._id} index={index}>
                <ProductCard product={product} />
              </StaggerItem>
            ))}
          </div>

          <div
            ref={loadMoreRef}
            className="flex flex-col items-center justify-center gap-2 border-t border-[#E2E8F0] pt-4"
          >
            {isFetching && page > 1 && (
              <div className="flex items-center gap-2 text-xs font-medium text-[#64748B]">
                <Loader2 className="h-4 w-4 animate-spin text-[#4F46E5]" />
                Loading more items...
              </div>
            )}
            <p className="text-xs font-medium text-[#64748B]">
              Showing {products.length} of {total}{' '}
              {total === 1 ? 'item' : 'items'}
            </p>
          </div>
        </>
      )}
    </PageTransition>
  );
}
