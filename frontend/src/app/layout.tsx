import type { Metadata } from 'next';
import { AppShell } from '@/components/AppShell';
import './globals.css';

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
    <html lang="pt-BR">
      <body className="bg-slate-50 text-slate-900 antialiased selection:bg-teal-100 selection:text-teal-950">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
