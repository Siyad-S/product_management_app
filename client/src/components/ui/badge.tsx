import * as React from 'react';

type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  default: 'border-[#E2E8F0] bg-slate-50 text-[#0F172A]',
  primary: 'border-indigo-200 bg-[#EEF2FF] text-[#4F46E5]',
  success: 'border-emerald-200 bg-emerald-50 text-[#10B981]',
  warning: 'border-amber-200 bg-amber-50 text-amber-700',
  danger: 'border-red-200 bg-red-50 text-[#EF4444]',
};

export function Badge({
  className = '',
  variant = 'default',
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${BADGE_CLASSES[variant]} ${className}`}
      {...props}
    />
  );
}
