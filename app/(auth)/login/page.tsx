'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { login } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import s from './page.module.scss';

interface FormData {
  email: string;
  password: string;
}

export default function LoginPage() {
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((st) => st.setAuth);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    setServerError('');
    setLoading(true);
    try {
      const res = await login(data);
      setAuth(res.data.user, res.data.token);
      router.push('/');
    } catch (err: any) {
      setServerError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={s.page}>
      <div className={s.card}>
        <div className={s.header}>
          <Link href="/" className={s.logo}>Daisy Hairs</Link>
          <h1 className={s.title}>Welcome back</h1>
          <p className={s.subtitle}>Sign in to your account</p>
        </div>

        {serverError && <div className={s.error}>{serverError}</div>}

        <form className={s.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className={s.field}>
            <label className={s.label}>Email address</label>
            <input
              type="email"
              className={`${s.input} ${errors.email ? s.inputError : ''}`}
              placeholder="you@example.com"
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
              })}
            />
            {errors.email && <span className={s.fieldError}>{errors.email.message}</span>}
          </div>

          <div className={s.field}>
            <label className={s.label}>Password</label>
            <input
              type="password"
              className={`${s.input} ${errors.password ? s.inputError : ''}`}
              placeholder="••••••••"
              {...register('password', { required: 'Password is required' })}
            />
            {errors.password && <span className={s.fieldError}>{errors.password.message}</span>}
          </div>

          <button className={s.submitBtn} type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div className={s.registerLink} style={{ marginTop: '1.5rem' }}>
          Don&apos;t have an account?{' '}
          <Link href="/register">Create one</Link>
        </div>
      </div>
    </div>
  );
}
