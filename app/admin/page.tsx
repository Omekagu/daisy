'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuthStore } from '@/lib/store';
import {
  adminGetStats,
  adminGetUsers, adminUpdateUserRole, adminDeleteUser,
  adminGetProducts, adminGetPendingProducts,
  adminApproveProduct, adminRejectProduct, adminDeleteProduct,
  adminGetWigs, adminDeleteWig,
  adminGetOrders, adminUpdateOrderStatus, adminUpdateOrderLogistics,
  adminGetRentals, adminUpdateRentalStatus,
} from '@/lib/api';
import type { Product } from '@/lib/types';
import styles from './page.module.scss';

type Tab = 'overview' | 'listings' | 'users' | 'products' | 'wigs' | 'orders' | 'rentals';

const TABS: { id: Tab; label: string }[] = [
  { id: 'overview',  label: 'Overview' },
  { id: 'listings',  label: 'Listings' },
  { id: 'users',     label: 'Users' },
  { id: 'products',  label: 'Products' },
  { id: 'wigs',      label: 'Wigs' },
  { id: 'orders',    label: 'Orders' },
  { id: 'rentals',   label: 'Rentals' },
];

const ORDER_STATUSES  = ['pending','paid','confirmed','packed','dispatched','in-transit','out-for-delivery','delivered','cancelled','return-requested','returned'];
const RENTAL_STATUSES = ['pending','active','returned','overdue','cancelled'];

function fmt(n: number) {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(n);
}

function StatusBadge({ status }: { status: string }) {
  const cls = status.replace(/-/g, '_');
  return <span className={`${styles.statusBadge} ${styles[`statusBadge--${cls}`] || styles[`statusBadge--${status}`]}`}>{status}</span>;
}

function Pagination({ page, total, limit, onChange }: { page: number; total: number; limit: number; onChange: (p: number) => void }) {
  const pages = Math.ceil(total / limit);
  if (pages <= 1) return null;
  return (
    <div className={styles.pagination}>
      <button className={styles.pageBtn} disabled={page <= 1} onClick={() => onChange(page - 1)}>← Prev</button>
      <span className={styles.pageInfo}>Page {page} of {pages}</span>
      <button className={styles.pageBtn} disabled={page >= pages} onClick={() => onChange(page + 1)}>Next →</button>
    </div>
  );
}

// ─── Logistics Form ──────────────────────────────────────────────────────────
function LogisticsForm({ orderId, current, onDone }: { orderId: string; current: any; onDone: () => void }) {
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    const payload: any = {};
    fd.forEach((v, k) => { if (v) payload[k] = v; });
    try {
      await adminUpdateOrderLogistics(orderId, payload);
      onDone();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.logisticsForm}>
      <div className={styles.logisticsGrid}>
        <div>
          <label className={styles.formLabel}>Courier</label>
          <input name="courier" className={styles.formInput} defaultValue={current?.courier || ''} placeholder="GIG, DHL, Kwik…" />
        </div>
        <div>
          <label className={styles.formLabel}>Tracking #</label>
          <input name="trackingNumber" className={styles.formInput} defaultValue={current?.trackingNumber || ''} placeholder="Tracking number" />
        </div>
        <div>
          <label className={styles.formLabel}>Est. Delivery</label>
          <input name="estimatedDelivery" type="date" className={styles.formInput}
            defaultValue={current?.estimatedDelivery ? current.estimatedDelivery.slice(0,10) : ''} />
        </div>
        <div>
          <label className={styles.formLabel}>Update Status</label>
          <select name="updateStatus" className={styles.formInput}>
            <option value="">No update</option>
            {ORDER_STATUSES.slice(2).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className={styles.logisticsFullCol}>
          <label className={styles.formLabel}>Update Note</label>
          <input name="updateNote" className={styles.formInput} placeholder="e.g. Package picked up from warehouse" />
        </div>
        <div>
          <label className={styles.formLabel}>Location</label>
          <input name="updateLocation" className={styles.formInput} placeholder="e.g. Lagos Hub" />
        </div>
      </div>
      <button type="submit" disabled={busy} className={styles.approveBtn} style={{ marginTop: '0.75rem' }}>
        {busy ? 'Saving…' : 'Save Logistics'}
      </button>
    </form>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────
export default function AdminPage() {
  const { user }  = useAuthStore();
  const router    = useRouter();
  const [tab, setTab] = useState<Tab>('overview');

  const [stats, setStats]       = useState<any>(null);

  const [pending, setPending]   = useState<Product[]>([]);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const [users, setUsers]       = useState<any[]>([]);
  const [userPage, setUserPage] = useState(1);
  const [userTotal, setUserTotal] = useState(0);
  const [userQ, setUserQ]       = useState('');
  const [userRole, setUserRole] = useState('');

  const [products, setProducts] = useState<any[]>([]);
  const [productPage, setProductPage] = useState(1);
  const [productTotal, setProductTotal] = useState(0);
  const [productQ, setProductQ] = useState('');

  const [wigs, setWigs]         = useState<any[]>([]);
  const [wigPage, setWigPage]   = useState(1);
  const [wigTotal, setWigTotal] = useState(0);

  const [orders, setOrders]     = useState<any[]>([]);
  const [orderPage, setOrderPage] = useState(1);
  const [orderTotal, setOrderTotal] = useState(0);
  const [orderStatus, setOrderStatus] = useState('');
  const [logisticsOpen, setLogisticsOpen] = useState<string | null>(null);

  const [rentals, setRentals]   = useState<any[]>([]);
  const [rentalPage, setRentalPage] = useState(1);
  const [rentalTotal, setRentalTotal] = useState(0);
  const [rentalStatus, setRentalStatus] = useState('');

  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user && user.role !== 'admin') router.replace('/');
  }, [user, router]);

  useEffect(() => {
    if (tab === 'overview' && !stats) {
      adminGetStats().then(r => setStats(r.data)).catch(() => {});
    }
  }, [tab, stats]);

  useEffect(() => {
    if (tab === 'listings') {
      adminGetPendingProducts().then(r => setPending(r.data)).catch(() => {});
    }
  }, [tab]);

  const loadUsers = useCallback(() => {
    const params: any = { page: userPage, limit: 20 };
    if (userQ)    params.q    = userQ;
    if (userRole) params.role = userRole;
    adminGetUsers(params).then(r => { setUsers(r.data.users); setUserTotal(r.data.pagination.total); }).catch(() => {});
  }, [userPage, userQ, userRole]);

  const loadProducts = useCallback(() => {
    const params: any = { page: productPage, limit: 20 };
    if (productQ) params.q = productQ;
    adminGetProducts(params).then(r => { setProducts(r.data.products); setProductTotal(r.data.pagination.total); }).catch(() => {});
  }, [productPage, productQ]);

  const loadWigs = useCallback(() => {
    adminGetWigs({ page: wigPage, limit: 20 }).then(r => { setWigs(r.data.wigs); setWigTotal(r.data.pagination.total); }).catch(() => {});
  }, [wigPage]);

  const loadOrders = useCallback(() => {
    const params: any = { page: orderPage, limit: 20 };
    if (orderStatus) params.status = orderStatus;
    adminGetOrders(params).then(r => { setOrders(r.data.orders); setOrderTotal(r.data.pagination.total); }).catch(() => {});
  }, [orderPage, orderStatus]);

  const loadRentals = useCallback(() => {
    const params: any = { page: rentalPage, limit: 20 };
    if (rentalStatus) params.status = rentalStatus;
    adminGetRentals(params).then(r => { setRentals(r.data.rentals); setRentalTotal(r.data.pagination.total); }).catch(() => {});
  }, [rentalPage, rentalStatus]);

  useEffect(() => { if (tab === 'users')    loadUsers();    }, [tab, loadUsers]);
  useEffect(() => { if (tab === 'products') loadProducts(); }, [tab, loadProducts]);
  useEffect(() => { if (tab === 'wigs')     loadWigs();     }, [tab, loadWigs]);
  useEffect(() => { if (tab === 'orders')   loadOrders();   }, [tab, loadOrders]);
  useEffect(() => { if (tab === 'rentals')  loadRentals();  }, [tab, loadRentals]);

  if (!user) return <div className={styles.loading}>Loading…</div>;
  if (user.role !== 'admin') return (
    <div className={styles.denied}><h2>Access Denied</h2><p>Restricted to administrators.</p></div>
  );

  // ── Handlers ──────────────────────────────────────────────────────────────

  async function handleApprove(id: string) {
    setBusy(true);
    try { await adminApproveProduct(id); setPending(p => p.filter(x => x._id !== id)); }
    finally { setBusy(false); }
  }

  async function handleRejectSubmit(id: string) {
    if (!rejectReason.trim()) return;
    setBusy(true);
    try {
      await adminRejectProduct(id, rejectReason);
      setPending(p => p.filter(x => x._id !== id));
      setRejectId(null);
      setRejectReason('');
    } finally { setBusy(false); }
  }

  async function handleRoleChange(id: string, role: string) {
    setBusy(true);
    try { await adminUpdateUserRole(id, role); loadUsers(); } finally { setBusy(false); }
  }

  async function handleDeleteUser(id: string, name: string) {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    setBusy(true);
    try { await adminDeleteUser(id); loadUsers(); } finally { setBusy(false); }
  }

  async function handleDeleteProduct(id: string, title: string) {
    if (!confirm(`Delete product "${title}"?`)) return;
    setBusy(true);
    try { await adminDeleteProduct(id); loadProducts(); } finally { setBusy(false); }
  }

  async function handleDeleteWig(id: string, title: string) {
    if (!confirm(`Delete wig "${title}"?`)) return;
    setBusy(true);
    try { await adminDeleteWig(id); loadWigs(); } finally { setBusy(false); }
  }

  async function handleOrderStatus(id: string, status: string) {
    setBusy(true);
    try { await adminUpdateOrderStatus(id, status); loadOrders(); } finally { setBusy(false); }
  }

  async function handleRentalStatus(id: string, status: string) {
    setBusy(true);
    try { await adminUpdateRentalStatus(id, status); loadRentals(); } finally { setBusy(false); }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Admin Dashboard</h1>
        <p className={styles.subtitle}>Manage your platform — listings, users, orders and logistics</p>
      </div>

      <div className={styles.tabs}>
        {TABS.map(t => (
          <button
            key={t.id}
            className={`${styles.tab}${tab === t.id ? ` ${styles['tab--active']}` : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
            {t.id === 'listings' && pending.length > 0 && tab !== 'listings' && (
              <span className={styles.tabBadge}>{pending.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW ── */}
      {tab === 'overview' && (
        <>
          {!stats ? <div className={styles.loading}>Loading stats…</div> : (
            <div className={styles.stats}>
              {[
                { icon: '👥', value: stats.users.total,                                      label: 'Total Users' },
                { icon: '🏪', value: stats.users.sellers,                                    label: 'Sellers' },
                { icon: '✅', value: stats.products.approved,                                label: 'Live Listings' },
                { icon: '⏳', value: stats.products.pending,                                 label: 'Pending Approval' },
                { icon: '💎', value: stats.wigs,                                             label: 'Wigs Listed' },
                { icon: '📦', value: `${stats.orders.total} (${stats.orders.paid} paid)`,   label: 'Orders' },
                { icon: '🪄', value: `${stats.rentals.total} (${stats.rentals.active} live)`, label: 'Rentals' },
                { icon: '💰', value: fmt(stats.revenue),                                     label: 'Total Revenue' },
              ].map(s => (
                <div key={s.label} className={styles.statCard}>
                  <div className={styles.statIcon}>{s.icon}</div>
                  <div className={styles.statValue}>{s.value}</div>
                  <div className={styles.statLabel}>{s.label}</div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ── LISTINGS (APPROVAL QUEUE) ── */}
      {tab === 'listings' && (
        <>
          <div className={styles.actionsBar}>
            <h2 className={styles.sectionTitle}>Pending Listings ({pending.length})</h2>
          </div>

          {pending.length === 0 ? (
            <div className={styles.empty}>🎉 No pending listings — queue is clear</div>
          ) : (
            <div className={styles.approvalList}>
              {pending.map(p => (
                <div key={p._id} className={styles.approvalCard}>
                  <div className={styles.approvalThumb}>
                    {p.images?.[0]
                      ? <Image src={p.images[0]} alt={p.title} width={80} height={80} className={styles.approvalImg} />
                      : <div className={styles.approvalImgPlaceholder}>📦</div>
                    }
                  </div>
                  <div className={styles.approvalInfo}>
                    <p className={styles.approvalTitle}>{p.title}</p>
                    <p className={styles.approvalMeta}>
                      By: <strong>{(p.seller as any)?.name || '—'}</strong> · {p.category} · {p.texture} · {p.hairType}
                    </p>
                    <p className={styles.approvalMeta}>
                      Price: {fmt(p.price)} · Stock: {p.stock}
                      {p.wholesalePrice && ` · Wholesale: ${fmt(p.wholesalePrice)} (min ${p.minimumWholesaleQty})`}
                    </p>
                    <p className={styles.approvalDesc}>{p.description}</p>
                  </div>
                  <div className={styles.approvalActions}>
                    <button
                      className={styles.approveBtn}
                      disabled={busy}
                      onClick={() => handleApprove(p._id)}
                    >
                      ✓ Approve
                    </button>
                    {rejectId === p._id ? (
                      <div className={styles.rejectForm}>
                        <input
                          className={styles.rejectInput}
                          placeholder="Reason for rejection…"
                          value={rejectReason}
                          onChange={e => setRejectReason(e.target.value)}
                        />
                        <button className={styles.rejectSubmitBtn} disabled={busy || !rejectReason.trim()}
                          onClick={() => handleRejectSubmit(p._id)}>
                          Send
                        </button>
                        <button className={styles.cancelBtn} onClick={() => { setRejectId(null); setRejectReason(''); }}>
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button className={styles.rejectBtn} disabled={busy} onClick={() => setRejectId(p._id)}>
                        ✕ Reject
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ── USERS ── */}
      {tab === 'users' && (
        <>
          <div className={styles.actionsBar}>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <input className={styles.searchInput} placeholder="Search name or email…"
                value={userQ} onChange={e => { setUserQ(e.target.value); setUserPage(1); }} />
              <select className={styles.filterSelect} value={userRole}
                onChange={e => { setUserRole(e.target.value); setUserPage(1); }}>
                <option value="">All roles</option>
                <option value="buyer">Buyer</option>
                <option value="seller">Seller</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <span className={styles.pageInfo}>{userTotal} user{userTotal !== 1 ? 's' : ''}</span>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Name</th>
                  <th className={styles.th}>Email</th>
                  <th className={styles.th}>Role</th>
                  <th className={styles.th}>Phone</th>
                  <th className={styles.th}>Joined</th>
                  <th className={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0
                  ? <tr><td className={styles.td} colSpan={6}><div className={styles.empty}>No users found</div></td></tr>
                  : users.map(u => (
                    <tr key={u._id} className={styles.tr}>
                      <td className={styles.td}>{u.name}</td>
                      <td className={styles.td}>{u.email}</td>
                      <td className={styles.td}>
                        <select className={styles.roleSelect} value={u.role}
                          disabled={busy || u._id === user._id}
                          onChange={e => handleRoleChange(u._id, e.target.value)}>
                          <option value="buyer">buyer</option>
                          <option value="seller">seller</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className={styles.td}>{u.phone || '—'}</td>
                      <td className={styles.td}>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className={styles.td}>
                        <button className={styles.deleteBtn} disabled={busy || u._id === user._id}
                          onClick={() => handleDeleteUser(u._id, u.name)}>Delete</button>
                      </td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
            <Pagination page={userPage} total={userTotal} limit={20} onChange={setUserPage} />
          </div>
        </>
      )}

      {/* ── PRODUCTS (all + create link) ── */}
      {tab === 'products' && (
        <>
          <div className={styles.actionsBar}>
            <input className={styles.searchInput} placeholder="Search products…"
              value={productQ} onChange={e => { setProductQ(e.target.value); setProductPage(1); }} />
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <span className={styles.pageInfo}>{productTotal} product{productTotal !== 1 ? 's' : ''}</span>
              <Link href="/admin/products/new" className={styles.approveBtn}>+ New Listing</Link>
            </div>
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}></th>
                  <th className={styles.th}>Title</th>
                  <th className={styles.th}>Seller</th>
                  <th className={styles.th}>Price</th>
                  <th className={styles.th}>Stock</th>
                  <th className={styles.th}>Status</th>
                  <th className={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0
                  ? <tr><td className={styles.td} colSpan={7}><div className={styles.empty}>No products found</div></td></tr>
                  : products.map(p => (
                    <tr key={p._id} className={styles.tr}>
                      <td className={styles.td}>
                        {p.images?.[0]
                          ? <Image src={p.images[0]} alt={p.title} width={44} height={44} className={styles.thumb} />
                          : <div className={styles.thumbPlaceholder}>🪄</div>
                        }
                      </td>
                      <td className={styles.td}>{p.title}</td>
                      <td className={styles.td}>{p.seller?.name || '—'}</td>
                      <td className={styles.td}>{fmt(p.price)}</td>
                      <td className={styles.td}>{p.stock}</td>
                      <td className={styles.td}><StatusBadge status={p.status} /></td>
                      <td className={styles.td}>
                        <div className={styles.actionsBtns}>
                          {p.status === 'pending' && (
                            <button className={styles.approveBtn} disabled={busy}
                              onClick={() => adminApproveProduct(p._id).then(loadProducts)}>✓ Approve</button>
                          )}
                          <Link href={`/admin/products/${p._id}/edit`} className={styles.logisticsBtn}>Edit</Link>
                          <button className={styles.deleteBtn} disabled={busy}
                            onClick={() => handleDeleteProduct(p._id, p.title)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
            <Pagination page={productPage} total={productTotal} limit={20} onChange={setProductPage} />
          </div>
        </>
      )}

      {/* ── WIGS ── */}
      {tab === 'wigs' && (
        <>
          <div className={styles.actionsBar}>
            <span />
            <span className={styles.pageInfo}>{wigTotal} wig{wigTotal !== 1 ? 's' : ''}</span>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}></th>
                  <th className={styles.th}>Title</th>
                  <th className={styles.th}>Owner</th>
                  <th className={styles.th}>Rate/day</th>
                  <th className={styles.th}>Deposit</th>
                  <th className={styles.th}>Available</th>
                  <th className={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {wigs.length === 0
                  ? <tr><td className={styles.td} colSpan={7}><div className={styles.empty}>No wigs found</div></td></tr>
                  : wigs.map(w => (
                    <tr key={w._id} className={styles.tr}>
                      <td className={styles.td}>
                        {w.images?.[0]
                          ? <Image src={w.images[0]} alt={w.title} width={44} height={44} className={styles.thumb} />
                          : <div className={styles.thumbPlaceholder}>💇</div>
                        }
                      </td>
                      <td className={styles.td}>{w.title}</td>
                      <td className={styles.td}>{w.owner?.name || '—'}</td>
                      <td className={styles.td}>{fmt(w.rentalPricePerDay)}</td>
                      <td className={styles.td}>{fmt(w.depositAmount)}</td>
                      <td className={styles.td}><StatusBadge status={w.isAvailable ? 'active' : 'returned'} /></td>
                      <td className={styles.td}>
                        <button className={styles.deleteBtn} disabled={busy}
                          onClick={() => handleDeleteWig(w._id, w.title)}>Delete</button>
                      </td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
            <Pagination page={wigPage} total={wigTotal} limit={20} onChange={setWigPage} />
          </div>
        </>
      )}

      {/* ── ORDERS + LOGISTICS ── */}
      {tab === 'orders' && (
        <>
          <div className={styles.actionsBar}>
            <select className={styles.filterSelect} value={orderStatus}
              onChange={e => { setOrderStatus(e.target.value); setOrderPage(1); }}>
              <option value="">All statuses</option>
              {ORDER_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <span className={styles.pageInfo}>{orderTotal} order{orderTotal !== 1 ? 's' : ''}</span>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Order ID</th>
                  <th className={styles.th}>Buyer</th>
                  <th className={styles.th}>Total</th>
                  <th className={styles.th}>Paid</th>
                  <th className={styles.th}>Courier</th>
                  <th className={styles.th}>Date</th>
                  <th className={styles.th}>Status</th>
                  <th className={styles.th}>Logistics</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0
                  ? <tr><td className={styles.td} colSpan={8}><div className={styles.empty}>No orders found</div></td></tr>
                  : orders.map(o => (
                    <>
                      <tr key={o._id} className={styles.tr}>
                        <td className={styles.td} style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                          #{o._id.slice(-8).toUpperCase()}
                        </td>
                        <td className={styles.td}>{o.buyer?.name || '—'}</td>
                        <td className={styles.td}>{fmt(o.totalAmount)}</td>
                        <td className={styles.td}>{o.isPaid ? '✅' : '❌'}</td>
                        <td className={styles.td} style={{ fontSize: '0.8125rem' }}>
                          {o.tracking?.courier || <span style={{ color: '#9ca3af' }}>—</span>}
                          {o.tracking?.trackingNumber && (
                            <span style={{ display: 'block', fontSize: '0.75rem', color: '#6b7280' }}>
                              #{o.tracking.trackingNumber}
                            </span>
                          )}
                        </td>
                        <td className={styles.td}>{new Date(o.createdAt).toLocaleDateString()}</td>
                        <td className={styles.td}>
                          <select className={styles.statusSelect} value={o.status} disabled={busy}
                            onChange={e => handleOrderStatus(o._id, e.target.value)}>
                            {ORDER_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                        <td className={styles.td}>
                          <button className={styles.logisticsBtn}
                            onClick={() => setLogisticsOpen(logisticsOpen === o._id ? null : o._id)}>
                            {logisticsOpen === o._id ? 'Close' : 'Update'}
                          </button>
                        </td>
                      </tr>
                      {logisticsOpen === o._id && (
                        <tr key={`${o._id}-logistics`}>
                          <td colSpan={8} className={styles.logisticsRow}>
                            <LogisticsForm orderId={o._id} current={o.tracking}
                              onDone={() => { setLogisticsOpen(null); loadOrders(); }} />
                          </td>
                        </tr>
                      )}
                    </>
                  ))
                }
              </tbody>
            </table>
            <Pagination page={orderPage} total={orderTotal} limit={20} onChange={setOrderPage} />
          </div>
        </>
      )}

      {/* ── RENTALS ── */}
      {tab === 'rentals' && (
        <>
          <div className={styles.actionsBar}>
            <select className={styles.filterSelect} value={rentalStatus}
              onChange={e => { setRentalStatus(e.target.value); setRentalPage(1); }}>
              <option value="">All statuses</option>
              {RENTAL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <span className={styles.pageInfo}>{rentalTotal} rental{rentalTotal !== 1 ? 's' : ''}</span>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Wig</th>
                  <th className={styles.th}>Renter</th>
                  <th className={styles.th}>Days</th>
                  <th className={styles.th}>Fee</th>
                  <th className={styles.th}>Deposit</th>
                  <th className={styles.th}>Start</th>
                  <th className={styles.th}>End</th>
                  <th className={styles.th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {rentals.length === 0
                  ? <tr><td className={styles.td} colSpan={8}><div className={styles.empty}>No rentals found</div></td></tr>
                  : rentals.map(r => (
                    <tr key={r._id} className={styles.tr}>
                      <td className={styles.td}>{r.wig?.title || '—'}</td>
                      <td className={styles.td}>{r.renter?.name || '—'}</td>
                      <td className={styles.td}>{r.totalDays}</td>
                      <td className={styles.td}>{fmt(r.rentalFee)}</td>
                      <td className={styles.td}>{fmt(r.depositAmount)}</td>
                      <td className={styles.td}>{new Date(r.startDate).toLocaleDateString()}</td>
                      <td className={styles.td}>{new Date(r.endDate).toLocaleDateString()}</td>
                      <td className={styles.td}>
                        <select className={styles.statusSelect} value={r.status} disabled={busy}
                          onChange={e => handleRentalStatus(r._id, e.target.value)}>
                          {RENTAL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
            <Pagination page={rentalPage} total={rentalTotal} limit={20} onChange={setRentalPage} />
          </div>
        </>
      )}
    </div>
  );
}
