'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import { getMyProducts, getSellerOrders, getOwnerRentals, deleteProduct } from '@/lib/api';
import type { Product, Order, Rental } from '@/lib/types';
import s from './page.module.scss';

type Tab = 'overview' | 'products' | 'orders' | 'rentals';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const router = useRouter();

  const [tab, setTab] = useState<Tab>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    if (user.role !== 'seller' && user.role !== 'admin') {
      router.push('/');
      return;
    }

    Promise.all([
      getMyProducts().then((r) => setProducts(r.data)),
      getSellerOrders().then((r) => setOrders(r.data)),
      getOwnerRentals().then((r) => setRentals(r.data)),
    ])
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, router]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this product?')) return;
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch {
      alert('Failed to delete product.');
    }
  };

  const totalRevenue = orders
    .filter((o) => o.isPaid)
    .reduce((sum, o) => {
      const myItems = o.items.filter((i) => i.seller === user?.id);
      return sum + myItems.reduce((s2, i) => s2 + i.price * i.quantity, 0);
    }, 0);

  const totalRentalRevenue = rentals
    .filter((r) => r.isPaid)
    .reduce((sum, r) => sum + r.rentalFee, 0);

  if (loading) {
    return (
      <div className={s.page}>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '6rem' }}>
          <div className="spinner" />
        </div>
      </div>
    );
  }

  return (
    <div className={s.page}>
      <div className={s.header}>
        <h1 className={s.title}>Seller Dashboard</h1>
        <p className={s.subtitle}>Welcome back, {user?.name}</p>
      </div>

      {/* TABS */}
      <div className={s.tabs}>
        {(['overview', 'products', 'orders', 'rentals'] as Tab[]).map((t) => (
          <button
            key={t}
            className={`${s.tab} ${tab === t ? s['tab--active'] : ''}`}
            onClick={() => setTab(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className={s.stats}>
          {[
            { icon: '📦', value: products.filter(p => p.status === 'approved').length, label: 'Live Listings' },
            { icon: '🛍️', value: orders.length, label: 'Total Orders' },
            { icon: '👗', value: rentals.length, label: 'Wig Rentals' },
            {
              icon: '💰',
              value: `₦${(totalRevenue + totalRentalRevenue).toLocaleString()}`,
              label: 'Total Revenue',
            },
          ].map((stat) => (
            <div key={stat.label} className={s.statCard}>
              <div className={s.statIcon}>{stat.icon}</div>
              <div className={s.statValue}>{stat.value}</div>
              <div className={s.statLabel}>{stat.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* PRODUCTS */}
      {tab === 'products' && (
        <div>
          <div className={s.actionsBar}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#111827' }}>
              My Products ({products.length})
            </h2>
            <Link href="/dashboard/products/new" className={s.addBtn}>
              <Plus size={16} /> Add Product
            </Link>
          </div>

          {products.length === 0 ? (
            <div className={s.empty}>
              <p>You haven&apos;t listed any products yet.</p>
              <Link href="/dashboard/products/new" className={s.addBtn}>
                <Plus size={16} /> Add Your First Product
              </Link>
            </div>
          ) : (
            <div className={s.productsList}>
              {products.map((p) => (
                <div key={p._id} className={s.productRow}>
                  {p.images[0] ? (
                    <Image
                      src={p.images[0]}
                      alt={p.title}
                      width={56}
                      height={56}
                      className={s.productThumb}
                    />
                  ) : (
                    <div className={s.productThumbPlaceholder}>📦</div>
                  )}
                  <div className={s.productInfo}>
                    <p className={s.productName}>{p.title}</p>
                    <p className={s.productMeta}>
                      Stock: {p.stock} · {p.category.replace('-', ' ')} · {p.texture}
                    </p>
                    {p.status !== 'approved' && (
                      <p className={s.productMeta} style={{
                        marginTop: '0.25rem',
                        color: p.status === 'rejected' ? '#ef4444' : '#d97706',
                        fontWeight: 600,
                      }}>
                        {p.status === 'pending' ? '⏳ Awaiting approval' : `❌ Rejected${p.rejectionReason ? `: ${p.rejectionReason}` : ''}`}
                      </p>
                    )}
                  </div>
                  <div className={s.productPrice}>₦{p.price.toLocaleString()}</div>
                  <div className={s.productActions}>
                    <Link href={`/dashboard/products/${p._id}/edit`} className={s.editBtn}>
                      Edit
                    </Link>
                    <button className={s.deleteBtn} onClick={() => handleDelete(p._id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ORDERS */}
      {tab === 'orders' && (
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th className={s.th}>Order</th>
                <th className={s.th}>Customer</th>
                <th className={s.th}>Amount</th>
                <th className={s.th}>Status</th>
                <th className={s.th}>Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td className={s.td} colSpan={5} style={{ textAlign: 'center', color: '#9ca3af' }}>
                    No orders yet
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o._id} className={s.tr}>
                    <td className={s.td} style={{ fontFamily: 'monospace', fontSize: '0.8125rem' }}>
                      #{o._id.slice(-8).toUpperCase()}
                    </td>
                    <td className={s.td}>
                      {typeof o.buyer === 'object' ? o.buyer.name : '—'}
                    </td>
                    <td className={s.td}>₦{o.totalAmount.toLocaleString()}</td>
                    <td className={s.td}>
                      <span className={`${s.statusBadge} ${s[`statusBadge--${o.status}`]}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className={s.td}>
                      {new Date(o.createdAt).toLocaleDateString('en-NG', {
                        day: 'numeric', month: 'short', year: 'numeric',
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* RENTALS */}
      {tab === 'rentals' && (
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th className={s.th}>Wig</th>
                <th className={s.th}>Renter</th>
                <th className={s.th}>Period</th>
                <th className={s.th}>Fee</th>
                <th className={s.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {rentals.length === 0 ? (
                <tr>
                  <td className={s.td} colSpan={5} style={{ textAlign: 'center', color: '#9ca3af' }}>
                    No rentals yet
                  </td>
                </tr>
              ) : (
                rentals.map((r) => (
                  <tr key={r._id} className={s.tr}>
                    <td className={s.td}>
                      {typeof r.wig === 'object' ? r.wig.title : '—'}
                    </td>
                    <td className={s.td}>
                      {typeof r.renter === 'object' ? r.renter.name : '—'}
                    </td>
                    <td className={s.td} style={{ fontSize: '0.8125rem' }}>
                      {new Date(r.startDate).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })}
                      {' – '}
                      {new Date(r.endDate).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })}
                    </td>
                    <td className={s.td}>₦{r.rentalFee.toLocaleString()}</td>
                    <td className={s.td}>
                      <span className={`${s.statusBadge} ${s[`statusBadge--${r.status}`]}`}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
