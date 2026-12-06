import type { Metadata, Viewport } from 'next';
import { Fraunces, Lilita_One, Nunito } from 'next/font/google';
import './globals.css';

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces' });
const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito' });
const lilita = Lilita_One({ weight: '400', subsets: ['latin'], variable: '--font-game' });

export const metadata: Metadata = {
  title: 'Questline',
  description: 'A personal habit tracker wrapped in a light role-playing game.',
  icons: { icon: '/icon.svg', apple: '/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'Questline', statusBarStyle: 'default' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#14532d',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${nunito.variable} ${lilita.variable}`}>
      <body className="font-round antialiased">{children}</body>
    </html>
  );
}
