'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { trackOrder } from '@/lib/api';
import type { Order } from '@/lib/types';
import s from './page.module.scss';

const STATUS_STEPS = [
  { key: 'pending',          label: 'Order Placed',       icon: '🛒' },
  { key: 'paid',             label: 'Payment Confirmed',  icon: '💳' },
  { key: 'confirmed',        label: 'Order Confirmed',    icon: '✅' },
  { key: 'packed',           label: 'Packed',             icon: '📦' },
  { key: 'dispatched',       label: 'Dispatched',         icon: '🚚' },
  { key: 'in-transit',       label: 'In Transit',         icon: '🛣️' },
  { key: 'out-for-delivery', label: 'Out for Delivery',   icon: '🏃' },
  { key: 'delivered',        label: 'Delivered',          icon: '🎉' },
];

const TERMINAL_STATUSES = new Set(['cancelled', 'return-requested', 'returned']);

function getStepIndex(status: string) {
  return STATUS_STEPS.findIndex(s => s.key === status);
}

export default function TrackPage() {
  const { id }          = useParams<{ id: string }>();
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    trackOrder(id)
      .then(r => setOrder(r.data))
      .catch(() => setError('Order not found. Check your order ID and try again.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className={s.page}>
      <div className={s.center}><div className="spinner" /></div>
    </div>
  );

  if (error || !order) return (
    <div className={s.page}>
      <div className={s.center}>
        <div className={s.errorIcon}>😔</div>
        <p className={s.errorMsg}>{error || 'Order not found'}</p>
      </div>
    </div>
  );

  const currentIdx     = getStepIndex(order.status);
  const isTerminal     = TERMINAL_STATUSES.has(order.status);
  const hasTracking    = order.tracking?.courier || order.tracking?.trackingNumber;
  const trackingUpdates: any[] = (order.tracking?.updates || []).slice().reverse();

  return (
    <div className={s.page}>
      <div className={s.container}>
        {/* Header */}
        <div className={s.header}>
          <h1 className={s.title}>Order Tracking</h1>
          <p className={s.orderId}>Order #{id.slice(-8).toUpperCase()}</p>
          <p className={s.orderDate}>
            Placed on {new Date(order.createdAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>

        {/* Status banner for terminal states */}
        {isTerminal && (
          <div className={s.terminalBanner} data-status={order.status}>
            <span className={s.terminalIcon}>
              {order.status === 'delivered'        ? '🎉'
               : order.status === 'cancelled'      ? '❌'
               : order.status === 'returned'       ? '↩️'
               : '📋'}
            </span>
            <span className={s.terminalLabel}>
              {order.status.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())}
            </span>
          </div>
        )}

        {/* Progress stepper */}
        {!isTerminal && (
          <div className={s.stepper}>
            {STATUS_STEPS.map((step, idx) => {
              const done    = idx < currentIdx;
              const current = idx === currentIdx;
              return (
                <div key={step.key} className={`${s.step}${done ? ` ${s['step--done']}` : ''}${current ? ` ${s['step--current']}` : ''}`}>
                  <div className={s.stepIconWrap}>
                    <div className={s.stepIcon}>{step.icon}</div>
                    {idx < STATUS_STEPS.length - 1 && <div className={s.stepLine} />}
                  </div>
                  <p className={s.stepLabel}>{step.label}</p>
                </div>
              );
            })}
          </div>
        )}

        <div className={s.body}>
          {/* Courier info */}
          {hasTracking && (
            <div className={s.card}>
              <h2 className={s.cardTitle}>Shipping Info</h2>
              <div className={s.infoGrid}>
                {order.tracking.courier && (
                  <div><span className={s.infoLabel}>Courier</span><span className={s.infoValue}>{order.tracking.courier}</span></div>
                )}
                {order.tracking.trackingNumber && (
                  <div><span className={s.infoLabel}>Tracking #</span><span className={s.infoValue}>{order.tracking.trackingNumber}</span></div>
                )}
                {order.tracking.estimatedDelivery && (
                  <div>
                    <span className={s.infoLabel}>Est. Delivery</span>
                    <span className={s.infoValue}>
                      {new Date(order.tracking.estimatedDelivery).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tracking timeline */}
          {trackingUpdates.length > 0 && (
            <div className={s.card}>
              <h2 className={s.cardTitle}>Tracking History</h2>
              <div className={s.timeline}>
                {trackingUpdates.map((u: any, i: number) => (
                  <div key={u._id || i} className={`${s.timelineItem}${i === 0 ? ` ${s['timelineItem--latest']}` : ''}`}>
                    <div className={s.timelineDot} />
                    <div className={s.timelineContent}>
                      <p className={s.timelineStatus}>
                        {u.status.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())}
                        {u.location && <span className={s.timelineLocation}> · {u.location}</span>}
                      </p>
                      {u.note && <p className={s.timelineNote}>{u.note}</p>}
                      <p className={s.timelineTime}>
                        {new Date(u.timestamp).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Delivery address */}
          {order.shippingAddress && (
            <div className={s.card}>
              <h2 className={s.cardTitle}>Delivery Address</h2>
              <p className={s.address}>
                {order.shippingAddress.street}<br />
                {order.shippingAddress.city}, {order.shippingAddress.state}<br />
                {order.shippingAddress.country || 'Nigeria'}
              </p>
            </div>
          )}

          {/* Order summary */}
          <div className={s.card}>
            <h2 className={s.cardTitle}>Order Summary</h2>
            <div className={s.summaryRow}>
              <span>Items</span>
              <span>{order.items?.length || '—'}</span>
            </div>
            <div className={s.summaryRow}>
              <span>Total</span>
              <span className={s.summaryTotal}>
                {new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(order.totalAmount)}
              </span>
            </div>
            <div className={s.summaryRow}>
              <span>Payment</span>
              <span style={{ color: order.isPaid ? '#16a34a' : '#dc2626' }}>
                {order.isPaid ? '✅ Paid' : '❌ Unpaid'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
