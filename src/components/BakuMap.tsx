import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Host } from '../data/hostlyData';
import { getPinLabel, translate, type Lang } from '../data/i18n';
import { IOS_SPRING, TAP_SCALE, HOVER_SCALE, useCanHover } from '../motion';

interface BakuMapProps {
  hosts: Host[];
  lang: Lang;
  highlightedHostId: number | null;
  onSelectHost: (id: number) => void;
}

const COAST_POINTS: [number, number][] = [
  [0, 378],
  [70, 354],
  [130, 334],
  [200, 312],
  [280, 292],
  [360, 276],
  [430, 268],
  [500, 274],
];

function getCoastSvgX(svgY: number): number {
  if (svgY <= COAST_POINTS[0][0]) return COAST_POINTS[0][1];
  const last = COAST_POINTS[COAST_POINTS.length - 1];
  if (svgY >= last[0]) return last[1];
  for (let i = 0; i < COAST_POINTS.length - 1; i++) {
    const [y0, x0] = COAST_POINTS[i];
    const [y1, x1] = COAST_POINTS[i + 1];
    if (svgY >= y0 && svgY <= y1) {
      const ratio = (svgY - y0) / (y1 - y0);
      return x0 + (x1 - x0) * ratio;
    }
  }
  return 290;
}

export function BakuMap({ hosts, lang, highlightedHostId, onSelectHost }: BakuMapProps) {
  const canHover = useCanHover();
  const hoverAnim = canHover ? HOVER_SCALE : undefined;
  const t = (k: string) => translate(lang, k);

  const shellRef = useRef<HTMLDivElement | null>(null);
  const pinRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const [zoom, setZoom] = useState(1);
  const [parallax, setParallax] = useState({ nx: 0, ny: 0 });
  const [pinOffsets, setPinOffsets] = useState<Record<number, { dx: number; dy: number }>>({});

  const layoutMapPins = useCallback(() => {
    const sh = shellRef.current;
    if (!sh) return;

    const W = sh.clientWidth;
    const H = sh.clientHeight;
    if (W < 40 || H < 40) return;

    // Collect overlay boxes (title, zoom controls, hint, legend)
    const shRect = sh.getBoundingClientRect();
    const pad = 10;
    const overlays: { left: number; top: number; right: number; bottom: number }[] = [];
    Array.from(sh.children).forEach((child) => {
      if ((child as HTMLElement).dataset.mapOverlay !== '1') return;
      const r = child.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      overlays.push({
        left: r.left - shRect.left - pad,
        top: r.top - shRect.top - pad,
        right: r.right - shRect.left + pad,
        bottom: r.bottom - shRect.top + pad,
      });
    });

    const svgScale = Math.max(W / 400, H / 500);
    const svgOffX = (W - 400 * svgScale) / 2;
    const svgOffY = (H - 500 * svgScale) / 2;
    const maxLandPxAtY = (py: number) => {
      const svgY = (py - svgOffY) / svgScale;
      const coastX = getCoastSvgX(svgY);
      return svgOffX + coastX * svgScale - 8;
    };

    const edgePadX = 14;
    const edgePadY = 14;
    const gapX = 16;
    const gapY = 14;

    const nodes = hosts.map((h) => {
      const el = pinRefs.current[h.id];
      const bx = (h.coords.x / 100) * W;
      const by = (h.coords.y / 100) * H;
      const w = el?.offsetWidth || 96;
      const hPx = el?.offsetHeight || 26;
      return { id: h.id, bx, by, x: bx, y: by, hw: w / 2, hh: hPx / 2 };
    });

    const clampNode = (n: (typeof nodes)[number]) => {
      const minX = edgePadX + n.hw;
      const maxX = Math.max(minX, Math.min(W - edgePadX - n.hw, maxLandPxAtY(n.y) - n.hw));
      const minY = edgePadY + n.hh;
      const maxY = Math.max(minY, H - edgePadY - n.hh);
      n.x = Math.max(minX, Math.min(maxX, n.x));
      n.y = Math.max(minY, Math.min(maxY, n.y));
    };

    const pushOutOfOverlays = (n: (typeof nodes)[number]) => {
      for (const box of overlays) {
        const left = n.x - n.hw;
        const right = n.x + n.hw;
        const top = n.y - n.hh;
        const bottom = n.y + n.hh;
        if (right > box.left && left < box.right && bottom > box.top && top < box.bottom) {
          const pushLeft = right - box.left;
          const pushRight = box.right - left;
          const pushUp = bottom - box.top;
          const pushDown = box.bottom - top;
          const minPush = Math.min(pushLeft, pushRight, pushUp, pushDown);
          if (minPush === pushLeft) n.x -= pushLeft;
          else if (minPush === pushRight) n.x += pushRight;
          else if (minPush === pushUp) n.y -= pushUp;
          else n.y += pushDown;
        }
      }
    };

    for (let iter = 0; iter < 36; iter++) {
      let moved = false;

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minDx = a.hw + b.hw + gapX;
          const minDy = a.hh + b.hh + gapY;
          const overlapX = minDx - Math.abs(dx);
          const overlapY = minDy - Math.abs(dy);

          if (overlapX > 0 && overlapY > 0) {
            moved = true;
            if (overlapY <= overlapX) {
              const shift = overlapY / 2 + 0.5;
              const dir = dy === 0 ? (i % 2 === 0 ? -1 : 1) : Math.sign(dy);
              a.y -= dir * shift;
              b.y += dir * shift;
            } else {
              const shift = overlapX / 2 + 0.5;
              const dir = dx === 0 ? (i % 2 === 0 ? -1 : 1) : Math.sign(dx);
              a.x -= dir * shift;
              b.x += dir * shift;
            }
          }
        }
      }

      for (const n of nodes) {
        const px = n.x;
        const py = n.y;
        pushOutOfOverlays(n);
        clampNode(n);
        if (Math.abs(n.x - px) > 0.25 || Math.abs(n.y - py) > 0.25) {
          moved = true;
        }
      }

      if (!moved) break;
    }

    const nextOffsets: Record<number, { dx: number; dy: number }> = {};
    for (const n of nodes) {
      nextOffsets[n.id] = { dx: Math.round(n.x - n.bx), dy: Math.round(n.y - n.by) };
    }
    setPinOffsets(nextOffsets);
  }, [hosts]);

  useEffect(() => {
    const id = requestAnimationFrame(layoutMapPins);
    return () => cancelAnimationFrame(id);
  }, [layoutMapPins, lang]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(layoutMapPins, 120);
    };
    window.addEventListener('resize', onResize);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => requestAnimationFrame(layoutMapPins));
    }
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, [layoutMapPins]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const sh = shellRef.current;
    if (!sh) return;
    const r = sh.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    setParallax({ nx, ny });
  };

  const handleMouseLeave = () => setParallax({ nx: 0, ny: 0 });

  const zoomMap = (factor: number) => {
    setZoom((z) => Math.max(0.8, Math.min(1.8, Number((z * factor).toFixed(3)))));
  };

  const resetMapView = () => {
    setZoom(1);
    setParallax({ nx: 0, ny: 0 });
  };

  const invScale = Number((1 / zoom).toFixed(3));

  return (
    <div className="hidden lg:block lg:col-span-5 w-full sticky top-32">
      <div
        id="map-shell"
        ref={shellRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative w-full h-[620px] rounded-2xl overflow-hidden border border-stone-200 shadow-sm map-canvas select-none"
      >
        <motion.div
          id="map-viewport"
          animate={{ scale: zoom }}
          transition={IOS_SPRING}
          className="absolute inset-0 origin-center"
        >
          <motion.div
            id="map-parallax"
            animate={{
              x: parallax.nx * -10,
              y: parallax.ny * -10,
              scale: 1.035,
            }}
            transition={IOS_SPRING}
            className="absolute inset-0 will-change-transform"
          >
            {/* ===== Baku SVG Map ===== */}
            <svg
              id="baku-map"
              className="absolute inset-0 w-full h-full"
              viewBox="0 0 400 500"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <defs>
                <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#0B2018" floodOpacity="0.16" />
                </filter>
              </defs>

              <rect className="m-land" width="400" height="500" />

              <g className="m-block" opacity="0.5">
                <rect x="20" y="22" width="50" height="36" rx="4" />
                <rect x="80" y="20" width="54" height="38" rx="4" />
                <rect x="144" y="24" width="48" height="36" rx="4" />
                <rect x="202" y="20" width="52" height="38" rx="4" />
                <rect x="264" y="24" width="46" height="36" rx="4" />
                <rect x="20" y="76" width="46" height="40" rx="4" />
                <rect x="76" y="74" width="52" height="42" rx="4" />
                <rect x="138" y="78" width="48" height="38" rx="4" />
                <rect x="196" y="74" width="50" height="40" rx="4" />
                <rect x="256" y="78" width="44" height="38" rx="4" />
                <rect x="20" y="132" width="46" height="40" rx="4" />
                <rect x="76" y="130" width="50" height="42" rx="4" />
                <rect x="136" y="134" width="46" height="38" rx="4" />
                <rect x="192" y="130" width="48" height="40" rx="4" />
                <rect x="250" y="134" width="42" height="38" rx="4" />
                <rect x="20" y="188" width="44" height="40" rx="4" />
                <rect x="74" y="186" width="48" height="42" rx="4" />
                <rect x="132" y="190" width="44" height="38" rx="4" />
                <rect x="186" y="186" width="46" height="40" rx="4" />
                <rect x="20" y="244" width="44" height="40" rx="4" />
                <rect x="74" y="242" width="46" height="42" rx="4" />
                <rect x="130" y="246" width="42" height="38" rx="4" />
                <rect x="182" y="242" width="44" height="40" rx="4" />
                <rect x="20" y="300" width="42" height="40" rx="4" />
                <rect x="72" y="298" width="44" height="42" rx="4" />
                <rect x="126" y="302" width="40" height="36" rx="4" />
                <rect x="20" y="356" width="40" height="38" rx="4" />
                <rect x="70" y="354" width="42" height="40" rx="4" />
                <rect x="122" y="358" width="38" height="36" rx="4" />
                <rect x="20" y="410" width="40" height="38" rx="4" />
                <rect x="70" y="408" width="42" height="40" rx="4" />
                <rect x="20" y="462" width="40" height="34" rx="4" />
                <rect x="70" y="460" width="42" height="36" rx="4" />
              </g>

              <path
                className="m-park"
                d="M 150,148 C 182,128 222,134 236,164 C 246,190 230,210 200,212 C 168,214 145,190 150,148 Z"
                opacity="0.72"
              />
              <path
                className="m-park"
                d="M 86,372 C 112,352 148,360 158,388 C 166,412 148,438 118,440 C 88,442 72,410 86,372 Z"
                opacity="0.82"
              />

              <path
                className="m-sea"
                d="M 400,0 C 380,50 360,100 340,160 C 320,220 300,290 285,360 C 275,420 275,470 285,500 L 400,500 Z"
              />
              <path
                className="m-shore"
                d="M 400,0 C 380,50 360,100 340,160 C 320,220 300,290 285,360 C 275,420 275,470 285,500"
                fill="none"
                strokeWidth="10"
                opacity="0.45"
              />
              <path
                className="m-boulevard-edge"
                d="M 400,0 C 380,50 360,100 340,160 C 320,220 300,290 285,360 C 275,420 275,470 285,500"
                fill="none"
                strokeWidth="3.5"
                opacity="0.9"
              />

              <g className="m-ripple" fill="none" strokeWidth="1.2" strokeLinecap="round">
                <path d="M 318,436 q 9,-4 18,0 t 18,0" />
                <path d="M 344,384 q 9,-4 18,0 t 18,0" />
                <path d="M 322,332 q 8,-4 16,0 t 16,0" />
                <path d="M 356,282 q 8,-4 16,0 t 16,0" />
                <path d="M 362,222 q 7,-3 14,0 t 14,0" />
                <path d="M 330,168 q 7,-3 14,0 t 14,0" />
              </g>

              <path
                className="m-park"
                d="M 400,0 C 380,50 360,100 340,160 C 320,220 300,290 285,360 C 275,420 275,470 285,500 L 268,500 C 258,470 258,420 268,360 C 282,290 302,220 322,160 C 342,100 362,50 382,0 Z"
                opacity="0.85"
              />

              <g className="m-road-casing" fill="none" strokeLinecap="round">
                <path d="M 388,76 C 328,158 278,258 258,344 C 248,405 252,455 268,500" strokeWidth="9" />
                <path d="M 30,480 C 110,420 180,378 250,360" strokeWidth="8" />
                <path d="M 90,500 C 90,420 100,340 120,275 C 135,220 160,170 195,130" strokeWidth="8" />
                <path d="M 40,300 C 100,290 160,285 230,280" strokeWidth="7" />
                <path d="M 200,120 C 205,180 210,240 210,300" strokeWidth="7" />
              </g>

              <g className="m-road" fill="none" strokeLinecap="round">
                <path d="M 388,76 C 328,158 278,258 258,344 C 248,405 252,455 268,500" strokeWidth="5.5" />
                <path d="M 30,480 C 110,420 180,378 250,360" strokeWidth="5" />
                <path d="M 90,500 C 90,420 100,340 120,275 C 135,220 160,170 195,130" strokeWidth="5" />
                <path d="M 40,300 C 100,290 160,285 230,280" strokeWidth="4" />
                <path d="M 200,120 C 205,180 210,240 210,300" strokeWidth="4" />
                <path d="M 300,150 C 300,220 290,280 275,330" strokeWidth="3" />
                <path d="M 60,160 C 130,168 200,160 268,180" strokeWidth="2.6" />
                <path d="M 140,60 C 150,140 160,220 175,300" strokeWidth="2.4" />
              </g>

              <g filter="url(#softShadow)">
                <path
                  className="m-old"
                  d="M 155,352 L 212,344 L 220,408 L 168,416 Z"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
              </g>
              <path
                className="m-old-grid"
                d="M 162,362 L 206,356 M 164,376 L 210,370 M 166,390 L 214,384 M 178,350 L 184,412 M 194,347 L 200,409"
                strokeWidth="1"
              />
              <g className="m-old-tower">
                <circle cx="155" cy="352" r="2.4" />
                <circle cx="212" cy="344" r="2.4" />
                <circle cx="220" cy="408" r="2.4" />
                <circle cx="168" cy="416" r="2.4" />
              </g>

              <g transform="translate(112,396)" filter="url(#softShadow)" className="m-ochre">
                <path d="M0,22 L5,-4 L10,22 Z" opacity="0.95" />
                <path d="M11,22 L16,-10 L21,22 Z" opacity="0.82" />
                <path d="M22,22 L27,0 L32,22 Z" opacity="0.95" />
              </g>

              <g fontFamily="Inter, sans-serif">
                <g transform="translate(170,330)">
                  <circle className="m-accent" r="6" />
                  <text y="2.4" textAnchor="middle" fontSize="7" fontWeight="800" fill="#fff">
                    M
                  </text>
                  <text className="m-text" x="10" y="2.6" fontSize="7.5" fontWeight="700">
                    İçərişəhər
                  </text>
                </g>
                <g transform="translate(250,355)">
                  <circle className="m-accent" r="6" />
                  <text y="2.4" textAnchor="middle" fontSize="7" fontWeight="800" fill="#fff">
                    M
                  </text>
                  <text className="m-text" x="10" y="2.6" fontSize="7.5" fontWeight="700">
                    Sahil
                  </text>
                </g>
                <g transform="translate(232,282)">
                  <circle className="m-accent" r="6" />
                  <text y="2.4" textAnchor="middle" fontSize="7" fontWeight="800" fill="#fff">
                    M
                  </text>
                  <text className="m-text" x="10" y="2.6" fontSize="7.5" fontWeight="700">
                    28 May
                  </text>
                </g>
                <g transform="translate(240,190)">
                  <circle className="m-accent" r="6" />
                  <text y="2.4" textAnchor="middle" fontSize="7" fontWeight="800" fill="#fff">
                    M
                  </text>
                  <text className="m-text" x="10" y="2.6" fontSize="7.5" fontWeight="700">
                    Gənclik
                  </text>
                </g>
                <g transform="translate(270,130)">
                  <circle className="m-accent" r="6" />
                  <text y="2.4" textAnchor="middle" fontSize="7" fontWeight="800" fill="#fff">
                    M
                  </text>
                  <text className="m-text" x="10" y="2.6" fontSize="7.5" fontWeight="700">
                    Nərimanov
                  </text>
                </g>
                <g transform="translate(112,290)">
                  <circle className="m-accent" r="6" />
                  <text y="2.4" textAnchor="middle" fontSize="7" fontWeight="800" fill="#fff">
                    M
                  </text>
                  <text className="m-text" x="10" y="2.6" fontSize="7.5" fontWeight="700">
                    Yasamal
                  </text>
                </g>
              </g>

              <text
                className="m-text"
                x="188"
                y="384"
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="800"
                letterSpacing="0.5"
                opacity="0.88"
              >
                İÇƏRİŞƏHƏR
              </text>
              <text className="m-text" x="210" y="472" textAnchor="middle" fontSize="7.5" fontWeight="700" opacity="0.9">
                Dənizkənarı Bulvar
              </text>
              <text className="m-ochre-text" x="128" y="434" textAnchor="middle" fontSize="7.2" fontWeight="700">
                Alov Qüllələri
              </text>
              <text
                className="m-sea-label"
                x="345"
                y="300"
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="800"
                letterSpacing="1.4"
                fontFamily="Inter, sans-serif"
                transform="rotate(-55 345 300)"
              >
                XƏZƏR DƏNİZİ
              </text>

              <g transform="translate(348,182)" opacity="0.88">
                <circle className="m-compass-ring" r="15" fill="none" strokeWidth="1" />
                <path className="m-accent" d="M0,-9 L3.2,3 L0,1.2 L-3.2,3 Z" />
                <text className="m-text" y="24" textAnchor="middle" fontSize="7" fontWeight="800">
                  N
                </text>
              </g>

              <g transform="translate(26,446)" opacity="0.85">
                <path className="m-compass-ring" d="M0,0 H52 M0,-4 V4 M26,-3 V3 M52,-4 V4" strokeWidth="1.2" />
                <text className="m-text-soft" x="26" y="-7" textAnchor="middle" fontSize="6.5" fontWeight="700">
                  2 km
                </text>
              </g>
            </svg>

            {/* Pins Layer */}
            <motion.div
              id="map-pins"
              animate={{ x: parallax.nx * 6, y: parallax.ny * 6 }}
              transition={IOS_SPRING}
              className="absolute inset-0 will-change-transform"
            >
              <AnimatePresence>
                {hosts.map((h, idx) => {
                  const offset = pinOffsets[h.id] || { dx: 0, dy: 0 };
                  const isActive = highlightedHostId === h.id;
                  return (
                    <div
                      key={h.id}
                      ref={(el) => {
                        pinRefs.current[h.id] = el;
                      }}
                      className={`map-pin-anchor ${isActive ? 'is-active' : ''}`}
                      style={
                        {
                          left: `${h.coords.x}%`,
                          top: `${h.coords.y}%`,
                          '--dx': `${offset.dx}px`,
                          '--dy': `${offset.dy}px`,
                          '--pin-scale': invScale,
                        } as React.CSSProperties
                      }
                    >
                      <motion.button
                        type="button"
                        initial={{ opacity: 0, scale: 0.72, y: 8 }}
                        animate={{
                          opacity: 1,
                          scale: isActive ? 1.08 : 1,
                          y: 0,
                        }}
                        exit={{ opacity: 0, scale: 0.72 }}
                        whileHover={canHover ? { scale: 1.08 } : undefined}
                        whileTap={TAP_SCALE}
                        transition={{ ...IOS_SPRING, delay: idx * 0.03 }}
                        onClick={() => onSelectHost(h.id)}
                        className={`map-pin-btn ${h.accepting ? 'pin-pulse' : 'is-off'} ${
                          isActive ? 'is-active' : ''
                        }`}
                        aria-label={`Open ${h.hostName}'s home`}
                      >
                        <span className="map-pin__dot" />
                        <span>
                          {getPinLabel(lang, h.pinLabel)} • {h.hostName}
                        </span>
                      </motion.button>
                    </div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Map UI Overlays (marked with data-map-overlay="1" for collision avoidance) */}
        <div
          data-map-overlay="1"
          className="absolute top-3.5 left-3.5 bg-white/90 backdrop-blur-xl px-3 py-1.5 rounded-lg shadow-sm border border-stone-200 text-xs font-semibold text-ink"
        >
          {t('map.title')}
        </div>

        <div data-map-overlay="1" className="absolute top-3.5 right-3.5 flex flex-col gap-1.5">
          <motion.button
            type="button"
            onClick={() => zoomMap(1.18)}
            whileHover={hoverAnim}
            whileTap={TAP_SCALE}
            transition={IOS_SPRING}
            className="w-8 h-8 rounded-lg bg-white/90 backdrop-blur-xl border border-stone-200 shadow-sm text-ink hover:bg-stone-100 text-lg leading-none font-bold cursor-pointer"
            aria-label="Zoom in"
          >
            +
          </motion.button>
          <motion.button
            type="button"
            onClick={() => zoomMap(0.85)}
            whileHover={hoverAnim}
            whileTap={TAP_SCALE}
            transition={IOS_SPRING}
            className="w-8 h-8 rounded-lg bg-white/90 backdrop-blur-xl border border-stone-200 shadow-sm text-ink hover:bg-stone-100 text-lg leading-none font-bold cursor-pointer"
            aria-label="Zoom out"
          >
            −
          </motion.button>
          <motion.button
            type="button"
            onClick={resetMapView}
            whileHover={hoverAnim}
            whileTap={TAP_SCALE}
            transition={IOS_SPRING}
            className="w-8 h-8 rounded-lg bg-white/90 backdrop-blur-xl border border-stone-200 shadow-sm text-ink hover:bg-stone-100 text-xs font-bold cursor-pointer"
            aria-label="Reset map view"
          >
            ⤢
          </motion.button>
        </div>

        <div
          data-map-overlay="1"
          className="absolute bottom-3.5 left-3.5 bg-white/90 backdrop-blur-xl px-2.5 py-1 rounded-lg border border-stone-200 text-[10px] text-stone-500"
        >
          {t('map.hint')}
        </div>

        <div
          data-map-overlay="1"
          className="absolute bottom-3.5 right-3.5 bg-white/90 backdrop-blur-xl px-3 py-2 rounded-lg border border-stone-200 text-[10px] font-medium text-stone-600 flex flex-col gap-1"
        >
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-pine" /> {t('card.available')}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-stone-400" /> {t('card.occupied')}
          </span>
        </div>
      </div>
    </div>
  );
}
