import Link from 'next/link';
import styles from './Footer.module.scss';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.grid}>
        <div className={styles.brand}>
          <span className={styles.logo}>Daisy<span>Hairs</span></span>
          <p>
            Nigeria's premier hair marketplace. Buy, sell and rent premium
            human hair wigs and extensions — all in one place.
          </p>
          <div className={styles.socials}>
            <a href="#" className={styles.socialLink} aria-label="Instagram">IG</a>
            <a href="#" className={styles.socialLink} aria-label="Twitter">TW</a>
            <a href="#" className={styles.socialLink} aria-label="Facebook">FB</a>
            <a href="#" className={styles.socialLink} aria-label="WhatsApp">WA</a>
          </div>
        </div>

        <div className={styles.col}>
          <h4>Shop</h4>
          <ul>
            <li><Link href="/products">All Products</Link></li>
            <li><Link href="/products?category=bundles">Bundles</Link></li>
            <li><Link href="/products?category=closure">Closures</Link></li>
            <li><Link href="/products?category=frontal">Frontals</Link></li>
            <li><Link href="/products?category=raw-hair">Raw Hair</Link></li>
          </ul>
        </div>

        <div className={styles.col}>
          <h4>Rental</h4>
          <ul>
            <li><Link href="/wigs">Browse Wigs</Link></li>
            <li><Link href="/wigs?category=lace-front">Lace Front</Link></li>
            <li><Link href="/wigs?category=full-lace">Full Lace</Link></li>
            <li><Link href="/wigs?category=glueless">Glueless</Link></li>
            <li><Link href="/wigs?available=true">Available Now</Link></li>
          </ul>
        </div>

        <div className={styles.col}>
          <h4>Help</h4>
          <ul>
            <li><Link href="/register?role=seller">Become a Seller</Link></li>
            <li><Link href="/dashboard">Seller Dashboard</Link></li>
            <li><Link href="/track">Track Your Order</Link></li>
            <li><a href="mailto:support@daisyhairs.com">Contact Support</a></li>
            <li><a href="#">Shipping Policy</a></li>
            <li><a href="#">Return Policy</a></li>
          </ul>
        </div>
      </div>

      <div className={styles.bottom}>
        <span>© {new Date().getFullYear()} Daisy Hairs. All rights reserved.</span>
        <div className={styles.bottomLinks}>
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Service</a>
          <a href="#">Cookie Policy</a>
        </div>
      </div>
    </footer>
  );
}
