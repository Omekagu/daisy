'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/lib/store';
import s from './page.module.scss';

export default function CartPage() {
  const { items, removeItem, updateQuantity, subtotal } = useCartStore();

  if (items.length === 0) {
    return (
      <div className={s.page}>
        <div className={s.empty}>
          <div className={s.emptyIcon}>🛍️</div>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven&apos;t added anything yet.</p>
          <Link href="/products" className={s.shopBtn}>
            <ShoppingBag size={18} />
            Shop Now
          </Link>
        </div>
      </div>
    );
  }

  const total = subtotal();
  const shipping = total > 50000 ? 0 : 2500;

  return (
    <div className={s.page}>
      <h1 className={s.title}>Shopping Cart ({items.length} item{items.length !== 1 ? 's' : ''})</h1>

      <div className={s.layout}>
        <div className={s.items}>
          {items.map((item) => (
            <div key={item.id} className={s.item}>
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.title}
                  width={96}
                  height={112}
                  className={s.itemImage}
                />
              ) : (
                <div className={s.itemImagePlaceholder}>💇‍♀️</div>
              )}

              <div className={s.itemInfo}>
                <p className={s.itemTitle}>{item.title}</p>
                <p className={s.itemPrice}>₦{(item.price * item.quantity).toLocaleString()}</p>

                <div className={s.itemActions}>
                  <div className={s.qtyControl}>
                    <button
                      className={s.qtyBtn}
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      −
                    </button>
                    <span className={s.qtyValue}>{item.quantity}</span>
                    <button
                      className={s.qtyBtn}
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                    >
                      +
                    </button>
                  </div>

                  <button className={s.removeBtn} onClick={() => removeItem(item.id)}>
                    Remove
                  </button>

                  <span style={{ fontSize: '0.8125rem', color: '#9ca3af' }}>
                    ₦{item.price.toLocaleString()} each
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className={s.summary}>
          <h2 className={s.summaryTitle}>Order Summary</h2>

          <div className={s.summaryRows}>
            <div className={s.summaryRow}>
              <span>Subtotal</span>
              <span>₦{total.toLocaleString()}</span>
            </div>
            <div className={s.summaryRow}>
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Free' : `₦${shipping.toLocaleString()}`}</span>
            </div>
            {shipping > 0 && (
              <div className={s.summaryRow} style={{ fontSize: '0.8125rem', color: '#9ca3af' }}>
                <span>Free shipping on orders over ₦50,000</span>
              </div>
            )}
          </div>

          <div className={s.summaryRowTotal}>
            <span>Total</span>
            <span>₦{(total + shipping).toLocaleString()}</span>
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            <Link href="/checkout" className={s.checkoutBtn}>
              Proceed to Checkout
            </Link>
            <Link href="/products" className={s.continueLink}>
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
