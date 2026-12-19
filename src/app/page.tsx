import BootLoader from '@/components/Loader/BootLoader';
import IdleScreen from '@/components/Loader/IdleScreensaver';
import Navbar from '@/components/Navbar/Navbar';
import Footer from '@/components/Footer';

export default function HomePage() {
  return (
    <>
      {/*<BootLoader />*/}
      {/*<IdleScreen />*/}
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
