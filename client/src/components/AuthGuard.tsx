'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useLazyGetMeQuery } from '@/store/api';
import { logout, markHydrated, setUser } from '@/store/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { Navbar } from '@/components/Navbar';

const PUBLIC_ROUTES = ['/login', '/signup'];

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, hydrated } = useAppSelector((state) => state.auth);
  const [triggerGetMe] = useLazyGetMeQuery();

  const isPublicRoute = PUBLIC_ROUTES.includes(pathname);

  useEffect(() => {
    if (user) {
      dispatch(markHydrated());
      return;
    }

    triggerGetMe()
      .unwrap()
      .then((res) => {
        dispatch(setUser(res.user));
      })
      .catch(() => {
        dispatch(logout());
      });
    // Run once on mount to restore session from HttpOnly cookie
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    if (!user && !isPublicRoute) {
      router.replace('/login');
    } else if (user && isPublicRoute) {
      router.replace('/products');
    }
  }, [hydrated, user, isPublicRoute, router]);

  if (!hydrated && !isPublicRoute) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <Loader2 className="h-6 w-6 animate-spin text-[#4F46E5]" />
      </div>
    );
  }

  if (!user && !isPublicRoute) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <Loader2 className="h-6 w-6 animate-spin text-[#4F46E5]" />
      </div>
    );
  }

  if (user && isPublicRoute) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <Loader2 className="h-6 w-6 animate-spin text-[#4F46E5]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {!isPublicRoute && user && <Navbar />}
      <main className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}
