import type { Metadata } from 'next';
import { DM_Sans, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { AppShell } from '@/components/AppShell';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'ONG PET — Adoções Seguras e Doações Rastreadas',
  description:
    'Plataforma centralizada para gestão de adoções responsáveis, fichas médicas de animais e rastreamento de doações para ONGs de proteção animal.',
  openGraph: {
    title: 'ONG PET — Adoções Seguras e Doações Rastreadas',
    description:
      'Plataforma centralizada para gestão de adoções responsáveis, fichas médicas de animais e rastreamento de doações para ONGs de proteção animal.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-slate-50 text-slate-900 antialiased selection:bg-teal-100 selection:text-teal-950">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
