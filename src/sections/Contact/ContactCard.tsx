'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { Environment, OrbitControls, useGLTF, Center } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import ContactTip from './ContactTip';
import { BASE_PATH } from '@/lib/path';

type TipState = {
  visible: boolean;
  text: string;
  x?: number;
  y?: number;
};

const PLANE_LINKS: Record<string, { label: string; href: string }> = {
  Plane002: {
    label: 'Open GitHub',
    href: 'https://github.com/Im-1ucky',
  },
  Plane003: {
    label: 'Open Mail',
    href: 'mailto:luckymi11lite@gmail.com',
  },
  Plane004: {
    label: 'Open LinkedIn',
    href: 'https://www.linkedin.com/in/lucky-reddy-535811391',
  },
};

interface ContactCardProps {
  visible: boolean;
}

const CAM_Z = 7.2;
const CAM_FOV = 36;
const MAX_CARD_SCALE = 2.5;
const AUTO_ROTATE_RESUME_MS = 2500;

function CardModel({
  flipped,
  resetToken,
  autoRotate,
  controlsRef,
  resetRef,
  onTip,
}: {
  flipped: boolean;
  resetToken: number;
  autoRotate: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  resetRef: React.MutableRefObject<boolean>;
  onTip: (tip: TipState) => void;
}) {
  const { scene } = useGLTF(`${BASE_PATH}/card.glb`);
  const { viewport } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const defaultCamPos = useRef(new THREE.Vector3(0, 0, CAM_Z));
  const defaultTarget = useRef(new THREE.Vector3(0, 0, 0));

  const cardScale = Math.min(
    MAX_CARD_SCALE,
    viewport.width * 0.45,
    viewport.height * 0.53
  );

  useEffect(() => {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.name in PLANE_LINKS) {
        obj.material = new THREE.MeshBasicMaterial({
          transparent: true,
          opacity: 0,
          depthWrite: false,
          side: THREE.FrontSide,
        });
      }
    });
  }, [scene]);

  useEffect(() => {
    if (resetToken > 0) {
      resetRef.current = true;
    }
  }, [resetToken, resetRef]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const t = Math.min(delta * 6, 1);
    const targetY = flipped ? Math.PI : 0;

    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetY,
      t
    );

    if (resetRef.current) {
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        0,
        t
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        0,
        t
      );

      state.camera.position.lerp(defaultCamPos.current, t);
      controlsRef.current?.target.lerp(defaultTarget.current, t);
      controlsRef.current?.update();

      if (
        state.camera.position.distanceTo(defaultCamPos.current) < 0.01 &&
        (controlsRef.current?.target.distanceTo(defaultTarget.current) ?? 0) < 0.01 &&
        Math.abs(groupRef.current.rotation.y - targetY) < 0.01 &&
        Math.abs(groupRef.current.rotation.x) < 0.01 &&
        Math.abs(groupRef.current.rotation.z) < 0.01
      ) {
        state.camera.position.copy(defaultCamPos.current);
        controlsRef.current?.target.copy(defaultTarget.current);
        groupRef.current.rotation.set(0, targetY, 0);
        controlsRef.current?.update();
        resetRef.current = false;
      }
    }

    if (autoRotate && !resetRef.current && controlsRef.current) {
      const polar = controlsRef.current.getPolarAngle();
      const targetPolar = Math.PI / 2;
      if (Math.abs(polar - targetPolar) > 0.002) {
        controlsRef.current.setPolarAngle(
          THREE.MathUtils.lerp(polar, targetPolar, Math.min(delta * 3, 1))
        );
        controlsRef.current.update();
      }
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    const link = PLANE_LINKS[e.object.name];
    if (!link) return;
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    onTip({ visible: true, text: link.label, x: e.clientX, y: e.clientY });
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    const link = PLANE_LINKS[e.object.name];
    if (!link) return;
    e.stopPropagation();
    onTip({ visible: true, text: link.label, x: e.clientX, y: e.clientY });
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    if (!(e.object.name in PLANE_LINKS)) return;
    e.stopPropagation();
    document.body.style.cursor = 'auto';
    onTip({ visible: false, text: '' });
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    const link = PLANE_LINKS[e.object.name];
    if (!link) return;
    e.stopPropagation();
    if (link.href.startsWith('http')) {
      window.open(link.href, '_blank', 'noreferrer');
    } else {
      window.location.href = link.href;
    }
  };

  return (
    <group ref={groupRef}>
      <Center>
        <primitive
          object={scene}
          scale={cardScale}
          rotation={[0, Math.PI / 2, 0]}
          onPointerOver={handlePointerOver}
          onPointerMove={handlePointerMove}
          onPointerOut={handlePointerOut}
          onClick={handleClick}
        />
      </Center>
    </group>
  );
}

export default function ContactCard({ visible }: ContactCardProps) {
  const [flipped, setFlipped] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [tip, setTip] = useState<TipState>({ visible: false, text: '' });
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sent'>('idle');

  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const resetRef = useRef(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pauseAndScheduleResume = () => {
    setAutoRotate(false);
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      setAutoRotate(true);
    }, AUTO_ROTATE_RESUME_MS);
  };

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;

    const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\n\n${message}`);
    window.location.href = `mailto:luckymi11lite@gmail.com?subject=${subject}&body=${body}`;
    setStatus('sent');
    setTimeout(() => setStatus('idle'), 3000);
  };

  return (
    <>
      <ContactTip {...tip} />

      <div
        className={`relative z-20 grid max-h-[1120px] w-full grid-cols-1 items-center gap-5 px-6 py-4 lg:py-10 transition-all duration-500 lg:grid-cols-2 lg:gap-14 lg:px-14 ${visible
          ? 'pointer-events-auto translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-6 opacity-0'
          }`}
      >
        {/* Left: 3D Business Card */}
        <div className="flex flex-col items-center justify-center">
          <div
            className="relative h-[340px] w-full cursor-grab active:cursor-grabbing sm:h-[440px] lg:h-[580px]"
            onDoubleClick={() => {
              setFlipped((f) => !f);
              setResetToken((n) => n + 1);
              setTip({ visible: false, text: '' });
              pauseAndScheduleResume();
            }}
            onPointerLeave={() => {
              document.body.style.cursor = 'auto';
              setTip({ visible: false, text: '' });
            }}
            title="Drag to rotate · Double-click to flip & reset"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-6 rounded-full bg-accent/15 blur-3xl"
            />

            <Canvas
              camera={{ position: [0, 0, CAM_Z], fov: CAM_FOV }}
              dpr={[1, 2]}
              gl={{ antialias: true, alpha: true }}
              style={{ touchAction: 'pan-y' }}
            >
              <ambientLight intensity={1.1} />
              <directionalLight position={[4, 6, 5]} intensity={1.4} />
              <directionalLight position={[-4, -3, -4]} intensity={0.6} />

              <Suspense fallback={null}>
                <CardModel
                  flipped={flipped}
                  resetToken={resetToken}
                  autoRotate={autoRotate && visible}
                  controlsRef={controlsRef}
                  resetRef={resetRef}
                  onTip={setTip}
                />
                <Environment preset="city" />
              </Suspense>

              <OrbitControls
                ref={controlsRef}
                enableZoom={false}
                enablePan={false}
                enableDamping
                dampingFactor={0.05}
                autoRotate={autoRotate && visible}
                autoRotateSpeed={-0.8}
                minPolarAngle={Math.PI / 4}
                maxPolarAngle={(Math.PI * 3) / 4}
                onStart={() => {
                  resetRef.current = false;
                  setAutoRotate(false);
                  if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
                }}
                onEnd={() => {
                  pauseAndScheduleResume();
                }}
              />
            </Canvas>
          </div>

          <p className="mt-2 font-mono text-[11px] tracking-wide text-text-muted sm:text-xs">
            // Click &amp; drag to rotate, double click to flip &amp; Click links to redirect
          </p>
        </div>

        {/* Right: Contact Form */}
        <div className="w-full max-w-none">
          <h2 className="mb-5 font-mono text-2xl font-bold tracking-tight text-text-primary sm:text-3xl lg:mb-7">
            Send a message.<span className="text-accent">_</span>
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="contact-name"
                className="mb-2 block font-mono text-[11px] uppercase tracking-widest text-text-muted"
              >
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-md border border-text-muted/20 bg-bg-surface px-3.5 py-3 font-mono text-sm text-text-primary placeholder:text-text-muted/50 focus:border-accent/70 focus:outline-none focus:ring-1 focus:ring-accent/40"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-2 block font-mono text-[11px] uppercase tracking-widest text-text-muted"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                required
                rows={7}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="What's on your mind?"
                className="w-full resize-none rounded-md border border-text-muted/20 bg-bg-surface px-3.5 py-3 font-mono text-sm text-text-primary placeholder:text-text-muted/50 focus:border-accent/70 focus:outline-none focus:ring-1 focus:ring-accent/40"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-md bg-accent px-4 py-3 font-mono text-xs font-bold uppercase tracking-widest text-bg-boot transition-opacity hover:opacity-90"
            >
              {status === 'sent' ? 'Opening mail client...' : 'Send Message'}
            </button>

            <a
              href={`${BASE_PATH}/resumes/resume.pdf`}
              download="Lucky_Reddy_Resume.pdf"
              className="block w-full rounded-md border border-text-muted/25 bg-transparent px-4 py-3 text-center font-mono text-xs font-semibold uppercase tracking-widest text-text-primary transition-colors hover:border-accent/60 hover:text-accent"
            >
              Download Resume
            </a>
          </form>
        </div>
      </div>
    </>
  );
}

useGLTF.preload(`${BASE_PATH}/card.glb`);
