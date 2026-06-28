'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Menu, X, Search, LayoutDashboard, User } from 'lucide-react';
import { useAuthStore, useCartStore } from '@/lib/store';
import styles from './Header.module.scss';

export default function Header() {
  const { user, clearAuth } = useAuthStore();
  const { itemCount }       = useCartStore();
  const [open, setOpen]     = useState(false);
  const [query, setQuery]   = useState('');
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const count  = itemCount();

  useEffect(() => { setMounted(true); }, []);

  const handleLogout = () => { clearAuth(); setOpen(false); router.push('/'); };
  const close        = () => setOpen(false);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/products?q=${encodeURIComponent(query.trim())}`);
      setOpen(false);
    }
  }

  return (
    <>
      {/* Announcement strip */}
      <div className={styles.announce}>
        Free delivery on orders above ₦50,000 · Verified sellers only
        <Link href="/register?role=seller">Become a Seller</Link>
      </div>

      <header className={styles.header}>
        <div className={styles.inner}>
          {/* Logo */}
          <Link href="/" className={styles.logo}>
            Daisy<span className={styles.logoAccent}>Hairs</span>
          </Link>

          {/* Desktop search */}
          <form className={styles.searchWrap} onSubmit={handleSearch}>
            <Search size={16} className={styles.searchIcon} />
            <input
              className={styles.searchInput}
              placeholder="Search hair products, wigs…"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </form>

          {/* Desktop nav */}
          <nav className={styles.nav}>
            <Link href="/products" className={styles.navLink}>Shop</Link>
            <Link href="/wigs" className={styles.navLink}>Rent a Wig</Link>
            <Link href="/products?category=bundles" className={styles.navLink}>Wholesale</Link>
            <Link href="/track" className={styles.navLink}>Track Order</Link>
          </nav>

          {/* Actions */}
          <div className={styles.actions}>
            <Link href="/cart" className={styles.iconBtn} aria-label="Cart">
              <ShoppingBag size={20} />
              {mounted && count > 0 && <span className={styles.cartCount}>{count}</span>}
            </Link>

            {user ? (
              <div className={styles.userSection}>
                <span className={styles.greeting}>Hi, {user.name.split(' ')[0]}</span>
                {user.role === 'admin' && (
                  <Link href="/admin" className={styles.dashLink}>Admin</Link>
                )}
                {(user.role === 'seller' || user.role === 'admin') && (
                  <Link href="/dashboard" className={styles.dashLink}>Dashboard</Link>
                )}
                <button className={styles.logoutBtn} onClick={handleLogout}>Logout</button>
              </div>
            ) : (
              <div className={styles.authLinks}>
                <Link href="/login" className={styles.loginLink}>Login</Link>
                <Link href="/register" className={styles.signupBtn}>Sign Up</Link>
              </div>
            )}

            <button className={styles.menuBtn} onClick={() => setOpen(!open)} aria-label="Toggle menu">
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className={styles.mobileMenu}>
            <div className={styles.mobileSearch}>
              <Search size={16} />
              <form onSubmit={handleSearch}>
                <input className={styles.mobileSearchInput} placeholder="Search products…"
                  value={query} onChange={e => setQuery(e.target.value)} />
              </form>
            </div>

            <Link href="/products"                         className={styles.mobileLink} onClick={close}>Shop Hair Products</Link>
            <Link href="/wigs"                             className={styles.mobileLink} onClick={close}>Rent a Wig</Link>
            <Link href="/products?category=bundles"        className={styles.mobileLink} onClick={close}>Wholesale Bundles</Link>
            <Link href="/track"                            className={styles.mobileLink} onClick={close}>Track My Order</Link>

            <div className={styles.mobileDivider} />

            {user ? (
              <>
                <span style={{ fontSize: '0.8125rem', color: '#6b7280', padding: '0 0.5rem' }}>
                  {user.name} · {user.role}
                </span>
                {user.role === 'admin' && (
                  <Link href="/admin" className={styles.mobileLink} onClick={close}>
                    <LayoutDashboard size={16} /> Admin Panel
                  </Link>
                )}
                {(user.role === 'seller' || user.role === 'admin') && (
                  <Link href="/dashboard" className={styles.mobileLink} onClick={close}>
                    <LayoutDashboard size={16} /> Dashboard
                  </Link>
                )}
                <Link href="/cart" className={styles.mobileLink} onClick={close}>
                  <ShoppingBag size={16} /> Cart {mounted && count > 0 && `(${count})`}
                </Link>
                <button className={styles.mobileLink} onClick={handleLogout}
                  style={{ textAlign: 'left', color: '#ef4444' }}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className={styles.mobileLink} onClick={close}>
                  <User size={16} /> Login
                </Link>
                <Link href="/register" className={styles.mobileSignup} onClick={close}>
                  Create Account
                </Link>
              </>
            )}
          </div>
        )}
      </header>
    </>
  );
}
