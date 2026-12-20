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

    let fgColor = '#f4f4f5';
    let cloudColor = '#28282a';
    const syncThemeColors = () => {
      const style = getComputedStyle(canvas);
      fgColor = style.color || '#f4f4f5';
      cloudColor = style.borderTopColor || '#28282a';
    };
    syncThemeColors();

    const themeObserver = new MutationObserver(syncThemeColors);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });

    let animId = 0;
    let width =
      canvas.parentElement?.getBoundingClientRect().width ||
      document.documentElement.clientWidth ||
      360;
    const height = 92;
    const scale = 2;
    const groundY = 92;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth =
        canvas.parentElement?.getBoundingClientRect().width ||
        document.documentElement.clientWidth ||
        window.innerWidth;
      if (nextWidth > 0) width = nextWidth;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = '100%';
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    };

    resize();
    const resizeObserver = new ResizeObserver(() => resize());
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);
    window.addEventListener('resize', resize);

    const getDinoX = () => (width < 500 ? 28 : 64);
    const dinoW = 20 * scale;
    const dinoH = 16 * scale;
    let dinoY = groundY - dinoH;
    let vy = 0;
    let isJumping = false;

    const speed = 2.8;
    let frameTick = 0;

    const obstacles: Obstacle[] = [
      { x: Math.min(width * 0.72, 280), width: 8 * scale, height: 12 * scale, type: 'small' },
    ];

    const clouds = [
      { x: 140, y: 20 },
      { x: 340, y: 14 },
      { x: 640, y: 24 },
      { x: 960, y: 16 },
    ];

    const spawnObstacle = (lastX: number): Obstacle => {
      const gap = width < 500 ? 190 + Math.random() * 120 : 240 + Math.random() * 180;
      const isCluster = Math.random() >= 0.55;
      return isCluster
        ? { x: lastX + gap, width: 14 * scale, height: 12 * scale, type: 'cluster' }
        : { x: lastX + gap, width: 8 * scale, height: 12 * scale, type: 'small' };
    };

    const tick = () => {
      if (width > 0) {
        frameTick++;
        const dinoX = getDinoX();

        const nextObs = obstacles.find((o) => o.x + o.width > dinoX + 4);
        if (nextObs && !isJumping) {
          const distToObs = nextObs.x - (dinoX + dinoW);
          if (distToObs > 0 && distToObs <= 26) {
            vy = -6.5;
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

        for (const c of clouds) {
          c.x -= speed * 0.22;
          if (c.x < -50) c.x = width + 60 + Math.random() * 120;
        }

        ctx.clearRect(0, 0, width, height);

        // Clouds
        ctx.fillStyle = cloudColor;
        for (const c of clouds) {
          ctx.fillRect(Math.round(c.x), c.y, 26, 4);
          ctx.fillRect(Math.round(c.x + 6), c.y - 3, 14, 3);
        }

        // Dino
        const dinoSprite = isJumping
          ? DINO_JUMP
          : Math.floor(frameTick / 8) % 2 === 0
            ? DINO_RUN_1
            : DINO_RUN_2;
        drawSprite(ctx, dinoSprite, dinoX, dinoY, scale, fgColor);

        // Cacti
        for (const obs of obstacles) {
          const obsY = groundY - obs.height;
          const sprite = obs.type === 'cluster' ? CACTUS_CLUSTER : CACTUS_SMALL;
          drawSprite(ctx, sprite, obs.x, obsY, scale, fgColor);
        }
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="border-bg-surface bg-bg-boot relative h-[92px] w-full overflow-hidden border-b select-none">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="text-text-primary border-bg-surface block h-[92px] w-full border-0"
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
      <div className="flex w-full items-center justify-between gap-3 px-4 py-3 text-[11px] sm:px-6 sm:text-xs">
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
            href="mailto:luckymi11lite@gmail.com"
            className="hover:text-text-primary transition-colors"
          >
            Mail
          </a>
          <a
            href="https://github.com/Im-1ucky"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-text-primary transition-colors"
          >
            GitHub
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
