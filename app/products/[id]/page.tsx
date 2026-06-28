'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Star, ShoppingBag, Zap } from 'lucide-react';
import { getProduct } from '@/lib/api';
import { useCartStore } from '@/lib/store';
import type { Product } from '@/lib/types';
import s from './page.module.scss';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const addItem = useCartStore((st) => st.addItem);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    getProduct(id)
      .then((r) => setProduct(r.data))
      .catch(() => router.push('/products'))
      .finally(() => setLoading(false));
  }, [id, router]);

  if (loading) {
    return (
      <div className={s.page} style={{ display: 'flex', justifyContent: 'center', padding: '6rem' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!product) return null;

  const isWholesale = product.wholesalePrice && qty >= (product.minimumWholesaleQty || 10);
  const effectivePrice = isWholesale ? product.wholesalePrice! : product.price;

  const handleAddToCart = () => {
    addItem({
      id: product._id,
      title: product.title,
      price: effectivePrice,
      image: product.images[0] || '',
      isWholesale: !!isWholesale,
      stock: product.stock,
      quantity: qty,
    });
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push('/checkout');
  };

  const stockStatus =
    product.stock === 0
      ? { label: 'Out of Stock', cls: s['stockBadge--out'] }
      : product.stock < 5
      ? { label: `Only ${product.stock} left`, cls: s['stockBadge--low'] }
      : { label: `${product.stock} in stock`, cls: s['stockBadge--in'] };

  return (
    <div className={s.page}>
      <div className={s.breadcrumb}>
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/products">Products</Link>
        <span>/</span>
        <span>{product.title}</span>
      </div>

      <div className={s.layout} style={{ marginTop: '1.5rem' }}>
        {/* GALLERY */}
        <div className={s.gallery}>
          <div className={s.mainImage}>
            {product.images[selectedImg] ? (
              <Image
                src={product.images[selectedImg]}
                alt={product.title}
                fill
                className={s.mainImg}
                priority
              />
            ) : (
              <div className={s.mainPlaceholder}>💁‍♀️</div>
            )}
          </div>

          {product.images.length > 1 && (
            <div className={s.thumbRow}>
              {product.images.map((img, i) => (
                <div
                  key={i}
                  className={`${s.thumb} ${i === selectedImg ? s['thumb--active'] : ''}`}
                  onClick={() => setSelectedImg(i)}
                >
                  <Image src={img} alt={`Image ${i + 1}`} width={72} height={80} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* INFO */}
        <div className={s.info}>
          <h1 className={s.title}>{product.title}</h1>

          <div className={s.ratingRow}>
            <span className={s.stars}>
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  size={16}
                  fill={i < Math.round(product.avgRating) ? 'currentColor' : 'none'}
                />
              ))}
            </span>
            <span className={s.ratingText}>
              {product.avgRating > 0 ? `${product.avgRating} / 5` : 'No reviews yet'}
              {product.numReviews > 0 && ` (${product.numReviews} reviews)`}
            </span>
          </div>

          <p className={s.sellerLink}>
            Sold by <Link href="#">{product.seller.name}</Link>
          </p>

          <div className={s.pricing}>
            <span className={s.price}>₦{effectivePrice.toLocaleString()}</span>
            {isWholesale && (
              <p style={{ fontSize: '0.875rem', color: '#a88a20' }}>
                ✓ Wholesale price applied ({qty} units)
              </p>
            )}
            {product.wholesalePrice && !isWholesale && (
              <div className={s.wholesaleBox}>
                <strong>Wholesale available:</strong> ₦{product.wholesalePrice.toLocaleString()}/pc
                for min {product.minimumWholesaleQty} pcs
              </div>
            )}
          </div>

          <div className={s.specs}>
            <div className={s.spec}>
              <span className={s.specLabel}>Category</span>
              <span className={s.specValue}>{product.category.replace('-', ' ')}</span>
            </div>
            <div className={s.spec}>
              <span className={s.specLabel}>Hair Type</span>
              <span className={s.specValue}>{product.hairType} hair</span>
            </div>
            <div className={s.spec}>
              <span className={s.specLabel}>Texture</span>
              <span className={s.specValue}>{product.texture.replace('-', ' ')}</span>
            </div>
            {product.length && (
              <div className={s.spec}>
                <span className={s.specLabel}>Length</span>
                <span className={s.specValue}>{product.length}"</span>
              </div>
            )}
            <div className={s.spec}>
              <span className={s.specLabel}>Color</span>
              <span className={s.specValue}>{product.color}</span>
            </div>
            <div className={s.spec}>
              <span className={s.specLabel}>Availability</span>
              <span className={`${s.stockBadge} ${stockStatus.cls}`}>{stockStatus.label}</span>
            </div>
          </div>

          <p className={s.description}>{product.description}</p>

          {product.stock > 0 && (
            <>
              <div className={s.qtyRow}>
                <span className={s.qtyLabel}>Quantity</span>
                <div className={s.qtyControl}>
                  <button
                    className={s.qtyBtn}
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                  >
                    −
                  </button>
                  <span className={s.qtyVal}>{qty}</span>
                  <button
                    className={s.qtyBtn}
                    onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                    disabled={qty >= product.stock}
                  >
                    +
                  </button>
                </div>
                <span style={{ fontSize: '0.875rem', color: '#9ca3af' }}>
                  Total: ₦{(effectivePrice * qty).toLocaleString()}
                </span>
              </div>

              <div className={s.ctaRow}>
                <button className={s.addBtn} onClick={handleAddToCart}>
                  <ShoppingBag size={18} /> Add to Cart
                </button>
                <button className={s.buyBtn} onClick={handleBuyNow}>
                  <Zap size={18} /> Buy Now
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* REVIEWS */}
      <div className={s.reviews}>
        <h2 className={s.reviewsTitle}>Customer Reviews</h2>
        {product.reviews.length === 0 ? (
          <p className={s.noReviews}>Be the first to review this product.</p>
        ) : (
          <div className={s.reviewsList}>
            {product.reviews.map((r, i) => (
              <div key={i} className={s.review}>
                <div className={s.reviewHeader}>
                  <span className={s.reviewerName}>
                    {typeof r.user === 'object' ? r.user.name : 'Customer'}
                  </span>
                  <span className={s.reviewDate}>
                    {new Date(r.createdAt).toLocaleDateString('en-NG', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                  </span>
                </div>
                <div className={s.reviewStars}>
                  {Array.from({ length: 5 }, (_, j) => (
                    <Star key={j} size={14} fill={j < r.rating ? 'currentColor' : 'none'} />
                  ))}
                </div>
                <p className={s.reviewComment}>{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
