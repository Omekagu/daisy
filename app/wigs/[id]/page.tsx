'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Star } from 'lucide-react';
import { differenceInDays, addDays, format } from 'date-fns';
import { getWig, createRental, initializePayment } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import type { Wig } from '@/lib/types';
import s from './page.module.scss';

const today = format(new Date(), 'yyyy-MM-dd');
const tomorrow = format(addDays(new Date(), 1), 'yyyy-MM-dd');

export default function WigDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();

  const [wig, setWig] = useState<Wig | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState(0);

  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(tomorrow);
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Lagos');
  const [bookLoading, setBookLoading] = useState(false);
  const [bookError, setBookError] = useState('');

  useEffect(() => {
    getWig(id)
      .then((r) => setWig(r.data))
      .catch(() => router.push('/wigs'))
      .finally(() => setLoading(false));
  }, [id, router]);

  if (loading) {
    return (
      <div className={s.page} style={{ display: 'flex', justifyContent: 'center', padding: '6rem' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!wig) return null;

  const start = new Date(startDate);
  const end = new Date(endDate);
  const totalDays = end > start ? Math.max(1, differenceInDays(end, start)) : 1;
  const rentalFee = wig.rentalPricePerDay * totalDays;
  const total = rentalFee + wig.depositAmount;

  const handleRent = async () => {
    if (!user) { router.push('/login'); return; }
    if (!street || !city) { setBookError('Please fill in delivery address.'); return; }

    setBookError('');
    setBookLoading(true);
    try {
      const rentalRes = await createRental({
        wigId: id,
        startDate,
        endDate,
        deliveryAddress: { street, city, state },
      });

      const paymentRes = await initializePayment({
        type: 'rental',
        id: rentalRes.data._id,
        callbackUrl: `${window.location.origin}/payment/callback`,
      });

      window.location.href = paymentRes.data.authorization_url;
    } catch (err: any) {
      setBookError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setBookLoading(false);
    }
  };

  return (
    <div className={s.page}>
      <div className={s.breadcrumb}>
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/wigs">Wig Rentals</Link>
        <span>/</span>
        <span>{wig.title}</span>
      </div>

      <div className={s.layout} style={{ marginTop: '1.5rem' }}>
        {/* GALLERY */}
        <div className={s.gallery}>
          <div className={s.mainImage}>
            {wig.images[selectedImg] ? (
              <Image src={wig.images[selectedImg]} alt={wig.title} fill className={s.mainImg} priority />
            ) : (
              <div className={s.mainPlaceholder}>💇‍♀️</div>
            )}
          </div>
          {wig.images.length > 1 && (
            <div className={s.thumbRow}>
              {wig.images.map((img, i) => (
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
          <h1 className={s.title}>{wig.title}</h1>

          <span
            className={`${s.availBadge} ${
              wig.isAvailable ? s['availBadge--available'] : s['availBadge--unavailable']
            }`}
          >
            {wig.isAvailable ? '✓ Available for Rental' : '✗ Currently Rented Out'}
          </span>

          <p style={{ fontSize: '0.9375rem', color: '#6b7280' }}>
            Listed by <strong>{wig.owner.name}</strong>
          </p>

          <div className={s.pricingCard}>
            <div className={s.priceRow}>
              <span className={s.rentPrice}>₦{wig.rentalPricePerDay.toLocaleString()}</span>
              <span className={s.perDay}>/ day</span>
            </div>
            <p className={s.depositRow}>
              Refundable deposit: <strong>₦{wig.depositAmount.toLocaleString()}</strong>
            </p>
          </div>

          <div className={s.specs}>
            <div className={s.spec}>
              <span className={s.specLabel}>Category</span>
              <span className={s.specValue}>{wig.category.replace('-', ' ')}</span>
            </div>
            <div className={s.spec}>
              <span className={s.specLabel}>Hair Type</span>
              <span className={s.specValue}>{wig.hairType} hair</span>
            </div>
            <div className={s.spec}>
              <span className={s.specLabel}>Texture</span>
              <span className={s.specValue}>{wig.texture.replace('-', ' ')}</span>
            </div>
            {wig.length && (
              <div className={s.spec}>
                <span className={s.specLabel}>Length</span>
                <span className={s.specValue}>{wig.length}"</span>
              </div>
            )}
            <div className={s.spec}>
              <span className={s.specLabel}>Color</span>
              <span className={s.specValue}>{wig.color}</span>
            </div>
            <div className={s.spec}>
              <span className={s.specLabel}>Rating</span>
              <span className={s.specValue}>
                {wig.avgRating > 0 ? `${wig.avgRating} / 5` : 'No reviews'}
              </span>
            </div>
          </div>

          <p className={s.description}>{wig.description}</p>

          {/* RENTAL FORM */}
          <div className={s.rentalForm}>
            <h3 className={s.rentalTitle}>Book This Wig</h3>

            {bookError && (
              <p style={{ fontSize: '0.875rem', color: '#ef4444' }}>{bookError}</p>
            )}

            <div className={s.dateGrid}>
              <div className={s.field}>
                <label className={s.label}>Start date</label>
                <input
                  type="date"
                  className={s.input}
                  value={startDate}
                  min={today}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className={s.field}>
                <label className={s.label}>End date</label>
                <input
                  type="date"
                  className={s.input}
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>

            <div className={s.field}>
              <label className={s.label}>Delivery street address</label>
              <input
                type="text"
                className={s.input}
                placeholder="12 Allen Avenue, Ikeja"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
              />
            </div>

            <div className={s.dateGrid}>
              <div className={s.field}>
                <label className={s.label}>City</label>
                <input
                  type="text"
                  className={s.input}
                  placeholder="Lagos"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div className={s.field}>
                <label className={s.label}>State</label>
                <input
                  type="text"
                  className={s.input}
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                />
              </div>
            </div>

            <div className={s.summaryBox}>
              <div className={s.summaryRow}>
                <span>Rental fee ({totalDays} day{totalDays !== 1 ? 's' : ''})</span>
                <span>₦{rentalFee.toLocaleString()}</span>
              </div>
              <div className={s.summaryRow}>
                <span>Refundable deposit</span>
                <span>₦{wig.depositAmount.toLocaleString()}</span>
              </div>
              <div className={s.summaryTotal}>
                <span>Total to pay</span>
                <span>₦{total.toLocaleString()}</span>
              </div>
            </div>

            <button
              className={s.rentBtn}
              onClick={handleRent}
              disabled={!wig.isAvailable || bookLoading}
            >
              {bookLoading
                ? 'Processing…'
                : wig.isAvailable
                ? `Pay ₦${total.toLocaleString()} to Book`
                : 'Wig Unavailable'}
            </button>

            {!wig.isAvailable && (
              <p className={s.unavailableNote}>
                This wig is currently rented. Check back later.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* REVIEWS */}
      <div className={s.reviews}>
        <h2 className={s.reviewsTitle}>Reviews</h2>
        {wig.reviews.length === 0 ? (
          <p className={s.noReviews}>No reviews yet for this wig.</p>
        ) : (
          <div className={s.reviewsList}>
            {wig.reviews.map((r, i) => (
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
