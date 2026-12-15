'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Loader2, Package } from 'lucide-react';
import { toast } from 'sonner';
import { useSignupMutation } from '@/store/api';
import { useAppDispatch } from '@/store/hooks';
import { setCredentials } from '@/store/authSlice';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface SignupErrors {
  name?: string;
  email?: string;
  password?: string;
}

interface ApiErrorPayload {
  data?: {
    message?: string;
    errors?: Array<{ field?: string; message?: string }>;
  };
}

export default function SignupPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [signup, { isLoading }] = useSignupMutation();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<SignupErrors>({});
  const [serverError, setServerError] = useState('');

  const validate = (): boolean => {
    const nextErrors: SignupErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      nextErrors.name = 'Name is required';
    } else if (trimmedName.length < 2) {
      nextErrors.name = 'Name must be at least 2 characters';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Email is required';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address';
    }

    if (!password) {
      nextErrors.password = 'Password is required';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
    }

    setFieldErrors(nextErrors);
    return !nextErrors.name && !nextErrors.email && !nextErrors.password;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    if (!validate()) return;

    try {
      const res = await signup({
        name: name.trim(),
        email: email.trim(),
        password,
      }).unwrap();
      dispatch(setCredentials({ user: res.user }));
      toast.success('Account created!');
      router.replace('/products');
    } catch (err: unknown) {
      const payload = (err as ApiErrorPayload)?.data;
      if (Array.isArray(payload?.errors) && payload.errors.length > 0) {
        const nextErrors: SignupErrors = {};
        for (const item of payload.errors) {
          if (item.field === 'name' && item.message) {
            nextErrors.name = item.message;
          } else if (item.field === 'email' && item.message) {
            nextErrors.email = item.message;
          } else if (item.field === 'password' && item.message) {
            nextErrors.password = item.message;
          }
        }
        setFieldErrors(nextErrors);
      }
      setServerError(payload?.message || 'Signup failed');
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md"
      >
        <Card className="w-full p-5 shadow-md shadow-slate-900/5 sm:p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#4F46E5] text-white shadow-md shadow-indigo-500/25">
              <Package className="h-5 w-5" />
            </span>
          <h1 className="text-xl font-bold text-[#0F172A]">ProductHub</h1>
          <p className="mt-1 text-sm text-[#64748B]">Create your account</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label="Name *"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name) {
                setFieldErrors((p) => ({ ...p, name: undefined }));
              }
              if (serverError) setServerError('');
            }}
            placeholder="Full name"
            error={fieldErrors.name}
          />

          <Input
            label="Email *"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((p) => ({ ...p, email: undefined }));
              }
              if (serverError) setServerError('');
            }}
            placeholder="you@example.com"
            error={fieldErrors.email}
          />

          <div>
            <Input
              label="Password *"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((p) => ({ ...p, password: undefined }));
                }
                if (serverError) setServerError('');
              }}
              placeholder="********"
              error={fieldErrors.password}
            />
            {!fieldErrors.password && (
              <p className="mt-1 text-xs text-[#64748B]">Min 6 characters</p>
            )}
          </div>

          {serverError && (
            <p className="text-xs font-medium text-[#EF4444]">{serverError}</p>
          )}

          <Button type="submit" disabled={isLoading} className="w-full py-2.5">
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign up
          </Button>
        </form>

          <p className="mt-5 text-center text-sm text-[#64748B]">
            Already have an account?{' '}
            <Link
              href="/login"
              className="font-medium text-[#4F46E5] hover:underline"
            >
              Log in
            </Link>
          </p>
        </Card>
      </motion.div>
    </div>
  );
}
