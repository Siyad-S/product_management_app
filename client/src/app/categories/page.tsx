'use client';

import { useState } from 'react';
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  useAddCategoryMutation,
  useAddSubCategoryMutation,
  useDeleteCategoryMutation,
  useDeleteSubCategoryMutation,
  useGetCategoriesQuery,
  useGetSubCategoriesQuery,
  useUpdateCategoryMutation,
  useUpdateSubCategoryMutation,
} from '@/store/api';
import {
  CATEGORIES_PAGE_LIMIT,
  SUBCATEGORIES_PAGE_LIMIT,
} from '@/lib/constants';
import type { Category, SubCategory } from '@/types';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { PageTransition } from '@/components/ui/motion';

type CategoryModalState =
  | { open: false }
  | { open: true; mode: 'add' }
  | { open: true; mode: 'edit'; category: Category };

type SubCategoryModalState =
  | { open: false }
  | { open: true; mode: 'add' }
  | { open: true; mode: 'edit'; subCategory: SubCategory };

export default function CategoriesPage() {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null
  );

  // Category modal state
  const [categoryModal, setCategoryModal] = useState<CategoryModalState>({
    open: false,
  });
  const [categoryName, setCategoryName] = useState('');
  const [categoryError, setCategoryError] = useState('');

  // Sub-category modal state
  const [subCategoryModal, setSubCategoryModal] =
    useState<SubCategoryModalState>({ open: false });
  const [subCategoryName, setSubCategoryName] = useState('');
  const [subCategoryParentId, setSubCategoryParentId] = useState('');
  const [subCategoryNameError, setSubCategoryNameError] = useState('');
  const [subCategoryParentError, setSubCategoryParentError] = useState('');

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<
    | { type: 'category'; item: Category }
    | { type: 'subCategory'; item: SubCategory }
    | null
  >(null);

  const { data: categoriesData, isLoading: loadingCategories } =
    useGetCategoriesQuery({ page: 1, limit: CATEGORIES_PAGE_LIMIT });

  const categories = categoriesData?.data || [];
  const activeCategory =
    categories.find((c) => c._id === selectedCategoryId) ||
    categories[0] ||
    null;

  const { data: subCategoriesData, isLoading: loadingSubs } =
    useGetSubCategoriesQuery(
      {
        category: activeCategory?._id,
        page: 1,
        limit: SUBCATEGORIES_PAGE_LIMIT,
      },
      { skip: !activeCategory }
    );

  const [addCategory, { isLoading: addingCategory }] =
    useAddCategoryMutation();
  const [updateCategory, { isLoading: updatingCategory }] =
    useUpdateCategoryMutation();
  const [deleteCategory, { isLoading: deletingCategory }] =
    useDeleteCategoryMutation();
  const [addSubCategory, { isLoading: addingSub }] =
    useAddSubCategoryMutation();
  const [updateSubCategory, { isLoading: updatingSub }] =
    useUpdateSubCategoryMutation();
  const [deleteSubCategory, { isLoading: deletingSub }] =
    useDeleteSubCategoryMutation();

  const openAddCategoryModal = () => {
    setCategoryName('');
    setCategoryError('');
    setCategoryModal({ open: true, mode: 'add' });
  };

  const openEditCategoryModal = (category: Category) => {
    setCategoryName(category.name);
    setCategoryError('');
    setCategoryModal({ open: true, mode: 'edit', category });
  };

  const openAddSubCategoryModal = () => {
    if (!activeCategory) return;
    setSubCategoryName('');
    setSubCategoryParentId(activeCategory._id);
    setSubCategoryNameError('');
    setSubCategoryParentError('');
    setSubCategoryModal({ open: true, mode: 'add' });
  };

  const openEditSubCategoryModal = (subCategory: SubCategory) => {
    setSubCategoryName(subCategory.name);
    setSubCategoryParentId(subCategory.category);
    setSubCategoryNameError('');
    setSubCategoryParentError('');
    setSubCategoryModal({ open: true, mode: 'edit', subCategory });
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = categoryName.trim();
    if (!trimmed) {
      setCategoryError('Name is required');
      return;
    }
    if (trimmed.length < 2) {
      setCategoryError('Name must be at least 2 characters');
      return;
    }
    setCategoryError('');

    try {
      if (categoryModal.open && categoryModal.mode === 'edit') {
        await updateCategory({
          id: categoryModal.category._id,
          name: trimmed,
        }).unwrap();
        toast.success('Category updated');
      } else {
        const res = await addCategory({ name: trimmed }).unwrap();
        setSelectedCategoryId(res.data._id);
        toast.success('Category added');
      }
      setCategoryModal({ open: false });
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        'Failed to save category';
      setCategoryError(msg);
    }
  };

  const handleSaveSubCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = subCategoryName.trim();
    let hasError = false;

    if (!subCategoryParentId) {
      setSubCategoryParentError('Category is required');
      hasError = true;
    } else {
      setSubCategoryParentError('');
    }

    if (!trimmed) {
      setSubCategoryNameError('Name is required');
      hasError = true;
    } else if (trimmed.length < 2) {
      setSubCategoryNameError('Name must be at least 2 characters');
      hasError = true;
    } else {
      setSubCategoryNameError('');
    }

    if (hasError) return;

    try {
      if (subCategoryModal.open && subCategoryModal.mode === 'edit') {
        await updateSubCategory({
          id: subCategoryModal.subCategory._id,
          name: trimmed,
          category: subCategoryParentId,
        }).unwrap();
        toast.success('Sub-category updated');
      } else {
        await addSubCategory({
          name: trimmed,
          category: subCategoryParentId,
        }).unwrap();
        toast.success('Sub-category added');
      }
      setSubCategoryModal({ open: false });
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        'Failed to save sub-category';
      setSubCategoryNameError(msg);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      if (deleteTarget.type === 'category') {
        await deleteCategory(deleteTarget.item._id).unwrap();
        if (selectedCategoryId === deleteTarget.item._id) {
          setSelectedCategoryId(null);
        }
        toast.success('Category deleted');
      } else {
        await deleteSubCategory(deleteTarget.item._id).unwrap();
        toast.success('Sub-category deleted');
      }
      setDeleteTarget(null);
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        'Failed to delete';
      toast.error(msg);
    }
  };

  const subCategories = subCategoriesData?.data || [];
  const savingCategory = addingCategory || updatingCategory;
  const savingSubCategory = addingSub || updatingSub;

  return (
    <PageTransition className="grid gap-6 md:grid-cols-2">
      <Card className="p-4 sm:p-5">
        <div className="mb-4 flex flex-col items-stretch gap-2.5 min-[360px]:flex-row min-[360px]:items-center min-[360px]:justify-between">
          <h1 className="text-base font-semibold text-[#0F172A]">
            Categories
          </h1>
          <Button
            onClick={openAddCategoryModal}
            className="w-full shrink-0 px-3 py-1.5 text-xs min-[360px]:w-auto"
          >
            <Plus className="h-3.5 w-3.5" />
            Add category
          </Button>
        </div>

        {loadingCategories ? (
          <p className="text-sm text-[#64748B]">Loading categories...</p>
        ) : categories.length === 0 ? (
          <p className="text-sm text-[#64748B]">
            No categories yet. Click &ldquo;Add category&rdquo; to create one.
          </p>
        ) : (
          <div className="space-y-2">
            {categories.map((cat) => {
              const isSelected = activeCategory?._id === cat._id;
              return (
                <div
                  key={cat._id}
                  className={`flex items-center justify-between gap-1.5 rounded-lg border px-2.5 py-2.5 text-sm transition sm:gap-2 sm:px-3.5 ${
                    isSelected
                      ? 'border-indigo-300 bg-[#EEF2FF] font-semibold text-[#4F46E5]'
                      : 'border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-slate-50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedCategoryId(cat._id)}
                    className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
                  >
                    <span className="truncate">{cat.name}</span>
                    <span className="shrink-0 text-xs font-normal text-[#64748B]">
                      {cat.subCategoryCount ?? 0} sub
                    </span>
                  </button>
                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => openEditCategoryModal(cat)}
                      aria-label={`Edit ${cat.name}`}
                      className="rounded-md p-1.5 text-[#64748B] transition hover:bg-white hover:text-[#4F46E5]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({ type: 'category', item: cat })
                      }
                      aria-label={`Delete ${cat.name}`}
                      className="rounded-md p-1.5 text-[#64748B] transition hover:bg-red-50 hover:text-[#EF4444]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card className="p-4 sm:p-5">
        <div className="mb-4 flex flex-col items-stretch gap-2.5 min-[360px]:flex-row min-[360px]:items-center min-[360px]:justify-between">
          <h2 className="min-w-0 truncate text-base font-semibold text-[#0F172A]">
            {activeCategory
              ? `Sub-categories of "${activeCategory.name}"`
              : 'Sub-categories'}
          </h2>
          <Button
            onClick={openAddSubCategoryModal}
            disabled={!activeCategory}
            className="w-full shrink-0 px-3 py-1.5 text-xs min-[360px]:w-auto"
          >
            <Plus className="h-3.5 w-3.5" />
            Add sub-category
          </Button>
        </div>

        {!activeCategory ? (
          <p className="text-sm text-[#64748B]">Add a category first</p>
        ) : loadingSubs ? (
          <p className="text-sm text-[#64748B]">Loading sub-categories...</p>
        ) : subCategories.length === 0 ? (
          <p className="text-sm text-[#64748B]">
            No sub-categories in this category yet.
          </p>
        ) : (
          <div className="space-y-2">
            {subCategories.map((sub) => (
              <div
                key={sub._id}
                className="flex items-center justify-between gap-1.5 rounded-lg border border-[#E2E8F0] px-2.5 py-2.5 text-sm text-[#0F172A] sm:gap-2 sm:px-3.5"
              >
                <span className="min-w-0 truncate font-medium">{sub.name}</span>
                <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
                  <span className="text-xs text-[#64748B]">
                    {sub.productCount ?? 0} products
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => openEditSubCategoryModal(sub)}
                      aria-label={`Edit ${sub.name}`}
                      className="rounded-md p-1.5 text-[#64748B] transition hover:bg-slate-100 hover:text-[#4F46E5]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({ type: 'subCategory', item: sub })
                      }
                      aria-label={`Delete ${sub.name}`}
                      className="rounded-md p-1.5 text-[#64748B] transition hover:bg-red-50 hover:text-[#EF4444]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal
        open={categoryModal.open}
        onClose={() => setCategoryModal({ open: false })}
        title={
          categoryModal.open && categoryModal.mode === 'edit'
            ? 'Edit category'
            : 'Add category'
        }
      >
        <form onSubmit={handleSaveCategory} noValidate className="space-y-4">
          <Input
            label="Category name *"
            type="text"
            autoFocus
            value={categoryName}
            onChange={(e) => {
              setCategoryName(e.target.value);
              if (categoryError) setCategoryError('');
            }}
            placeholder="e.g. Electronics"
            error={categoryError}
          />

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCategoryModal({ open: false })}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={savingCategory}
              className="w-full sm:w-auto"
            >
              {savingCategory && <Loader2 className="h-4 w-4 animate-spin" />}
              {categoryModal.open && categoryModal.mode === 'edit'
                ? 'Save changes'
                : 'Add category'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={subCategoryModal.open}
        onClose={() => setSubCategoryModal({ open: false })}
        title={
          subCategoryModal.open && subCategoryModal.mode === 'edit'
            ? 'Edit sub-category'
            : 'Add sub-category'
        }
      >
        <form onSubmit={handleSaveSubCategory} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="subCategoryParent"
              className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B]"
            >
              Category *
            </label>
            <select
              id="subCategoryParent"
              value={subCategoryParentId}
              onChange={(e) => {
                setSubCategoryParentId(e.target.value);
                if (subCategoryParentError) setSubCategoryParentError('');
              }}
              className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 ${
                subCategoryParentError
                  ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/20'
                  : 'border-[#E2E8F0] focus:border-[#4F46E5] focus:ring-[#4F46E5]/20'
              }`}
            >
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {subCategoryParentError && (
              <p className="mt-1 text-xs font-medium text-[#EF4444]">
                {subCategoryParentError}
              </p>
            )}
          </div>

          <Input
            label="Sub-category name *"
            type="text"
            autoFocus
            value={subCategoryName}
            onChange={(e) => {
              setSubCategoryName(e.target.value);
              if (subCategoryNameError) setSubCategoryNameError('');
            }}
            placeholder="e.g. Laptops"
            error={subCategoryNameError}
          />

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setSubCategoryModal({ open: false })}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={savingSubCategory}
              className="w-full sm:w-auto"
            >
              {savingSubCategory && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              {subCategoryModal.open && subCategoryModal.mode === 'edit'
                ? 'Save changes'
                : 'Add sub-category'}
            </Button>
          </div>
        </form>
      </Modal>
      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title={
          deleteTarget?.type === 'category'
            ? 'Delete category'
            : 'Delete sub-category'
        }
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.item.name}"? This action cannot be undone.`
            : ''
        }
        isLoading={deletingCategory || deletingSub}
      />
    </PageTransition>
  );
}
