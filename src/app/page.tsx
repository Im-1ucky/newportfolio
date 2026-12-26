import { Suspense } from 'react';
import Navbar from '@/components/Navbar/Navbar';
import { PortfolioSections } from '@/components/PortfolioSections';
import Footer from '@/components/Footer';

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="flex min-h-[calc(100vh-3rem)] flex-col justify-between bg-bg-primary text-text-primary">
        <Suspense
          fallback={
            <div className="py-20 text-center font-mono text-xs text-text-muted">
              [LOADING PORTFOLIO...]
            </div>
          }
        >
          <PortfolioSections />
        </Suspense>
        {/*<Footer />*/}
      </main>
    </>
  );
}
