'use client';

import { useEffect, useRef } from 'react';

// Pixel-art bitmaps (1 = filled pixel, 0 = transparent)
const DINO_RUN_1 = [
  '00000000000111111110',
  '00000000001111111111',
  '00000000001101111111',
  '00000000001111111111',
  '00000000001111110000',
  '00000000001111111110',
  '10000000011111100000',
  '10000000111111111100',
  '11000011111111100100',
  '11111111111111100000',
  '01111111111111000000',
  '00111111111110000000',
  '00011111111100000000',
  '00001110011000000000',
  '00001100000000000000',
  '00001110000000000000',
];

const DINO_RUN_2 = [
  '00000000000111111110',
  '00000000001111111111',
  '00000000001101111111',
  '00000000001111111111',
  '00000000001111110000',
  '00000000001111111110',
  '10000000011111100000',
  '10000000111111111100',
  '11000011111111100100',
  '11111111111111100000',
  '01111111111111000000',
  '00111111111110000000',
  '00011111111100000000',
  '00001100011000000000',
  '00000000011000000000',
  '00000000011100000000',
];

const DINO_JUMP = [
  '00000000000111111110',
  '00000000001111111111',
  '00000000001101111111',
  '00000000001111111111',
  '00000000001111110000',
  '00000000001111111110',
  '10000000011111100000',
  '10000000111111111100',
  '11000011111111100100',
  '11111111111111100000',
  '01111111111111000000',
  '00111111111110000000',
  '00011111111100000000',
  '00001100011000000000',
  '00001110011100000000',
  '00000000000000000000',
];

const CACTUS_SMALL = [
  '00011000',
  '00011000',
  '10011001',
  '10011001',
  '11111001',
  '00011111',
  '00011000',
  '00011000',
  '00011000',
  '00011000',
  '00011000',
  '00011000',
];

const CACTUS_CLUSTER = [
  '00110000011000',
  '00110010011001',
  '10110010011001',
  '11110011111001',
  '00111000011111',
  '00110000011000',
  '00110000011000',
  '00110000011000',
  '00110000011000',
  '00110000011000',
  '00110000011000',
  '00110000011000',
];

interface Obstacle {
  x: number;
  width: number;
  height: number;
  type: 'small' | 'cluster';
}

function drawSprite(
  ctx: CanvasRenderingContext2D,
  sprite: string[],
  x: number,
  y: number,
  scale: number,
  color: string
) {
  ctx.fillStyle = color;
  for (let row = 0; row < sprite.length; row++) {
    const line = sprite[row];
    for (let col = 0; col < line.length; col++) {
      if (line[col] === '1') {
        ctx.fillRect(
          Math.round(x + col * scale),
          Math.round(y + row * scale),
          scale,
          scale
        );
      }
    }
  }
}

function AutoDinoCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let isVisible = true;
    let width = 0;
    const height = 112;
    const scale = 2;
    const groundY = 92;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.parentElement?.clientWidth || window.innerWidth;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    };

    resize();
    window.addEventListener('resize', resize);

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    // Game state (100% autonomous, theme-matched monochrome)
    const dinoX = 64;
    const dinoW = 20 * scale;
    const dinoH = 16 * scale;
    let dinoY = groundY - dinoH;
    let vy = 0;
    let isJumping = false;

    const speed = 2.8;
    let frameTick = 0;

    const obstacles: Obstacle[] = [
      { x: Math.max(420, width * 0.55), width: 8 * scale, height: 12 * scale, type: 'small' },
    ];

    const pebbles = Array.from({ length: 28 }, (_, i) => ({
      x: i * 55,
      w: (i % 3) + 2,
      y: groundY + 4 + (i % 3) * 3,
    }));

    const clouds = [
      { x: 180, y: 20 },
      { x: 480, y: 14 },
      { x: 820, y: 24 },
      { x: 1140, y: 16 },
    ];

    const spawnObstacle = (lastX: number): Obstacle => {
      const gap = 240 + Math.random() * 180;
      const isCluster = Math.random() >= 0.55;
      return isCluster
        ? { x: lastX + gap, width: 14 * scale, height: 12 * scale, type: 'cluster' }
        : { x: lastX + gap, width: 8 * scale, height: 12 * scale, type: 'small' };
    };

    const tick = () => {
      if (isVisible) {
        frameTick++;

        const nextObs = obstacles.find((o) => o.x + o.width > dinoX + 4);
        if (nextObs && !isJumping) {
          const distToObs = nextObs.x - (dinoX + dinoW);
          const triggerDist = 48;
          if (distToObs > 0 && distToObs <= triggerDist) {
            vy = -7.6;
            isJumping = true;
          }
        }

        if (isJumping) {
          dinoY += vy;
          vy += 0.38;
          if (dinoY >= groundY - dinoH) {
            dinoY = groundY - dinoH;
            vy = 0;
            isJumping = false;
          }
        }

        for (const obs of obstacles) {
          obs.x -= speed;
        }
        if (obstacles.length && obstacles[0].x + obstacles[0].width < -20) {
          obstacles.shift();
        }
        const rightmostX = obstacles.length ? obstacles[obstacles.length - 1].x : width * 0.6;
        if (rightmostX < width + 120) {
          obstacles.push(spawnObstacle(Math.max(width, rightmostX)));
        }

        for (const p of pebbles) {
          p.x -= speed;
          if (p.x < -10) p.x = width + Math.random() * 40;
        }
        for (const c of clouds) {
          c.x -= speed * 0.22;
          if (c.x < -50) c.x = width + 60 + Math.random() * 120;
        }

        ctx.clearRect(0, 0, width, height);

        // Clouds (--bg-surface)
        ctx.fillStyle = '#28282a';
        for (const c of clouds) {
          ctx.fillRect(Math.round(c.x), c.y, 26, 4);
          ctx.fillRect(Math.round(c.x + 6), c.y - 3, 14, 3);
        }

        // Ground horizon line & pebbles (--text-muted / --bg-surface)
        ctx.fillStyle = '#52525b';
        ctx.fillRect(0, groundY, width, 1);
        ctx.fillStyle = '#28282a';
        for (const p of pebbles) {
          ctx.fillRect(Math.round(p.x), p.y, p.w, 1);
        }

        // Dino (--text-primary: #f4f4f5)
        const dinoSprite = isJumping
          ? DINO_JUMP
          : Math.floor(frameTick / 8) % 2 === 0
            ? DINO_RUN_1
            : DINO_RUN_2;
        drawSprite(ctx, dinoSprite, dinoX, dinoY, scale, '#f4f4f5');

        // Cacti (--text-primary: #f4f4f5)
        for (const obs of obstacles) {
          const obsY = groundY - obs.height;
          const sprite = obs.type === 'cluster' ? CACTUS_CLUSTER : CACTUS_SMALL;
          drawSprite(ctx, sprite, obs.x, obsY, scale, '#f4f4f5');
        }
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="border-bg-surface bg-bg-boot relative w-full overflow-hidden border-b select-none">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block h-28 w-full"
      />
    </div>
  );
}

interface FooterProps {
  onTriggerScreensaver?: () => void;
}

export default function Footer({ onTriggerScreensaver }: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-bg-surface bg-bg-boot text-text-muted w-full border-t font-mono">
      {/* Looping B&W Autopilot Dino Runner */}
      <AutoDinoCanvas />

      {/* Bottom Terminal Status Strip */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 text-[11px] sm:px-6 sm:text-xs">
        <div className="flex items-center gap-3 whitespace-nowrap">
          <span className="text-text-primary hidden md:inline">lucky@dev:~$</span>
          <span className="hidden md:inline">exit 0</span>
          <span className="text-bg-surface hidden md:inline">|</span>
          <span>© {new Date().getFullYear()} Lucky Reddy</span>
        </div>

        <div className="flex items-center gap-3.5 whitespace-nowrap sm:gap-5">
          {onTriggerScreensaver && (
            <button
              type="button"
              onClick={onTriggerScreensaver}
              className="hover:text-text-primary hidden cursor-pointer transition-colors md:inline-flex"
            >
              [ IDLE_MODE ]
            </button>
          )}
          <a
            href="https://github.com/Im-1ucky"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-text-primary transition-colors"
          >
            GitHub
          </a>
          <a
            href="mailto:your-email@example.com"
            className="hover:text-text-primary transition-colors"
          >
            Mail
          </a>
          <a
            href="/newportfolio/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-text-primary transition-colors"
          >
            Resume
          </a>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll to top"
            className="text-text-primary hover:text-accent cursor-pointer transition-colors"
          >
            <span className="sm:hidden">[↑]</span>
            <span className="hidden sm:inline">[ TOP ↑ ]</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
