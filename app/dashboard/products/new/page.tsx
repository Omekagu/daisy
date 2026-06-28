'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { createProduct } from '@/lib/api';
import ProductForm from '@/components/ProductForm';

export default function SellerNewProductPage() {
  const { user } = useAuthStore();
  const router   = useRouter();

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    if (user.role !== 'seller' && user.role !== 'admin') router.replace('/');
  }, [user, router]);

  if (!user) return null;

  return (
    <ProductForm
      mode="seller"
      backHref="/dashboard"
      onSubmit={(fd) => createProduct(fd).then(() => {})}
    />
  );
}
