'use client';

import { Suspense } from 'react';
import { Provider } from 'react-redux';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'sonner';
import { store } from '@/store/store';
import { AuthGuard } from '@/components/AuthGuard';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <MotionConfig reducedMotion="user">
        <Suspense fallback={null}>
          <AuthGuard>{children}</AuthGuard>
        </Suspense>
      </MotionConfig>
      <Toaster position="top-right" richColors />
    </Provider>
  );
}
