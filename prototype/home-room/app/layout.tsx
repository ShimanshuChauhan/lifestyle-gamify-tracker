// PROTOTYPE - throwaway.
import type { Metadata, Viewport } from 'next';
import { Nunito, Pixelify_Sans } from 'next/font/google';
import './globals.css';

const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito' });
const pixel = Pixelify_Sans({ subsets: ['latin'], variable: '--font-pixel' });

export const metadata: Metadata = { title: 'PROTOTYPE · Room' };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 1, themeColor: '#2b2233' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${nunito.variable} ${pixel.variable}`}>
      <body className="bg-neutral-800 antialiased">{children}</body>
    </html>
  );
}
