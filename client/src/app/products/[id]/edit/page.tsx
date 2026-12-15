'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useGetProductQuery } from '@/store/api';
import { ProductForm } from '@/components/ProductForm';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PageTransition } from '@/components/ui/motion';

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError } = useGetProductQuery(id);
  const product = data?.data;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-44" />
        <Card className="p-6">
          <Skeleton className="h-80 w-full" />
        </Card>
      </div>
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

  return (
    <PageTransition className="space-y-4">
      <h1 className="text-2xl font-bold text-[#0F172A]">Edit product</h1>
      <ProductForm product={product} />
    </PageTransition>
  );
}
