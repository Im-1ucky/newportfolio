import { Suspense } from 'react';
import BootLoader from '@/components/Loader/BootLoader';
import IdleScreen from '@/components/Loader/IdleScreensaver';
import Navbar from '@/components/Navbar/Navbar';
import ProjectsSection from '@/sections/Projects/Projects';
import { Skills } from '@/sections/Skills/Skills';
import Contact from '@/sections/Contact/Contact';
import Footer from '@/components/Footer';

export default function HomePage() {
  return (
    <>
      {/* <BootLoader /> */}
      {/* <IdleScreen /> */}
      <Navbar />
      <main className="flex min-h-[calc(100vh-3rem)] flex-col justify-between bg-bg-primary text-text-primary">
        <Skills />

        <Suspense
          fallback={
            <div className="py-20 text-center font-mono text-xs text-text-muted">
              [LOADING PROJECTS...]
            </div>
          }
        >
          <ProjectsSection />
        </Suspense>

        <Contact />

        <Footer />
      </main>
    </>
  );
}
