import Image from 'next/image';
import Link from 'next/link';
import { Star, Scissors } from 'lucide-react';
import type { Wig } from '@/lib/types';
import styles from './WigCard.module.scss';

interface Props {
  wig: Wig;
}

export default function WigCard({ wig }: Props) {
  return (
    <div className={styles.card}>
      <Link href={`/wigs/${wig._id}`} className={styles.imageWrap}>
        {wig.images[0] ? (
          <Image
            src={wig.images[0]}
            alt={wig.title}
            fill
            className={styles.image}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className={styles.imagePlaceholder}>
            <Scissors size={32} />
            <span>No image</span>
          </div>
        )}

        <span
          className={`${styles.availabilityBadge} ${
            wig.isAvailable
              ? styles['availabilityBadge--available']
              : styles['availabilityBadge--unavailable']
          }`}
        >
          {wig.isAvailable ? 'Available' : 'Rented Out'}
        </span>

        {wig.hairType === 'human' && (
          <span className={styles.humanBadge}>100% Human</span>
        )}
      </Link>

      <div className={styles.body}>
        <div className={styles.meta}>
          <span className={styles.category}>{wig.category.replace('-', ' ')}</span>
          <span className={styles.stars}>
            <Star size={12} fill="currentColor" />
            <span className={styles.ratingText}>
              {wig.avgRating > 0 ? wig.avgRating.toFixed(1) : '—'}
              {wig.numReviews > 0 && ` (${wig.numReviews})`}
            </span>
          </span>
        </div>

        <Link href={`/wigs/${wig._id}`} className={styles.title}>
          {wig.title}
        </Link>

        <div className={styles.pricing}>
          <div className={styles.rentalRow}>
            <span className={styles.priceAmount}>
              ₦{wig.rentalPricePerDay.toLocaleString()}
            </span>
            <span className={styles.perDay}>/day</span>
          </div>
          <p className={styles.depositRow}>
            Deposit: <strong>₦{wig.depositAmount.toLocaleString()}</strong>
            <span style={{ color: '#9ca3af' }}> (refundable)</span>
          </p>
        </div>
      </div>

      <div className={styles.footer}>
        <Link
          href={`/wigs/${wig._id}`}
          className={`${styles.rentBtn} ${!wig.isAvailable ? styles['rentBtn--disabled'] : ''}`}
          aria-disabled={!wig.isAvailable}
          onClick={!wig.isAvailable ? (e) => e.preventDefault() : undefined}
        >
          {wig.isAvailable ? 'Rent Now' : 'Currently Unavailable'}
        </Link>
      </div>
    </div>
  );
}
