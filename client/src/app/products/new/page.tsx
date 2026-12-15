'use client';

import { ProductForm } from '@/components/ProductForm';
import { PageTransition } from '@/components/ui/motion';

export default function NewProductPage() {
  return (
    <PageTransition className="space-y-4">
      <h1 className="text-2xl font-bold text-[#0F172A]">Add product</h1>
      <ProductForm />
    </PageTransition>
  );
}
