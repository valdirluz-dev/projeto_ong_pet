'use client';

import React, { Suspense } from 'react';
import { FeedbackOverlays } from '@/components/FeedbackOverlays';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { OngPetProvider } from '@/context/OngPetContext';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <OngPetProvider>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Suspense fallback={<div className="h-16 bg-white border-b border-slate-200" />}>
          <Header />
        </Suspense>
        <main className="flex-1">
          <Suspense fallback={<div className="max-w-[1200px] mx-auto px-4 py-12 text-sm text-slate-500">Carregando...</div>}>
            {children}
          </Suspense>
        </main>
        <Footer />
        <FeedbackOverlays />
      </div>
    </OngPetProvider>
  );
}
