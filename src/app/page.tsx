import Footer from '@/components/Footer';
import Navbar from '@/components/loader/Navbar/Navbar';

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="flex min-h-[calc(100vh-3rem)] flex-col justify-between bg-bg-primary text-text-primary">
        {/* Temporary placeholder while building screens */}
        <div className="flex flex-1 items-center justify-center font-mono text-xs text-text-muted">
          [ MAIN VIEWPORT PLACEHOLDER ]
        </div>

        {/*<Footer />*/}
      </main>
    </>
  );
}
