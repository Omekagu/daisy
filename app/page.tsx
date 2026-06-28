'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowRight, Leaf, Layers, Sparkles, Crown, Pin, Scissors,
  ShieldCheck, BadgeCheck, Truck, RefreshCcw,
  Search, CreditCard, PackageCheck, ChevronRight,
  Star, Clock, Tag,
} from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import WigCard from '@/components/WigCard';
import { getProducts, getWigs } from '@/lib/api';
import type { Product, Wig } from '@/lib/types';
import s from './page.module.scss';

const CATEGORIES = [
  { slug: 'raw-hair',  label: 'Raw Hair',    Icon: Leaf },
  { slug: 'bundles',   label: 'Bundles',     Icon: Layers },
  { slug: 'closure',   label: 'Closures',    Icon: Sparkles },
  { slug: 'frontal',   label: 'Frontals',    Icon: Crown },
  { slug: 'tape-in',   label: 'Tape-ins',    Icon: Pin },
  { slug: 'clip-in',   label: 'Clip-ins',    Icon: Scissors },
  { slug: 'wig',       label: 'Wigs',        Icon: Star },
  { slug: 'other',     label: 'All',         Icon: ChevronRight },
];

const TRUST_ITEMS = [
  { Icon: ShieldCheck, label: 'Secure Payments',     sub: 'Powered by Paystack' },
  { Icon: BadgeCheck,  label: 'Verified Sellers',    sub: 'Every seller is vetted' },
  { Icon: Truck,       label: 'Nationwide Delivery', sub: '24hr in Lagos, 3-5 days nationwide' },
  { Icon: RefreshCcw,  label: 'Easy Returns',        sub: '7-day return policy' },
];

const HOW_IT_WORKS = [
  { Icon: Search,      step: '01', title: 'Browse & Choose',    desc: 'Filter by texture, length, price and hair type across hundreds of verified listings.' },
  { Icon: CreditCard,  step: '02', title: 'Pay Securely',       desc: 'Checkout with Paystack — safe, instant, trusted by millions across Nigeria.' },
  { Icon: PackageCheck,step: '03', title: 'Receive & Enjoy',    desc: 'Fast delivery to your door. Rentals come with free return pickup in Lagos.' },
];

export default function HomePage() {
  const [products, setProducts]         = useState<Product[]>([]);
  const [featuredWigs, setFeaturedWigs] = useState<Wig[]>([]);

  useEffect(() => {
    getProducts({ limit: 8, sort: 'newest' }).then(r => setProducts(r.data.products)).catch(() => {});
    getWigs({ limit: 4, available: 'true' }).then(r => setFeaturedWigs(r.data.wigs)).catch(() => {});
  }, []);

  return (
    <>
      {/* ── HERO ─────────────────────────────────────────────────────────────── */}
      <section className={s.hero}>
        <div className={s.heroInner}>
          <div className={s.heroText}>
            <div className={s.heroPill}>
              <Tag size={12} />
              Nigeria's #1 Hair Marketplace
            </div>
            <h1 className={s.heroTitle}>
              Premium Hair,<br />
              <span className={s.heroAccent}>Delivered to You</span>
            </h1>
            <p className={s.heroSub}>
              Buy, sell and rent 100% human hair — bundles, wigs, frontals and more.
              Wholesale prices for salons. Free delivery in Lagos.
            </p>
            <div className={s.heroCtas}>
              <Link href="/products" className={s.ctaGold}>
                Shop Now <ArrowRight size={16} />
              </Link>
              <Link href="/wigs" className={s.ctaOutline}>
                Rent a Wig
              </Link>
            </div>
            <div className={s.heroStats}>
              <div className={s.heroStat}><strong>500+</strong><span>Products</span></div>
              <div className={s.heroStatDivider} />
              <div className={s.heroStat}><strong>2k+</strong><span>Customers</span></div>
              <div className={s.heroStatDivider} />
              <div className={s.heroStat}><strong>100%</strong><span>Human Hair</span></div>
              <div className={s.heroStatDivider} />
              <div className={s.heroStat}><strong>24hr</strong><span>Lagos Delivery</span></div>
            </div>
          </div>

          {/* Right panel — promotional cards */}
          <div className={s.heroPanels}>
            <div className={s.heroPanel + ' ' + s.heroPanelMain}>
              <div className={s.heroPanelBadge}><Clock size={12} /> Flash Deal</div>
              <p className={s.heroPanelCat}>Brazilian Straight</p>
              <p className={s.heroPanelTitle}>Bundles from<br /><span>₦18,500</span></p>
              <Link href="/products?category=bundles&sort=price-low" className={s.heroPanelLink}>
                Shop Bundles <ArrowRight size={14} />
              </Link>
            </div>
            <div className={s.heroPanel + ' ' + s.heroPanelSub}>
              <p className={s.heroPanelCat}>Wig Rental</p>
              <p className={s.heroPanelTitle}>From<br /><span>₦5,000/day</span></p>
              <Link href="/wigs" className={s.heroPanelLink}>
                Browse <ArrowRight size={14} />
              </Link>
            </div>
            <div className={s.heroPanel + ' ' + s.heroPanelSub}>
              <p className={s.heroPanelCat}>Wholesale</p>
              <p className={s.heroPanelTitle}>Bulk orders,<br /><span>Best prices</span></p>
              <Link href="/products?category=bundles" className={s.heroPanelLink}>
                Order Bulk <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── CATEGORY STRIP ───────────────────────────────────────────────────── */}
      <section className={s.categoryStrip}>
        <div className={s.categoryInner}>
          {CATEGORIES.map(({ slug, label, Icon }) => (
            <Link key={slug} href={`/products?category=${slug}`} className={s.catItem}>
              <div className={s.catIcon}>
                <Icon size={22} strokeWidth={1.5} />
              </div>
              <span className={s.catLabel}>{label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── NEW ARRIVALS ─────────────────────────────────────────────────────── */}
      {products.length > 0 && (
        <section className={s.section}>
          <div className={s.sectionHead}>
            <div>
              <h2 className={s.sectionTitle}>New Arrivals</h2>
              <p className={s.sectionSub}>Fresh stock just landed</p>
            </div>
            <Link href="/products" className={s.viewAll}>
              View All <ChevronRight size={16} />
            </Link>
          </div>
          <div className={s.productsGrid}>
            {products.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}

      {/* ── PROMO BANNERS ────────────────────────────────────────────────────── */}
      <section className={s.promos}>
        <div className={s.promosInner}>
          <div className={s.promoCard + ' ' + s.promoCardDark}>
            <div>
              <p className={s.promoEye}>Wholesale Programme</p>
              <h3 className={s.promoTitle}>Bulk prices for<br />salons & vendors</h3>
              <p className={s.promoSub}>Order 10+ units of any product and unlock wholesale pricing automatically at checkout.</p>
              <Link href="/products?category=bundles" className={s.promoBtn}>
                See Wholesale Prices <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className={s.promoCard + ' ' + s.promoCardGold}>
            <div>
              <p className={s.promoEye}>Wig Rental Marketplace</p>
              <h3 className={s.promoTitle}>Wear it for a day.<br />Return when done.</h3>
              <p className={s.promoSub}>Choose from lace fronts, full-lace, glueless wigs and more. Deposit fully refundable.</p>
              <Link href="/wigs" className={s.promoBtn}>
                Browse Available Wigs <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── WIG RENTALS GRID ─────────────────────────────────────────────────── */}
      {featuredWigs.length > 0 && (
        <section className={s.section}>
          <div className={s.sectionHead}>
            <div>
              <h2 className={s.sectionTitle}>Available for Rent</h2>
              <p className={s.sectionSub}>Ready to ship today</p>
            </div>
            <Link href="/wigs" className={s.viewAll}>
              All Wigs <ChevronRight size={16} />
            </Link>
          </div>
          <div className={s.wigsGrid}>
            {featuredWigs.map(w => <WigCard key={w._id} wig={w} />)}
          </div>
        </section>
      )}

      {/* ── HOW IT WORKS ─────────────────────────────────────────────────────── */}
      <section className={s.howSection}>
        <div className={s.howInner}>
          <div className={s.sectionHead} style={{ marginBottom: '2.5rem' }}>
            <div>
              <h2 className={s.sectionTitle}>How It Works</h2>
              <p className={s.sectionSub}>Shop in three simple steps</p>
            </div>
          </div>
          <div className={s.stepsGrid}>
            {HOW_IT_WORKS.map(({ Icon, step, title, desc }) => (
              <div key={step} className={s.step}>
                <div className={s.stepIconWrap}>
                  <Icon size={24} strokeWidth={1.5} />
                </div>
                <span className={s.stepNum}>{step}</span>
                <h3 className={s.stepTitle}>{title}</h3>
                <p className={s.stepDesc}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TRUST BAR ────────────────────────────────────────────────────────── */}
      <section className={s.trustBar}>
        <div className={s.trustInner}>
          {TRUST_ITEMS.map(({ Icon, label, sub }) => (
            <div key={label} className={s.trustItem}>
              <div className={s.trustIcon}>
                <Icon size={24} strokeWidth={1.5} />
              </div>
              <div>
                <p className={s.trustLabel}>{label}</p>
                <p className={s.trustSub}>{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── SELLER CTA ───────────────────────────────────────────────────────── */}
      <section className={s.sellerCta}>
        <div className={s.sellerCtaInner}>
          <div>
            <h2 className={s.sellerCtaTitle}>Start selling on DaisyHairs</h2>
            <p className={s.sellerCtaSub}>Join thousands of vendors reaching buyers across Nigeria</p>
          </div>
          <Link href="/register?role=seller" className={s.ctaGold}>
            Become a Seller <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </>
  );
}
