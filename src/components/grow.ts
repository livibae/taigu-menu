/**
 * Header bonsai "grow" on first load: each branch is painted in from its trunk (next to the
 * logo) out to its tips. Timings live here and in the matching CSS (search "branch-grow").
 *
 * State is a data attribute on <html>, so CSS can hide/animate before React hydrates:
 *   data-grow="pending"  set by the inline script before first paint: branches hidden
 *   data-grow="play"     images decoded in time: header branches grow (edge branches never animate)
 *   data-grow="done"     not ready within READY_TIMEOUT_MS: branches simply shown
 *   (absent)             already played this session, or reduced motion: shown immediately
 */

export const GROW = {
  durationMs: 2200,
  rightDelayMs: 150, // right branch starts after the left
  readyTimeoutMs: 1500, // give up animating if the images aren't decoded by then
};

export const SESSION_KEY = "taigu-bonsai-grown";

/** Decide on first paint. Pure, so it's unit-testable; inlined into the page by initScript. */
export function shouldGrow(env: { reducedMotion: boolean; seen: boolean }) {
  return !env.reducedMotion && !env.seen;
}

/**
 * Runs inline in <head> before the first paint. Self-contained (no imports): its source is
 * serialised into the page. Marks the session as played as soon as it decides to play.
 */
export function initGrow(key: string) {
  try {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = sessionStorage.getItem(key) === "1";
    if (!reduced && !seen) {
      document.documentElement.setAttribute("data-grow", "pending");
      sessionStorage.setItem(key, "1");
    }
  } catch {
    // storage blocked (private mode etc.): just show the branches
  }
}

export const initScript = `(${initGrow.toString()})(${JSON.stringify(SESSION_KEY)});`;

/**
 * While pending: wait for both header images to decode, then play; if that takes longer than
 * READY_TIMEOUT_MS (or fails), show them without animating. Never touches page content.
 */
export async function startGrow(imgs: (HTMLImageElement | null)[], timeoutMs = GROW.readyTimeoutMs) {
  const root = document.documentElement;
  if (root.getAttribute("data-grow") !== "pending") return;
  const ready = Promise.all(imgs.map((i) => (i ? i.decode() : Promise.reject()))).then(
    () => true,
    () => false,
  );
  const timeout = new Promise<boolean>((r) => setTimeout(() => r(false), timeoutMs));
  const ok = await Promise.race([ready, timeout]);
  root.setAttribute("data-grow", ok ? "play" : "done");
}
