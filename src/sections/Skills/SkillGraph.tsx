'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SkillDomainId } from '@/data/skills';
import type { GraphEdge, GraphNode } from '@/lib/skillGraph';

interface NodePhysics {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface SkillGraphProps {
  width: number;
  height: number;
  nodes: GraphNode[];
  edges: GraphEdge[];
  selectedSkillId: string | null;
  hoveredSkillId: string | null;
  activeDomain: SkillDomainId | 'all';
  onSelectSkill: (id: string) => void;
  onClearSelection: () => void;
  onSelectDomain: (domain: SkillDomainId) => void;
  onHoverSkill: (id: string | null) => void;
  children?: React.ReactNode;
}

const MIN_SCALE = 0.6;
const MAX_SCALE = 2.5;

export function SkillGraph({
  width,
  height,
  nodes,
  edges,
  selectedSkillId,
  hoveredSkillId,
  activeDomain,
  onSelectSkill,
  onClearSelection,
  onSelectDomain,
  onHoverSkill,
  children,
}: SkillGraphProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const worldRef = useRef<SVGGElement | null>(null);

  const draggingRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);

  const panningRef = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const getPointers = () => {
    if (!pointersRef.current) {
      pointersRef.current = new Map();
    }
    return pointersRef.current;
  };

  const pinchRef = useRef<{
    startDist: number;
    startScale: number;
    startMid: { x: number; y: number };
    startView: { x: number; y: number };
  } | null>(null);

  const suppressClickRef = useRef(false);

  const [view, setView] = useState({ scale: 1, x: 0, y: 0 });
  const viewRef = useRef(view);
  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  const clampView = useCallback(
    (x: number, y: number, scale: number) => {
      const scaledW = width * scale;
      const scaledH = height * scale;
      const marginX = Math.min(200, width * 0.25);
      const marginY = Math.min(150, height * 0.25);

      return {
        scale,
        x: Math.max(marginX - scaledW, Math.min(width - marginX, x)),
        y: Math.max(marginY - scaledH, Math.min(height - marginY, y)),
      };
    },
    [width, height]
  );

  const physicsRef = useRef<Record<string, NodePhysics>>({});
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>(() => {
    const initial: Record<string, { x: number; y: number }> = {};
    for (const node of nodes) {
      initial[node.id] = { x: node.homeX, y: node.homeY };
    }
    return initial;
  });

  // Initialize / sync home positions
  useEffect(() => {
    const next: Record<string, NodePhysics> = {};
    const snap: Record<string, { x: number; y: number }> = {};
    for (const node of nodes) {
      const existing = physicsRef.current[node.id] ?? {
        x: node.homeX,
        y: node.homeY,
        vx: 0,
        vy: 0,
      };
      next[node.id] = existing;
      snap[node.id] = { x: existing.x, y: existing.y };
    }
    physicsRef.current = next;
    setPositions(snap);
  }, [nodes]);

  const adjacency = useMemo(() => {
    const map: Record<string, Set<string>> = {};
    for (const e of edges) {
      (map[e.source] ??= new Set()).add(e.target);
      (map[e.target] ??= new Set()).add(e.source);
    }
    return map;
  }, [edges]);

  // Spring-back + connected neighbour tug loop
  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const state = physicsRef.current;
      const draggedId = draggingRef.current?.id ?? null;
      let anyMoving = false;

      for (const node of nodes) {
        const p = state[node.id];
        if (!p || node.id === draggedId) continue;

        let fx = (node.homeX - p.x) * 0.085;
        let fy = (node.homeY - p.y) * 0.085;

        if (draggedId && adjacency[node.id]?.has(draggedId)) {
          const dp = state[draggedId];
          const draggedNode = nodes.find((n) => n.id === draggedId);
          if (dp && draggedNode) {
            fx += (dp.x - draggedNode.homeX) * 0.022;
            fy += (dp.y - draggedNode.homeY) * 0.022;
          }
        }

        p.vx = (p.vx + fx) * 0.78;
        p.vy = (p.vy + fy) * 0.78;
        p.x += p.vx;
        p.y += p.vy;

        if (
          Math.abs(p.vx) > 0.04 ||
          Math.abs(p.vy) > 0.04 ||
          Math.abs(node.homeX - p.x) > 0.25 ||
          Math.abs(node.homeY - p.y) > 0.25
        ) {
          anyMoving = true;
        }
      }

      if (anyMoving || draggedId) {
        const snap: Record<string, { x: number; y: number }> = {};
        for (const node of nodes) {
          const p = state[node.id];
          if (p) snap[node.id] = { x: p.x, y: p.y };
        }
        setPositions(snap);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [nodes, adjacency]);

  const toSvgPoint = (
    clientX: number,
    clientY: number,
    target: SVGGraphicsElement | null = worldRef.current
  ) => {
    const svg = svgRef.current;
    if (!svg || !target) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = target.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const transformed = pt.matrixTransform(ctm.inverse());
    return { x: transformed.x, y: transformed.y };
  };

  // Mouse wheel & laptop trackpad pinch zoom
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const onWheel = (e: WheelEvent) => {
      // Let normal trackpad/mouse scrolling pass through to the page.
      // Trackpad pinch sets ctrlKey; allow zoom only for pinch (or Ctrl/Cmd + wheel).
      if (!e.ctrlKey && !e.metaKey) return;

      e.preventDefault();
      const factor = Math.exp(-e.deltaY * 0.012);
      const cursor = toSvgPoint(e.clientX, e.clientY, svg);

      setView((prev) => {
        const nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, prev.scale * factor));
        const ratio = nextScale / prev.scale;
        return clampView(
          cursor.x - (cursor.x - prev.x) * ratio,
          cursor.y - (cursor.y - prev.y) * ratio,
          nextScale
        );
      });
    };

    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => svg.removeEventListener('wheel', onWheel);
  }, [clampView]);

  const startPinchIfNeeded = () => {
    const pts = Array.from(getPointers().values());
    if (pts.length !== 2) return;

    draggingRef.current = null;
    panningRef.current = null;

    const [a, b] = pts;
    const mid = toSvgPoint((a.x + b.x) / 2, (a.y + b.y) / 2, svgRef.current);
    const currentView = viewRef.current;
    pinchRef.current = {
      startDist: Math.hypot(b.x - a.x, b.y - a.y) || 1,
      startScale: currentView.scale,
      startMid: mid,
      startView: { x: currentView.x, y: currentView.y },
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const pointers = getPointers();
    if (pointers.has(e.pointerId)) {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // Two-finger pinch-to-zoom & pan (mobile / touch)
    if (pointers.size === 2 && pinchRef.current) {
      const [a, b] = Array.from(pointers.values());
      const pinch = pinchRef.current;
      const dist = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const nextScale = Math.max(
        MIN_SCALE,
        Math.min(MAX_SCALE, pinch.startScale * (dist / pinch.startDist))
      );
      const currMid = toSvgPoint((a.x + b.x) / 2, (a.y + b.y) / 2, svgRef.current);
      const ratio = nextScale / pinch.startScale;

      const nextX = currMid.x - (pinch.startMid.x - pinch.startView.x) * ratio;
      const nextY = currMid.y - (pinch.startMid.y - pinch.startView.y) * ratio;
      setView(clampView(nextX, nextY, nextScale));
      suppressClickRef.current = true;
      return;
    }

    if (panningRef.current) {
      const pan = panningRef.current;
      const start = toSvgPoint(pan.startX, pan.startY, svgRef.current);
      const curr = toSvgPoint(e.clientX, e.clientY, svgRef.current);
      if (Math.hypot(e.clientX - pan.startX, e.clientY - pan.startY) > 4) {
        pan.moved = true;
      }
      setView((prev) =>
        clampView(
          pan.originX + (curr.x - start.x),
          pan.originY + (curr.y - start.y),
          prev.scale
        )
      );
      return;
    }

    if (!draggingRef.current) return;
    const { id, startX, startY } = draggingRef.current;
    const p = physicsRef.current[id];
    if (!p) return;

    if (Math.hypot(e.clientX - startX, e.clientY - startY) > 5) {
      draggingRef.current.moved = true;
    }

    const { x, y } = toSvgPoint(e.clientX, e.clientY);
    p.x = Math.max(48, Math.min(width - 48, x));
    p.y = Math.max(36, Math.min(height - 36, y));
    p.vx = 0;
    p.vy = 0;
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    const pointers = getPointers();
    pointers.delete(e.pointerId);
    if (pointers.size < 2) {
      pinchRef.current = null;
    }
    if (draggingRef.current?.moved || panningRef.current?.moved) {
      suppressClickRef.current = true;
    }
    draggingRef.current = null;
    panningRef.current = null;
  };

  const consumeSuppressedClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return true;
    }
    return false;
  };

  const focusId = hoveredSkillId ?? selectedSkillId;
  const focusNeighbors = focusId ? adjacency[focusId] : undefined;

  const visibleNodeIds = useMemo(() => {
    if (activeDomain === 'all') {
      return new Set(nodes.map((n) => n.id));
    }

    const ids = new Set<string>();
    const domainSkillIds = new Set<string>();

    // 1. Keep the active domain hub and its skills
    for (const node of nodes) {
      if (node.domain === activeDomain) {
        ids.add(node.id);
        if (node.kind === 'skill') {
          domainSkillIds.add(node.id);
        }
      }
    }

    // 2. Keep directly related neighbor skills (cross-domain relationships)
    for (const skillId of domainSkillIds) {
      const neighbors = adjacency[skillId];
      if (!neighbors) continue;
      for (const nId of neighbors) {
        ids.add(nId);
      }
    }

    return ids;
  }, [activeDomain, nodes, adjacency]);

  return (
    <div
      className="relative h-[680px] w-full overflow-hidden rounded-md border border-text-muted/20 bg-bg-boot lg:h-full lg:min-h-[620px]"
    >
      {/* Subtle terminal grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.12) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Zoom controls */}
      <div className="absolute top-3 left-3 z-20 flex items-center gap-1 rounded border border-text-muted/20 bg-bg-surface/90 p-1 font-mono text-[11px] backdrop-blur-sm">
        <button
          type="button"
          onClick={() =>
            setView((v) => clampView(v.x, v.y, Math.min(MAX_SCALE, v.scale * 1.2)))
          }
          className="rounded px-1.5 py-0.5 text-text-primary hover:bg-accent/15 hover:text-accent"
          aria-label="Zoom in"
        >
          +
        </button>
        <button
          type="button"
          onClick={() =>
            setView((v) => clampView(v.x, v.y, Math.max(MIN_SCALE, v.scale / 1.2)))
          }
          className="rounded px-1.5 py-0.5 text-text-primary hover:bg-accent/15 hover:text-accent"
          aria-label="Zoom out"
        >
          -
        </button>
        <button
          type="button"
          onClick={() => setView({ scale: 1, x: 0, y: 0 })}
          className="rounded px-1.5 py-0.5 text-text-muted hover:bg-accent/15 hover:text-accent"
        >
          reset
        </button>
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const pointers = getPointers();
          pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

          if (pointers.size === 2) {
            startPinchIfNeeded();
            return;
          }

          panningRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            originX: view.x,
            originY: view.y,
            moved: false,
          };
        }}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onClick={() => {
          if (consumeSuppressedClick()) return;
          onClearSelection();
          if (activeDomain !== 'all') {
            onSelectDomain(activeDomain); // toggles activeDomain back to 'all'
          }
        }}
        className="relative z-10 h-full w-full cursor-grab touch-none select-none active:cursor-grabbing"
      >
        <g ref={worldRef} transform={`translate(${view.x}, ${view.y}) scale(${view.scale})`}>
          {/* Edges */}
          <g>
            {edges.map((edge) => {
              if (!visibleNodeIds.has(edge.source) || !visibleNodeIds.has(edge.target)) {
                return null;
              }
              const a = positions[edge.source];
              const b = positions[edge.target];
              if (!a || !b) return null;
              const isConnectedToFocus =
                focusId != null && (edge.source === focusId || edge.target === focusId);

              return (
                <line
                  key={edge.id}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  className={isConnectedToFocus ? 'stroke-accent' : 'stroke-text-muted'}
                  strokeWidth={isConnectedToFocus ? 1.8 : edge.kind === 'hub' ? 1.1 : 0.8}
                  strokeOpacity={
                    isConnectedToFocus
                      ? 0.9
                      : edge.kind === 'hub'
                        ? 0.45
                        : 0.28
                  }
                />
              );
            })}
          </g>

          {/* Nodes */}
          <g>
            {nodes.map((node) => {
              if (!visibleNodeIds.has(node.id)) return null;
              const p = positions[node.id] ?? { x: node.homeX, y: node.homeY };
              const isDomainMatch = activeDomain === 'all' || activeDomain === node.domain;
              const isFocus = focusId === node.id;
              const isNeighbor = focusNeighbors?.has(node.id) ?? false;

              if (node.kind === 'domain') {
                const pillWidth = Math.max(114, node.label.length * 8.6 + 24);
                return (
                  <g
                    key={node.id}
                    transform={`translate(${p.x}, ${p.y})`}
                    className="cursor-grab active:cursor-grabbing"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      suppressClickRef.current = false;
                      draggingRef.current = {
                        id: node.id,
                        startX: e.clientX,
                        startY: e.clientY,
                        moved: false,
                      };
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (consumeSuppressedClick()) return;
                      onSelectDomain(node.domain);
                    }}
                  >
                    <rect
                      x={-pillWidth / 2}
                      y={-17}
                      width={pillWidth}
                      height={34}
                      rx={6}
                      className="fill-bg-surface"
                      stroke={node.color}
                      strokeWidth={activeDomain === node.domain ? 2 : 1.3}
                      strokeOpacity={activeDomain === node.domain ? 1 : 0.75}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={node.color}
                      className="font-mono text-[12px] font-semibold tracking-wider"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              }

              const radius = isFocus ? 14 : 13;

              const hub = nodes.find((n) => n.id === `domain:${node.domain}`);
              const labelOnLeft = hub ? node.homeX < hub.homeX : false;

              return (
                <g
                  key={node.id}
                  transform={`translate(${p.x}, ${p.y})`}
                  className="cursor-grab active:cursor-grabbing"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    suppressClickRef.current = false;
                    draggingRef.current = {
                      id: node.id,
                      startX: e.clientX,
                      startY: e.clientY,
                      moved: false,
                    };
                  }}
                  onMouseEnter={() => onHoverSkill(node.id)}
                  onMouseLeave={() => onHoverSkill(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (consumeSuppressedClick()) return;
                    if (selectedSkillId === node.id) {
                      onClearSelection();
                    } else {
                      onSelectSkill(node.id);
                    }
                  }}
                >
                  {isFocus && (
                    <circle
                      r={22}
                      className="fill-accent/20 stroke-accent"
                      strokeWidth={1.2}
                      strokeOpacity={0.65}
                    />
                  )}
                  <circle
                    r={radius}
                    className={
                      isFocus
                        ? 'fill-accent stroke-accent'
                        : isNeighbor
                          ? 'fill-bg-surface stroke-accent'
                          : 'fill-bg-surface stroke-text-muted'
                    }
                    stroke={
                      !isFocus && !isNeighbor && isDomainMatch && activeDomain !== 'all'
                        ? node.color
                        : undefined
                    }
                    strokeWidth={isFocus ? 2.6 : 1.8}
                  />
                  <text
                    x={labelOnLeft ? -(radius + 10) : radius + 10}
                    y={4.5}
                    textAnchor={labelOnLeft ? 'end' : 'start'}
                    className={`font-mono text-[13.5px] font-medium ${isFocus ? 'fill-accent' : 'fill-text-primary'
                      }`}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </g>
        </g>
      </svg>

      {children}

      <div className="pointer-events-none absolute bottom-2 left-3 z-10 hidden font-mono text-[10px] text-text-muted/60 sm:block">
        [drag nodes to interact] · [scroll/pinch to zoom]
      </div>
    </div>
  );
}
