'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag, Star, Package } from 'lucide-react';
import type { Product } from '@/lib/types';
import { useCartStore } from '@/lib/store';
import styles from './ProductCard.module.scss';

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const addItem = useCartStore((s) => s.addItem);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (product.stock < 1) return;
    addItem({
      id: product._id,
      title: product.title,
      price: product.price,
      image: product.images[0] || '',
      isWholesale: false,
      stock: product.stock,
      wholesalePrice: product.wholesalePrice,
      minimumWholesaleQty: product.minimumWholesaleQty,
    });
  };

  return (
    <div className={styles.card}>
      <Link href={`/products/${product._id}`} className={styles.imageWrap}>
        {product.images[0] ? (
          <Image
            src={product.images[0]}
            alt={product.title}
            fill
            className={styles.image}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className={styles.imagePlaceholder}>
            <Package size={32} />
            <span>No image</span>
          </div>
        )}

        <div className={styles.badges}>
          {product.wholesalePrice && (
            <span className={styles.badgeWholesale}>Wholesale</span>
          )}
          {product.hairType === 'human' && (
            <span className={styles.badgeHuman}>100% Human</span>
          )}
          {product.stock < 1 && (
            <span className={styles.badgeOutOfStock}>Out of Stock</span>
          )}
        </div>
      </Link>

      <div className={styles.body}>
        <div className={styles.meta}>
          <span className={styles.category}>{product.category.replace('-', ' ')}</span>
          <span className={styles.stars}>
            <Star size={12} fill="currentColor" />
            <span className={styles.ratingText}>
              {product.avgRating > 0 ? product.avgRating.toFixed(1) : '—'}
              {product.numReviews > 0 && ` (${product.numReviews})`}
            </span>
          </span>
        </div>

        <Link href={`/products/${product._id}`} className={styles.title}>
          {product.title}
        </Link>

        <div className={styles.pricing}>
          <span className={styles.price}>₦{product.price.toLocaleString()}</span>
          {product.wholesalePrice && (
            <div className={styles.wholesaleRow}>
              <span className={styles.wholesaleLabel}>Wholesale:</span>
              <span className={styles.wholesalePrice}>
                ₦{product.wholesalePrice.toLocaleString()}
              </span>
              <span className={styles.wholesaleMoq}>
                min {product.minimumWholesaleQty} pcs
              </span>
            </div>
          )}
        </div>
      </div>

      <div className={styles.footer}>
        <button
          className={styles.addBtn}
          onClick={handleAdd}
          disabled={product.stock < 1}
        >
          <ShoppingBag size={16} />
          {product.stock < 1 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
