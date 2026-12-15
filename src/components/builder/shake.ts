/**
 * "Shake and mix" on the order screen's drink painting.
 * Every timing and angle lives here so the motion is easy to tune.
 *
 * Transform-only (no layout shift), via the Web Animations API (element.animate).
 * Skipped entirely when the visitor prefers reduced motion.
 */
import type { Temp } from "@/data/builder";

/** Iced lattes and frappes: lift, shake like a barista, settle. */
export const ICED = {
  liftMs: 220, // 1. lift + enlarge
  shakeMs: 900, // 2. side-to-side tilts (150 ms each: unhurried, to match the café's calm)
  settleMs: 380, // 3. back to rest with a tiny overshoot
  scale: 1.08,
  liftPx: 6, // how far the cup rises while enlarged
  tiltsDeg: [4, -4, 3, -3, 2, -2], // alternating tilts, decaying
  pxPerDeg: 1.5, // matching sideways nudge: 4° → 6 px
  overshootScale: 0.985, // dips just under 1 before resting
};

/** Hot lattes aren't shaken: one slow, gentle sway. */
export const HOT = {
  totalMs: 900,
  swayDeg: 2,
  scale: 1.04,
};

/** Pivot at the bottom centre of the cup (paintings carry ~6% transparent padding). */
export const ORIGIN = "50% 94%";

const t = (scale: number, deg = 0, x = 0, y = 0) =>
  `translate(${x}px, ${y}px) rotate(${deg}deg) scale(${scale})`;

export function icedKeyframes(): { keyframes: Keyframe[]; duration: number } {
  const { liftMs, shakeMs, settleMs, scale, liftPx, tiltsDeg, pxPerDeg, overshootScale } = ICED;
  const duration = liftMs + shakeMs + settleMs;
  const at = (ms: number) => ms / duration;

  const keyframes: Keyframe[] = [
    { offset: 0, transform: t(1), easing: "ease-out" },
    { offset: at(liftMs), transform: t(scale, 0, 0, -liftPx), easing: "ease-in-out" },
  ];
  const step = shakeMs / tiltsDeg.length;
  tiltsDeg.forEach((deg, i) => {
    keyframes.push({
      offset: at(liftMs + step * (i + 1)),
      transform: t(scale, deg, deg * pxPerDeg, -liftPx),
      easing: i === tiltsDeg.length - 1 ? "cubic-bezier(0.2, 0.8, 0.3, 1)" : "ease-in-out",
    });
  });
  keyframes.push(
    { offset: at(liftMs + shakeMs + settleMs * 0.6), transform: t(overshootScale), easing: "ease-out" },
    { offset: 1, transform: t(1) },
  );
  return { keyframes, duration };
}

export function hotKeyframes(): { keyframes: Keyframe[]; duration: number } {
  const { totalMs, swayDeg, scale } = HOT;
  return {
    duration: totalMs,
    keyframes: [
      { offset: 0, transform: t(1), easing: "ease-in-out" },
      { offset: 0.3, transform: t((1 + scale) / 2, swayDeg), easing: "ease-in-out" },
      { offset: 0.7, transform: t(scale, -swayDeg), easing: "ease-in-out" },
      { offset: 1, transform: t(1) },
    ],
  };
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

/**
 * Play the animation once on `el`. Returns the Animation (so callers can cancel it),
 * or null when skipped (reduced motion, no element, or no Web Animations support).
 */
export function playShake(el: HTMLElement | null, temp: Temp): Animation | null {
  if (!el || typeof el.animate !== "function" || prefersReducedMotion()) return null;
  const { keyframes, duration } = temp === "hot" ? hotKeyframes() : icedKeyframes();

  el.style.transformOrigin = ORIGIN;
  el.style.willChange = "transform"; // only while animating
  const anim = el.animate(keyframes, { duration, iterations: 1, fill: "none" });
  const done = () => {
    el.style.willChange = "";
  };
  anim.addEventListener?.("finish", done);
  anim.addEventListener?.("cancel", done);
  return anim;
}
