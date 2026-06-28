'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import s from './page.module.scss';

export default function TrackLandingPage() {
  const [orderId, setOrderId] = useState('');
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const id = orderId.trim();
    if (id) router.push(`/track/${id}`);
  }

  return (
    <div className={s.page}>
      <div className={s.box}>
        <div className={s.icon}>📦</div>
        <h1 className={s.title}>Track Your Order</h1>
        <p className={s.subtitle}>Enter your order ID to see the latest delivery status</p>

        <form onSubmit={handleSubmit} className={s.form}>
          <input
            className={s.input}
            placeholder="Paste your Order ID here…"
            value={orderId}
            onChange={e => setOrderId(e.target.value)}
            required
          />
          <button type="submit" className={s.btn}>Track →</button>
        </form>

        <p className={s.hint}>
          Your order ID can be found in your order confirmation email or in your{' '}
          <a href="/dashboard">seller dashboard</a>.
        </p>
      </div>
    </div>
  );
}
