import type { Metadata } from 'next';
import Providers from './providers';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import './globals.scss';

export const metadata: Metadata = {
  title: { default: 'Daisy Hairs', template: '%s | Daisy Hairs' },
  description:
    "Nigeria's premier hair marketplace. Buy, sell and rent premium wigs and hair extensions.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Header />
          <main>{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
