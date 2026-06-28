'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { SlidersHorizontal, Scissors } from 'lucide-react';
import WigCard from '@/components/WigCard';
import { getWigs } from '@/lib/api';
import type { Wig, PaginationMeta } from '@/lib/types';
import s from './page.module.scss';

const CATEGORIES = ['lace-front', 'full-lace', 'headband', 'u-part', 'v-part', 'glueless', 'closure'];
const TEXTURES = ['straight', 'wavy', 'curly', 'kinky', 'deep-wave', 'loose-wave'];
const HAIR_TYPES = ['human', 'synthetic'];

function WigsPageInner() {
  const searchParams = useSearchParams();

  const [wigs, setWigs] = useState<Wig[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [texture, setTexture] = useState('');
  const [hairType, setHairType] = useState('');
  const [availableOnly, setAvailableOnly] = useState(searchParams.get('available') === 'true');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const fetchWigs = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, limit: 12, sort };
      if (category) params.category = category;
      if (texture) params.texture = texture;
      if (hairType) params.hairType = hairType;
      if (availableOnly) params.available = 'true';

      const res = await getWigs(params);
      setWigs(res.data.wigs);
      setPagination(res.data.pagination);
    } catch {
      setWigs([]);
    } finally {
      setLoading(false);
    }
  }, [page, sort, category, texture, hairType, availableOnly]);

  useEffect(() => { fetchWigs(); }, [fetchWigs]);

  const clearFilters = () => {
    setCategory(''); setTexture(''); setHairType('');
    setAvailableOnly(false); setPage(1);
  };

  return (
    <div className={s.page}>
      <div className={s.hero}>
        <h1>Rent a Wig</h1>
        <p>
          Borrow premium wigs for any occasion. Pay a small rental fee, leave a
          refundable deposit, and return when done.
        </p>
      </div>

      <div className={s.topBar}>
        <div>
          {pagination && (
            <span style={{ fontSize: '0.9375rem', color: '#6b7280' }}>
              {pagination.total} wigs available
            </span>
          )}
        </div>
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

      <div className={s.layout}>
        {/* SIDEBAR */}
        <aside className={s.filters}>
          <div className={s.filtersTitle}>
            <span><SlidersHorizontal size={16} style={{ display: 'inline', marginRight: 6 }} />Filters</span>
            <button className={s.clearBtn} onClick={clearFilters}>Clear all</button>
          </div>

          <div className={s.filterGroup}>
            <h4>Availability</h4>
            <label className={s.availabilityToggle}>
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => { setAvailableOnly(e.target.checked); setPage(1); }}
              />
              ✅ Available now only
            </label>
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
        </aside>

        {/* GRID */}
        <div>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
              <div className="spinner" />
            </div>
          ) : (
            <>
              <div className={s.grid}>
                {wigs.length === 0 ? (
                  <div className={s.emptyState}>
                    <Scissors size={48} />
                    <h3>No wigs found</h3>
                    <p>Try adjusting your filters.</p>
                  </div>
                ) : (
                  wigs.map((w) => <WigCard key={w._id} wig={w} />)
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

export default function WigsPage() {
  return (
    <Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner" /></div>}>
      <WigsPageInner />
    </Suspense>
  );
}
