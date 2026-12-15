"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef } from "react";
import { formatPrice } from "@/data/menu";
import type { Topping, ToppingState } from "@/data/builder";

type Props = {
  topping: Topping;
  state: ToppingState;
  dropTarget: React.RefObject<HTMLElement | null>;
  onAdd: () => void;
  onRemove: () => void;
};

const DRAG_THRESHOLD = 8; // px of movement before a press becomes a drag

/**
 * A topping in the tray. Tap to add/remove, or drag the painting onto the drink — same on
 * touch and mouse. Only the painting moves while dragging (PRD B2). If the page scrolls
 * mid-drag, or it's dropped anywhere but the drink, the dragged painting just disappears.
 */
export default function ToppingTile({ topping, state, dropTarget, onAdd, onRemove }: Props) {
  const drag = useRef<{ id: number; x: number; y: number; ghost: HTMLImageElement | null; size: number } | null>(null);
  // Ignore the click a browser may fire right after a drag ends (time-boxed so it can't eat a later tap).
  const suppressUntil = useRef(0);
  const imgRef = useRef<HTMLImageElement>(null);
  const on = state === "on";
  const off = state === "unavailable";

  const hit = (x: number, y: number) => {
    const r = dropTarget.current?.getBoundingClientRect();
    return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };

  const cancel = () => {
    const d = drag.current;
    drag.current = null;
    if (d?.ghost) {
      d.ghost.remove();
      suppressUntil.current = Date.now() + 350;
    }
    dropTarget.current?.classList.remove("drop-over");
  };

  // Scrolling (wheel, a second finger, momentum) cancels an in-progress drag.
  useEffect(() => {
    const onScroll = () => drag.current?.ghost && cancel();
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll, { capture: true });
      cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (state !== "available" || (e.pointerType === "mouse" && e.button !== 0)) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, ghost: null, size: imgRef.current?.getBoundingClientRect().width ?? 80 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.ghost) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < DRAG_THRESHOLD) return;
      const g = document.createElement("img");
      g.src = imgRef.current?.currentSrc || imgRef.current?.src || "";
      g.alt = "";
      g.className = "drag-ghost";
      g.style.width = g.style.height = `${d.size}px`;
      document.body.appendChild(g);
      d.ghost = g;
    }
    d.ghost.style.transform = `translate(${e.clientX - d.size / 2}px, ${e.clientY - d.size / 2}px)`;
    dropTarget.current?.classList.toggle("drop-over", hit(e.clientX, e.clientY));
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dropped = !!d.ghost && hit(e.clientX, e.clientY);
    cancel();
    if (dropped) onAdd();
  };

  return (
    <div className="tile-wrap">
      <button
        type="button"
        className={`tile${off ? " off" : ""}`}
        aria-disabled={off}
        aria-pressed={on}
        aria-label={`${topping.name}, ${formatPrice(topping.price)}${on ? ", added" : off ? ", unavailable" : ""}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={cancel}
        onClick={() => {
          if (Date.now() < suppressUntil.current) return;
          if (on) onRemove();
          else if (!off) onAdd();
        }}
      >
        <span className="tile-pic">
          <img ref={imgRef} src={`/img/${topping.image}.webp`} alt="" draggable={false} style={{ width: `${92 * topping.scale}%`, height: `${92 * topping.scale}%` }} />
        </span>
        <span key={on ? "on" : "off"} className={`tile-name${on ? " brush green" : ""}`}>
          {topping.name}
        </span>
        <span className="tile-price">{formatPrice(topping.price)}</span>
      </button>
      {on && (
        <button type="button" className="tile-x" aria-label={`Remove ${topping.name.toLowerCase()}`} onClick={onRemove}>
          <img src="/img/ui-dismiss.webp" alt="" />
        </button>
      )}
    </div>
  );
}
