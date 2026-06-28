'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { getProduct, updateProduct } from '@/lib/api';
import type { Product } from '@/lib/types';
import ProductForm from '@/components/ProductForm';

export default function SellerEditProductPage() {
  const { user }  = useAuthStore();
  const router    = useRouter();
  const { id }    = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    if (user.role !== 'seller' && user.role !== 'admin') { router.replace('/'); return; }
    if (!id) return;
    getProduct(id)
      .then(r => setProduct(r.data))
      .catch(() => router.replace('/dashboard'))
      .finally(() => setLoading(false));
  }, [user, router, id]);

  if (loading || !product) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '6rem' }}>
      <div className="spinner" />
    </div>
  );

  return (
    <ProductForm
      mode="seller"
      product={product}
      backHref="/dashboard"
      onSubmit={(fd) => updateProduct(id, fd).then(() => {})}
    />
  );
}
