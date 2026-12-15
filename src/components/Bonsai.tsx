"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { startGrow } from "./grow";

const SRC = "/img/ui-bonsai-branch.webp";
const RATIO = 622 / 900; // branch image height / width; the painting fills its whole box

// Prototype pattern: branches alternate left/right every ~105px, each partly off-screen.
const PATTERN = [
  { x: -140, w: 300 },
  { x: -155, w: 280 },
  { x: -115, w: 260 },
  { x: -130, w: 250 },
  { x: -155, w: 320 },
  { x: -110, w: 310 },
  { x: -130, w: 280 },
  { x: -150, w: 270 },
  { x: -110, w: 250 },
  { x: -120, w: 300 },
  { x: -150, w: 310 },
  { x: -140, w: 260 },
  { x: -120, w: 270 },
  { x: -115, w: 320 },
];

/** Everything that counts as text (plus the header branches, so edges don't tangle with them):
 *  branches may sit behind paintings, never behind these. */
const TEXT = ".item-name, .item-price, .item-note, .customise, .temp-tag, .temp-toggle, .logo, .tabs, .edge-head";
const MARGIN = 8; // px of clear paper kept around text
const MIN_VISIBLE = 36; // don't bother showing a sliver
const NUDGES = [0, -35, 35, -70, 70, -105, 105];
const PUSHES = [0, 25, 50, 75, 100]; // extra px pushed off-screen

type Placed = { side: "left" | "right"; offset: number; top: number; width: number };
type Rect = { l: number; t: number; r: number; b: number };

const scaleFor = (w: number) => (w > 1400 ? { s: 1, push: 0 } : w > 1100 ? { s: 0.75, push: 0 } : w > 760 ? { s: 0.6, push: 10 } : { s: 0.45, push: 14 });

function layout(page: HTMLElement): Placed[] {
  const pr = page.getBoundingClientRect();
  const W = pr.width;
  const H = page.scrollHeight;
  const text: Rect[] = Array.from(page.querySelectorAll<HTMLElement>(TEXT)).map((el) => {
    const r = el.getBoundingClientRect();
    return { l: r.left - pr.left - MARGIN, t: r.top - pr.top - MARGIN, r: r.right - pr.left + MARGIN, b: r.bottom - pr.top + MARGIN };
  });
  const { s, push } = scaleFor(W);
  const placed: (Placed & Rect)[] = [];

  for (let i = 0; ; i++) {
    const p = PATTERN[i % PATTERN.length];
    const side = i % 2 === 0 ? "left" : "right";
    const baseTop = -30 + Math.floor(i / 2) * 210 + (i % 2) * 125;
    if (baseTop > H) break;
    const width = p.w * s;
    const height = width * RATIO;

    search: for (const extra of PUSHES) {
      const offset = p.x * s - push - extra; // negative = off-screen
      const visible = width + offset;
      if (visible < MIN_VISIBLE) break;
      for (const dy of NUDGES) {
        const top = baseTop + dy;
        if (top + height > H) continue;
        const rect: Rect = side === "left" ? { l: 0, t: top, r: visible, b: top + height } : { l: W - visible, t: top, r: W, b: top + height };
        const hitsText = text.some((t) => rect.l < t.r && rect.r > t.l && rect.t < t.b && rect.b > t.t);
        // keep branches on the same side from piling on top of each other
        const crowded = placed.some((o) => o.side === side && rect.t < o.b - height * 0.45 && rect.b > o.t + height * 0.45);
        if (!hitsText && !crowded) {
          placed.push({ side, offset, top, width, ...rect });
          break search;
        }
      }
    }
  }
  return placed.map(({ side, offset, top, width }) => ({ side, offset, top, width }));
}

/**
 * Pine branches along both side edges, at every screen size. Positions are worked out after
 * layout so a branch never sits behind any text; it's nudged, pushed further off-screen, or dropped.
 */
export function BonsaiEdges() {
  const ref = useRef<HTMLDivElement>(null);
  const [branches, setBranches] = useState<Placed[]>([]);

  useEffect(() => {
    const page = ref.current?.parentElement;
    if (!page) return;
    let frame = 0;
    const run = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setBranches(layout(page)));
    };
    run();
    document.fonts?.ready.then(run);
    const ro = new ResizeObserver(run);
    ro.observe(page);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className="edges" aria-hidden="true">
      {branches.map((b, i) => (
        <img
          key={`${b.side}-${i}-${b.top}`}
          className={`edge edge-${b.side}`}
          src={SRC}
          alt=""
          loading={b.top < 1200 ? "eager" : "lazy"}
          style={{ top: b.top, width: b.width, [b.side]: b.offset }}
        />
      ))}
    </div>
  );
}

/**
 * Two branches growing out of the logo: trunks face it (left one mirrored), placed absolutely
 * around the logo so they never affect layout. On the first visit of a session they are
 * painted in from the trunk outwards (see grow.ts); the logo is visible throughout.
 */
export function HeaderBranches() {
  const left = useRef<HTMLImageElement>(null);
  const right = useRef<HTMLImageElement>(null);

  useEffect(() => {
    startGrow([left.current, right.current]);
  }, []);

  return (
    <>
      <img ref={left} className="edge-head edge-head-left" src="/img/ui-bonsai-head-l.webp" alt="" aria-hidden="true" width={720} height={498} />
      <img ref={right} className="edge-head edge-head-right" src="/img/ui-bonsai-head-r.webp" alt="" aria-hidden="true" width={720} height={498} />
    </>
  );
}
