'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useCartStore, useAuthStore } from '@/lib/store';
import { createOrder, initializePayment } from '@/lib/api';
import s from './page.module.scss';

const NIGERIA_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'Gombe', 'Imo', 'Jigawa',
  'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger',
  'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe',
  'Zamfara', 'FCT Abuja',
];

interface FormData {
  street: string;
  city: string;
  state: string;
}

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>();

  if (!user) {
    router.push('/login');
    return null;
  }

  if (items.length === 0) {
    router.push('/cart');
    return null;
  }

  const total = subtotal();
  const shipping = total > 50000 ? 0 : 2500;
  const grandTotal = total + shipping;

  const onSubmit = async (data: FormData) => {
    setError('');
    setLoading(true);
    try {
      const orderPayload = {
        items: items.map((i) => ({ product: i.id, quantity: i.quantity })),
        shippingAddress: { ...data, country: 'Nigeria' },
        isWholesale: false,
      };

      const orderRes = await createOrder(orderPayload);
      const orderId = orderRes.data._id;

      const paymentRes = await initializePayment({
        type: 'order',
        id: orderId,
        callbackUrl: `${window.location.origin}/payment/callback`,
      });

      clearCart();
      window.location.href = paymentRes.data.authorization_url;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={s.page}>
      <h1 className={s.title}>Checkout</h1>

      <div className={s.layout}>
        <form className={s.formCard} onSubmit={handleSubmit(onSubmit)} noValidate>
          {error && <div className={s.error}>{error}</div>}

          <h2 className={s.sectionTitle}>Shipping Address</h2>

          <div className={s.fieldGrid}>
            <div className={`${s.field} ${s.fieldFull}`}>
              <label className={s.label}>Street address</label>
              <input
                className={s.input}
                placeholder="123 Adeola Odeku Street"
                {...register('street', { required: 'Street address is required' })}
              />
              {errors.street && (
                <span style={{ fontSize: '0.8125rem', color: '#ef4444' }}>{errors.street.message}</span>
              )}
            </div>

            <div className={s.field}>
              <label className={s.label}>City</label>
              <input
                className={s.input}
                placeholder="Lagos"
                {...register('city', { required: 'City is required' })}
              />
              {errors.city && (
                <span style={{ fontSize: '0.8125rem', color: '#ef4444' }}>{errors.city.message}</span>
              )}
            </div>

            <div className={s.field}>
              <label className={s.label}>State</label>
              <select className={s.select} {...register('state', { required: 'State is required' })}>
                <option value="">Select state…</option>
                {NIGERIA_STATES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
              {errors.state && (
                <span style={{ fontSize: '0.8125rem', color: '#ef4444' }}>{errors.state.message}</span>
              )}
            </div>
          </div>

          <div className={s.divider} />

          <h2 className={s.sectionTitle}>Payment</h2>
          <p style={{ fontSize: '0.9375rem', color: '#6b7280', marginBottom: '0.5rem' }}>
            You will be redirected to Paystack to complete your payment securely.
          </p>

          <button className={s.payBtn} type="submit" disabled={loading}>
            {loading ? 'Processing…' : `Pay ₦${grandTotal.toLocaleString()} with Paystack`}
          </button>

          <p className={s.paystackNote}>
            🔒 Secured by Paystack — your payment info is safe
          </p>
        </form>

        {/* SUMMARY */}
        <div className={s.summary}>
          <h2 className={s.summaryTitle}>Order Summary</h2>

          <div className={s.summaryItems}>
            {items.map((item) => (
              <div key={item.id} className={s.summaryItem}>
                <span className={s.summaryItemName}>{item.title}</span>
                <span className={s.summaryItemQty}>×{item.quantity}</span>
                <span className={s.summaryItemPrice}>
                  ₦{(item.price * item.quantity).toLocaleString()}
                </span>
              </div>
            ))}
          </div>

          <div className={s.summaryRows}>
            <div className={s.row}>
              <span>Subtotal</span>
              <span>₦{total.toLocaleString()}</span>
            </div>
            <div className={s.row}>
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Free' : `₦${shipping.toLocaleString()}`}</span>
            </div>
            <div className={s.rowTotal}>
              <span>Total</span>
              <span>₦{grandTotal.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
