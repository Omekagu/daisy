'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { adminCreateProduct } from '@/lib/api';
import ProductForm from '@/components/ProductForm';

export default function AdminNewProductPage() {
  const { user } = useAuthStore();
  const router   = useRouter();

  useEffect(() => {
    if (user && user.role !== 'admin') router.replace('/');
  }, [user, router]);

  if (!user) return null;

  return (
    <ProductForm
      mode="admin"
      backHref="/admin"
      onSubmit={(fd) => adminCreateProduct(fd).then(() => {})}
    />
  );
}
