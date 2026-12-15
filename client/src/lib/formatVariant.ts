import type { Variant } from '@/types';

/**
 * Returns normalized attribute key-value pairs for both dynamic-attribute and legacy RAM variants.
 */
export function getVariantAttributes(variant: Variant): Record<string, string> {
  if (variant.attributes && Object.keys(variant.attributes).length > 0) {
    return variant.attributes;
  }
  if (variant.ram !== undefined && variant.ram !== null) {
    return { 'RAM (GB)': `${variant.ram} GB` };
  }
  return {};
}

/**
 * Formats a variant into a compact chip label (e.g. "260 L · 3 Star" or "16 GB").
 */
export function formatVariantLabel(variant: Variant): string {
  const attrs = getVariantAttributes(variant);
  const values = Object.values(attrs).filter(Boolean);
  if (values.length > 0) {
    return values.join(' · ');
  }
  return 'Default';
}

/**
 * Produces a stable unique key for a variant's attribute combination.
 */
export function getVariantKey(variant: Variant): string {
  const attrs = getVariantAttributes(variant);
  return Object.entries(attrs)
    .map(([k, v]) => `${k.trim().toLowerCase()}:${v.trim().toLowerCase()}`)
    .sort()
    .join('|');
}
