'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { register as registerUser } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import s from './page.module.scss';

interface FormData {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'buyer' | 'seller';
}

export default function RegisterPage() {
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((st) => st.setAuth);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({ defaultValues: { role: 'buyer' } });

  const onSubmit = async (data: FormData) => {
    setServerError('');
    setLoading(true);
    try {
      const res = await registerUser(data);
      setAuth(res.data.user, res.data.token);
      router.push('/');
    } catch (err: any) {
      setServerError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const selectedRole = watch('role');

  return (
    <div className={s.page}>
      <div className={s.card}>
        <div className={s.header}>
          <Link href="/" className={s.logo}>Daisy Hairs</Link>
          <h1 className={s.title}>Create an account</h1>
          <p className={s.subtitle}>Join thousands of hair lovers</p>
        </div>

        {serverError && <div className={s.error}>{serverError}</div>}

        <form className={s.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className={s.field}>
            <label className={s.label}>I want to</label>
            <div className={s.roleGrid}>
              <label className={s.roleOption}>
                <input type="radio" value="buyer" {...register('role')} />
                <span className={s.roleIcon}>🛍️</span>
                <span className={s.roleLabel}>Buy / Rent</span>
                <span className={s.roleDesc}>Shop & rent wigs</span>
              </label>
              <label className={s.roleOption}>
                <input type="radio" value="seller" {...register('role')} />
                <span className={s.roleIcon}>🏪</span>
                <span className={s.roleLabel}>Sell / List</span>
                <span className={s.roleDesc}>Sell & rent out</span>
              </label>
            </div>
          </div>

          <div className={s.field}>
            <label className={s.label}>Full name</label>
            <input
              type="text"
              className={`${s.input} ${errors.name ? s.inputError : ''}`}
              placeholder="Amara Johnson"
              {...register('name', { required: 'Full name is required', minLength: { value: 2, message: 'Name too short' } })}
            />
            {errors.name && <span className={s.fieldError}>{errors.name.message}</span>}
          </div>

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
            <label className={s.label}>Phone number</label>
            <input
              type="tel"
              className={`${s.input} ${errors.phone ? s.inputError : ''}`}
              placeholder="08012345678"
              {...register('phone', { required: 'Phone number is required' })}
            />
            {errors.phone && <span className={s.fieldError}>{errors.phone.message}</span>}
          </div>

          <div className={s.field}>
            <label className={s.label}>Password</label>
            <input
              type="password"
              className={`${s.input} ${errors.password ? s.inputError : ''}`}
              placeholder="At least 6 characters"
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 6, message: 'Password must be at least 6 characters' },
              })}
            />
            {errors.password && <span className={s.fieldError}>{errors.password.message}</span>}
          </div>

          <button className={s.submitBtn} type="submit" disabled={loading}>
            {loading
              ? 'Creating account…'
              : selectedRole === 'seller'
              ? 'Create Seller Account'
              : 'Create Account'}
          </button>
        </form>

        <div className={s.loginLink}>
          Already have an account? <Link href="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
