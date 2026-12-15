import * as React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'add' | 'danger' | 'ghost';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#4F46E5] text-white shadow-sm shadow-indigo-500/20 hover:bg-indigo-600 hover:shadow-md hover:shadow-indigo-500/25 border border-transparent',
  secondary:
    'bg-white text-[#0F172A] border border-[#E2E8F0] shadow-xs hover:bg-slate-50 hover:border-slate-300',
  add: 'bg-[#10B981] text-white shadow-sm shadow-emerald-500/20 hover:bg-emerald-600 hover:shadow-md hover:shadow-emerald-500/25 border border-transparent',
  danger:
    'bg-white text-[#EF4444] border border-red-200 hover:bg-red-50 hover:border-red-300',
  ghost:
    'bg-transparent text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-150 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 ${VARIANT_CLASSES[variant]} ${className}`}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';
