// PROTOTYPE - throwaway.
import type { Metadata, Viewport } from 'next';
import { Caveat, Fraunces, Nunito } from 'next/font/google';
import './globals.css';

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces' });
const caveat = Caveat({ subsets: ['latin'], variable: '--font-caveat' });
const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito' });

export const metadata: Metadata = { title: 'PROTOTYPE · Today & Character' };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 1, themeColor: '#1b1640' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${caveat.variable} ${nunito.variable}`}>
      <body className="font-round bg-neutral-800 antialiased">{children}</body>
    </html>
  );
}
