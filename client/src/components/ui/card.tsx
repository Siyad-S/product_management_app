import * as React from 'react';

export function Card({
  className = '',
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-xl border border-[#E2E8F0]/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] ${className}`}
      {...props}
    />
  );
}
