'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { getProduct, adminUpdateProduct } from '@/lib/api';
import type { Product } from '@/lib/types';
import ProductForm from '@/components/ProductForm';

export default function AdminEditProductPage() {
  const { user }   = useAuthStore();
  const router     = useRouter();
  const { id }     = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.role !== 'admin') { router.replace('/'); return; }
    if (!id) return;
    getProduct(id)
      .then(r => setProduct(r.data))
      .catch(() => router.replace('/admin'))
      .finally(() => setLoading(false));
  }, [user, router, id]);

  if (loading || !product) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '6rem' }}>
      <div className="spinner" />
    </div>
  );

  return (
    <ProductForm
      mode="admin"
      product={product}
      backHref="/admin"
      onSubmit={(fd) => adminUpdateProduct(id, fd).then(() => {})}
    />
  );
}
