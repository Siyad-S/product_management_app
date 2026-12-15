'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, LogOut, Menu, Package, User as UserIcon, X } from 'lucide-react';
import { api, useGetWishlistQuery, useLogoutUserMutation } from '@/store/api';
import { logout } from '@/store/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { ConfirmModal } from '@/components/ui/confirm-modal';

const NAV_LINKS = [
  { href: '/products', label: 'Products' },
  { href: '/categories', label: 'Categories' },
  { href: '/wishlist', label: 'Wishlist' },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);

  const { data: wishlistData } = useGetWishlistQuery({ page: 1, limit: 1 });
  const [logoutUser, { isLoading: isLoggingOut }] = useLogoutUserMutation();
  const wishlistCount = wishlistData?.total ?? 0;

  const userInitial = user?.name?.trim()?.charAt(0).toUpperCase() || 'U';

  useEffect(() => {
    if (!profileMenuOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setProfileMenuOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [profileMenuOpen]);

  const handleOpenLogoutConfirm = () => {
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
    setLogoutConfirmOpen(true);
  };

  const handleConfirmLogout = async () => {
    try {
      await logoutUser().unwrap();
    } catch {
      // Clear client state even if request fails
    }
    setLogoutConfirmOpen(false);
    dispatch(logout());
    dispatch(api.util.resetApiState());
    router.replace('/login');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0]/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between gap-2 px-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-8">
          <Link
            href="/products"
            onClick={() => setMobileMenuOpen(false)}
            className="group flex items-center gap-2.5"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#4F46E5] text-white shadow-sm shadow-indigo-500/25 transition-transform duration-150 group-hover:scale-105">
              <Package className="h-4 w-4" />
            </span>
            <span className="truncate text-base font-bold tracking-tight text-[#0F172A]">
              ProductHub
            </span>
          </Link>

          <nav className="hidden h-16 items-center gap-6 md:flex">
            {NAV_LINKS.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== '/' && pathname.startsWith(`${link.href}/`));

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative flex h-full items-center text-sm transition-colors ${
                    isActive
                      ? 'font-semibold text-[#4F46E5]'
                      : 'font-medium text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-indicator"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#4F46E5]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative flex items-center justify-center rounded-lg p-1.5 text-[#EF4444] transition hover:bg-red-50/70"
          >
            <Heart className="h-5 w-5 fill-[#EF4444]" />
            <AnimatePresence>
              {wishlistCount > 0 && (
                <motion.span
                  key={wishlistCount}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                  className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-bold text-white shadow-xs"
                >
                  {wishlistCount}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>

          <div ref={profileMenuRef} className="relative">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                setProfileMenuOpen((prev) => !prev);
                setMobileMenuOpen(false);
              }}
              aria-label="Account menu"
              aria-expanded={profileMenuOpen}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#4F46E5]/30 bg-[#EEF2FF] text-xs font-bold text-[#4F46E5] transition hover:border-[#4F46E5] hover:shadow-xs focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25"
            >
              {userInitial}
            </motion.button>

            <AnimatePresence>
              {profileMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -4 }}
                  transition={{ duration: 0.14, ease: 'easeOut' }}
                  className="absolute right-0 mt-2 w-60 origin-top-right rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-xl shadow-slate-900/10"
                >
                  <div className="flex items-center gap-2.5 rounded-lg px-2.5 py-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-[#4F46E5]">
                      <UserIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#0F172A]">
                        {user?.name || 'User'}
                      </p>
                      <p className="truncate text-xs text-[#64748B]">
                        {user?.email || ''}
                      </p>
                    </div>
                  </div>

                  <div className="my-1 border-t border-[#E2E8F0]" />

                  <button
                    type="button"
                    onClick={handleOpenLogoutConfirm}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-[#EF4444] transition hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen((prev) => !prev);
              setProfileMenuOpen(false);
            }}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0F172A] transition hover:bg-slate-50 md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeInOut' }}
            className="overflow-hidden border-t border-[#E2E8F0] bg-white md:hidden"
          >
            <nav className="flex flex-col gap-1 px-4 py-3">
              {NAV_LINKS.map((link) => {
                const isActive =
                  pathname === link.href ||
                  (link.href !== '/' && pathname.startsWith(`${link.href}/`));

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-lg px-3 py-2 text-sm transition ${
                      isActive
                        ? 'bg-[#EEF2FF] font-semibold text-[#4F46E5]'
                        : 'font-medium text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmModal
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Log out"
        description="Are you sure you want to log out of your account?"
        confirmLabel="Log out"
        isLoading={isLoggingOut}
      />
    </header>
  );
}
