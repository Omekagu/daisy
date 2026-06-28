'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { verifyPayment } from '@/lib/api';

export default function PaymentCallbackPage() {
  const searchParams = useSearchParams();
  const reference = searchParams.get('reference') || searchParams.get('trxref');
  const [status, setStatus] = useState<'loading' | 'success' | 'failed'>('loading');

  useEffect(() => {
    if (!reference) { setStatus('failed'); return; }
    verifyPayment(reference)
      .then((res) => {
        setStatus(res.data.status === 'success' ? 'success' : 'failed');
      })
      .catch(() => setStatus('failed'));
  }, [reference]);

  const containerStyle: React.CSSProperties = {
    minHeight: '60vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '2rem',
    gap: '1.5rem',
  };

  if (status === 'loading') {
    return (
      <div style={containerStyle}>
        <div className="spinner" />
        <p style={{ color: '#6b7280' }}>Verifying your payment…</p>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div style={containerStyle}>
        <div style={{ fontSize: '4rem' }}>🎉</div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#111827' }}>
          Payment Successful!
        </h1>
        <p style={{ color: '#6b7280', maxWidth: '28rem' }}>
          Your order has been confirmed. You will receive a confirmation shortly.
        </p>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link href="/products" className="btn-primary">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <div style={{ fontSize: '4rem' }}>❌</div>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#111827' }}>
        Payment Failed
      </h1>
      <p style={{ color: '#6b7280', maxWidth: '28rem' }}>
        Something went wrong with your payment. Please try again or contact support.
      </p>
      <Link href="/cart" className="btn-primary">Back to Cart</Link>
    </div>
  );
}
