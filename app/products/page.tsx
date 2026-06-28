'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { SlidersHorizontal, Search, Package } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { getProducts } from '@/lib/api';
import type { Product, PaginationMeta } from '@/lib/types';
import s from './page.module.scss';

const CATEGORIES = ['raw-hair', 'bundles', 'closure', 'frontal', 'tape-in', 'clip-in', 'wig', 'other'];
const TEXTURES = ['straight', 'wavy', 'curly', 'kinky', 'deep-wave', 'loose-wave'];
const HAIR_TYPES = ['human', 'synthetic'];

function ProductsPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [texture, setTexture] = useState(searchParams.get('texture') || '');
  const [hairType, setHairType] = useState(searchParams.get('hairType') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(Number(searchParams.get('page') || 1));

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, limit: 12, sort };
      if (q) params.q = q;
      if (category) params.category = category;
      if (texture) params.texture = texture;
      if (hairType) params.hairType = hairType;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;

      const res = await getProducts(params);
      setProducts(res.data.products);
      setPagination(res.data.pagination);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [page, sort, q, category, texture, hairType, minPrice, maxPrice]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const clearFilters = () => {
    setQ(''); setCategory(''); setTexture('');
    setHairType(''); setMinPrice(''); setMaxPrice('');
    setPage(1);
  };

  return (
    <div className={s.page}>
      <div className={s.topBar}>
        <div>
          <h1 className={s.pageTitle}>Hair Products</h1>
          {pagination && (
            <p className={s.resultCount}>{pagination.total} products found</p>
          )}
        </div>
        <div className={s.sortWrap}>
          <span className={s.sortLabel}>Sort by:</span>
          <select
            className={s.sortSelect}
            value={sort}
            onChange={(e) => { setSort(e.target.value); setPage(1); }}
          >
            <option value="newest">Newest First</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="top-rated">Top Rated</option>
          </select>
        </div>
      </div>

      <div className={s.layout}>
        {/* SIDEBAR */}
        <aside className={s.filters}>
          <div className={s.filtersTitle}>
            <span><SlidersHorizontal size={16} style={{ display: 'inline', marginRight: 6 }} />Filters</span>
            <button className={s.clearBtn} onClick={clearFilters}>Clear all</button>
          </div>

          <div className={s.filterGroup}>
            <h4>Search</h4>
            <input
              type="text"
              className={s.searchInput}
              placeholder="Search products…"
              value={q}
              onChange={(e) => { setQ(e.target.value); setPage(1); }}
            />
          </div>

          <div className={s.filterGroup}>
            <h4>Category</h4>
            <div className={s.filterOptions}>
              {CATEGORIES.map((cat) => (
                <label key={cat} className={s.filterOption}>
                  <input
                    type="checkbox"
                    checked={category === cat}
                    onChange={() => { setCategory(category === cat ? '' : cat); setPage(1); }}
                  />
                  {cat.replace('-', ' ')}
                </label>
              ))}
            </div>
          </div>

          <div className={s.filterGroup}>
            <h4>Hair Type</h4>
            <div className={s.filterOptions}>
              {HAIR_TYPES.map((ht) => (
                <label key={ht} className={s.filterOption}>
                  <input
                    type="checkbox"
                    checked={hairType === ht}
                    onChange={() => { setHairType(hairType === ht ? '' : ht); setPage(1); }}
                  />
                  {ht.charAt(0).toUpperCase() + ht.slice(1)} Hair
                </label>
              ))}
            </div>
          </div>

          <div className={s.filterGroup}>
            <h4>Texture</h4>
            <div className={s.filterOptions}>
              {TEXTURES.map((tx) => (
                <label key={tx} className={s.filterOption}>
                  <input
                    type="checkbox"
                    checked={texture === tx}
                    onChange={() => { setTexture(texture === tx ? '' : tx); setPage(1); }}
                  />
                  {tx.replace('-', ' ')}
                </label>
              ))}
            </div>
          </div>

          <div className={s.filterGroup}>
            <h4>Price (₦)</h4>
            <div className={s.priceRow}>
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
              <span>–</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
            <button className={s.applyBtn} onClick={() => { setPage(1); fetchProducts(); }}>
              Apply
            </button>
          </div>
        </aside>

        {/* PRODUCTS */}
        <div>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
              <div className="spinner" />
            </div>
          ) : (
            <>
              <div className={s.grid}>
                {products.length === 0 ? (
                  <div className={s.emptyState}>
                    <Package size={48} />
                    <h3>No products found</h3>
                    <p>Try adjusting your filters or search term.</p>
                  </div>
                ) : (
                  products.map((p) => <ProductCard key={p._id} product={p} />)
                )}
              </div>

              {pagination && pagination.pages > 1 && (
                <div className={s.pagination}>
                  <button
                    className={s.pageBtn}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    ‹
                  </button>
                  {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      className={`${s.pageBtn} ${n === page ? s['pageBtn--active'] : ''}`}
                      onClick={() => setPage(n)}
                    >
                      {n}
                    </button>
                  ))}
                  <button
                    className={s.pageBtn}
                    onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                    disabled={page === pagination.pages}
                  >
                    ›
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner" /></div>}>
      <ProductsPageInner />
    </Suspense>
  );
}
