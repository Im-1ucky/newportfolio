import BootLoader from '@/components/Loader/BootLoader';
import IdleScreen from '@/components/Loader/IdleScreensaver';
import Navbar from '@/components/Navbar/Navbar';
import Contact from '@/sections/Contact/Contact';
import Footer from '@/components/Footer';


export default function HomePage() {
  return (
    <>
      {/*<BootLoader />*/}
      {/*<IdleScreen />*/}
      <Navbar />
      <main className="flex min-h-[calc(100vh-3rem)] flex-col justify-between bg-bg-primary text-text-primary">
        {/* Temporary placeholder while building other sections */}
        <div className="flex min-h-screen items-center justify-center font-mono text-xs text-text-muted">
          [ CONTENT ]
        </div>

        {/*<Contact />*/}

        {/*<Footer />*/}
      </main>
    </>
  );
}
