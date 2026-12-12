'use client';

import { useState } from 'react';
import BootLoader from '@/components/loader/BootLoader';
import IdleScreensaver from '@/components/loader/IdleScreensaver';

export default function Home() {
  const [testIdle, setTestIdle] = useState(false);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#1c1c1e] p-6 text-[#f4f4f5]">
      <BootLoader />
      <IdleScreensaver forceOpen={testIdle} onClose={() => setTestIdle(false)} />

      <h1 className="font-mono text-2xl font-bold tracking-tight sm:text-4xl">
        LUCKY // PORTFOLIO
      </h1>

      <div className="flex flex-wrap gap-3 font-mono text-xs">
        <button
          onClick={() => {
            sessionStorage.removeItem('lucky_boot_done');
            window.location.reload();
          }}
          className="cursor-pointer rounded border border-zinc-700 bg-[#28282a] px-4 py-2 hover:border-[#22c55e] hover:text-[#22c55e]"
        >
          Replay CRT Boot
        </button>

        <button
          onClick={() => setTestIdle(true)}
          className="cursor-pointer rounded border border-zinc-700 bg-[#28282a] px-4 py-2 hover:border-[#22c55e] hover:text-[#22c55e]"
        >
          Test DVD Screensaver
        </button>
      </div>
    </main>
  );
}
