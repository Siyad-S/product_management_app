'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronDown, Loader2, Plus, Search, SlidersHorizontal } from 'lucide-react';
import {
  useGetCategoriesQuery,
  useGetProductsQuery,
  useGetSubCategoriesQuery,
} from '@/store/api';
import { ProductCard } from '@/components/ProductCard';
import {
  CATEGORIES_PAGE_LIMIT,
  PRODUCTS_PAGE_LIMIT,
  SUBCATEGORIES_PAGE_LIMIT,
} from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PageTransition, StaggerItem } from '@/components/ui/motion';

function ProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlSearch = searchParams.get('search') || '';
  const urlSubCategory = searchParams.get('subCategory') || '';
  const selectedSubCategories = useMemo(
    () => (urlSubCategory ? urlSubCategory.split(',').filter(Boolean) : []),
    [urlSubCategory]
  );

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    setPage(1);
  }, [urlSearch, urlSubCategory]);

  const updateUrlParams = (updates: {
    search?: string;
    subCategory?: string;
  }) => {
    const params = new URLSearchParams(searchParams.toString());

    const nextSearch =
      updates.search !== undefined ? updates.search : urlSearch;
    const nextSubCategory =
      updates.subCategory !== undefined ? updates.subCategory : urlSubCategory;

    if (nextSearch.trim()) params.set('search', nextSearch.trim());
    else params.delete('search');

    if (nextSubCategory) params.set('subCategory', nextSubCategory);
    else params.delete('subCategory');

    params.delete('page');

    setPage(1);
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : '/products');
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput.trim() !== urlSearch) {
        updateUrlParams({ search: searchInput });
      }
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const { data: categoriesData } = useGetCategoriesQuery({
    page: 1,
    limit: CATEGORIES_PAGE_LIMIT,
  });
  const { data: subCategoriesData } = useGetSubCategoriesQuery({
    page: 1,
    limit: SUBCATEGORIES_PAGE_LIMIT,
  });
  const {
    data: productsData,
    isLoading,
    isFetching,
  } = useGetProductsQuery({
    search: urlSearch || undefined,
    subCategory: urlSubCategory || undefined,
    page,
    limit: PRODUCTS_PAGE_LIMIT,
  });

  const categories = categoriesData?.data || [];
  const subCategories = subCategoriesData?.data || [];
  const products = productsData?.data || [];
  const total = productsData?.total || 0;
  const totalPages = productsData?.totalPages || 1;  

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

  const handleClearFilters = () => {
    setSearchInput('');
    setPage(1);
    router.push('/products');
  };

  const toggleSubCategory = (subId: string) => {
    const exists = selectedSubCategories.includes(subId);
    const nextSelected = exists
      ? selectedSubCategories.filter((id) => id !== subId)
      : [...selectedSubCategories, subId];
    updateUrlParams({ subCategory: nextSelected.join(',') });
  };

  const renderFilterList = () => (
    <div className="space-y-4">
      <label className="flex cursor-pointer items-center gap-2 text-sm text-[#0F172A]">
        <input
          type="checkbox"
          checked={selectedSubCategories.length === 0}
          onChange={() => updateUrlParams({ subCategory: '' })}
          className="h-4 w-4 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5]"
        />
        <span className={selectedSubCategories.length === 0 ? 'font-semibold' : ''}>
          All
        </span>
      </label>

      {categories.map((cat) => {
        const catSubs = subCategories.filter((s) => s.category === cat._id);
        if (catSubs.length === 0) return null;

        return (
          <div key={cat._id} className="space-y-1.5">
            <p className="text-xs font-semibold text-[#0F172A]">{cat.name}</p>
            <div className="space-y-1.5 pl-1">
              {catSubs.map((sub) => {
                const checked = selectedSubCategories.includes(sub._id);
                return (
                  <label
                    key={sub._id}
                    className="flex cursor-pointer items-center justify-between text-sm text-[#64748B] hover:text-[#0F172A]"
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSubCategory(sub._id)}
                        className="h-4 w-4 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5]"
                      />
                      <span
                        className={checked ? 'font-semibold text-[#4F46E5]' : ''}
                      >
                        {sub.name}
                      </span>
                    </span>
                    <span className="text-xs text-slate-400">
                      ({sub.productCount ?? 0})
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <PageTransition className="space-y-6">
      <div className="flex items-center gap-1.5 sm:gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B] sm:left-3" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by product name..."
            className="w-full min-w-0 rounded-lg border border-[#E2E8F0] bg-white py-2 pl-8 pr-2.5 text-xs text-[#0F172A] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20 sm:py-2.5 sm:pl-9 sm:pr-4 sm:text-sm"
          />
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Button
            onClick={() => updateUrlParams({ search: searchInput })}
            className="whitespace-nowrap px-2.5 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm"
          >
            Search
          </Button>
          <Link href="/products/new" className="shrink-0">
            <Button
              variant="add"
              className="gap-1 whitespace-nowrap px-2.5 py-2 text-xs sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>
                Add<span className="hidden sm:inline"> product</span>
              </span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Mobile multi-select filter */}
      <div className="md:hidden">
        <button
          type="button"
          onClick={() => setMobileFilterOpen((prev) => !prev)}
          className="flex w-full items-center justify-between rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm font-medium text-[#0F172A]"
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#64748B]" />
            <span>
              {selectedSubCategories.length > 0
                ? `Filter by sub-category (${selectedSubCategories.length})`
                : 'Filter by sub-category'}
            </span>
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#64748B] transition-transform ${
              mobileFilterOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {mobileFilterOpen && (
          <Card className="mt-2 p-4">
            {renderFilterList()}
            <Button
              variant="secondary"
              onClick={handleClearFilters}
              className="mt-4 w-full py-1.5 text-xs"
            >
              Clear filter
            </Button>
          </Card>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <Card className="hidden h-fit p-4 md:sticky md:top-20 md:block md:max-h-[calc(100vh-6rem)] md:overflow-y-auto">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#64748B]">
            Filter by sub-category
          </p>

          {renderFilterList()}

          <Button
            variant="secondary"
            onClick={handleClearFilters}
            className="mt-5 w-full py-1.5 text-xs"
          >
            Clear filter
          </Button>
        </Card>

        <section className="space-y-6">
          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <Card key={idx} className="p-4">
                  <Skeleton className="mb-4 h-36 w-full" />
                  <Skeleton className="mb-2 h-4 w-2/3" />
                  <Skeleton className="h-4 w-1/3" />
                </Card>
              ))}
            </div>
          ) : products.length === 0 ? (
            <Card className="flex flex-col items-center justify-center border-dashed py-16 text-center">
              <p className="text-base font-semibold text-[#0F172A]">
                No products found
              </p>
              <p className="mt-1 text-sm text-[#64748B]">
                Try adjusting your search or sub-category filter.
              </p>
              <Button onClick={handleClearFilters} className="mt-4">
                Clear filters
              </Button>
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
                    Loading more products...
                  </div>
                )}
                <p className="text-xs font-medium text-[#64748B]">
                  Showing {products.length} of {total}{' '}
                  {total === 1 ? 'product' : 'products'}
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </PageTransition>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-[#64748B]">
          Loading products...
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
