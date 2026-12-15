import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GROW, SESSION_KEY, initGrow, initScript, shouldGrow, startGrow } from "./grow";

const root = document.documentElement;
const setReducedMotion = (on: boolean) => {
  window.matchMedia = ((q: string) => ({ matches: on && q.includes("reduce"), media: q })) as unknown as typeof window.matchMedia;
};
const img = (decode: () => Promise<void>) => ({ decode }) as unknown as HTMLImageElement;

beforeEach(() => {
  root.removeAttribute("data-grow");
  sessionStorage.clear();
  setReducedMotion(false);
});
afterEach(() => vi.useRealTimers());

describe("first-paint decision", () => {
  it("plays only on the first visit without reduced motion", () => {
    expect(shouldGrow({ reducedMotion: false, seen: false })).toBe(true);
    expect(shouldGrow({ reducedMotion: false, seen: true })).toBe(false);
    expect(shouldGrow({ reducedMotion: true, seen: false })).toBe(false);
  });

  it("first visit: marks pending and remembers it for the session", () => {
    initGrow(SESSION_KEY);
    expect(root.dataset.grow).toBe("pending");
    expect(sessionStorage.getItem(SESSION_KEY)).toBe("1");
  });

  it("second visit in the same session: no animation", () => {
    initGrow(SESSION_KEY);
    root.removeAttribute("data-grow"); // new page load
    initGrow(SESSION_KEY);
    expect(root.dataset.grow).toBeUndefined();
  });

  it("reduced motion: skipped, branches shown straight away", () => {
    setReducedMotion(true);
    initGrow(SESSION_KEY);
    expect(root.dataset.grow).toBeUndefined();
  });

  it("the inline script is self-contained and does the same", () => {
    new Function(initScript)();
    expect(root.dataset.grow).toBe("pending");
  });
});

describe("waiting for the images", () => {
  it("plays once both images have decoded", async () => {
    root.dataset.grow = "pending";
    await startGrow([img(() => Promise.resolve()), img(() => Promise.resolve())]);
    expect(root.dataset.grow).toBe("play");
  });

  it("shows without animating if they aren't ready in time", async () => {
    vi.useFakeTimers();
    root.dataset.grow = "pending";
    const never = () => new Promise<void>(() => {});
    const done = startGrow([img(never), img(never)]);
    await vi.advanceTimersByTimeAsync(GROW.readyTimeoutMs);
    await done;
    expect(root.dataset.grow).toBe("done");
  });

  it("shows without animating if decoding fails", async () => {
    root.dataset.grow = "pending";
    await startGrow([img(() => Promise.reject(new Error("broken"))), img(() => Promise.resolve())]);
    expect(root.dataset.grow).toBe("done");
  });

  it("does nothing when the session already played it", async () => {
    await startGrow([img(() => Promise.resolve()), img(() => Promise.resolve())]);
    expect(root.dataset.grow).toBeUndefined();
  });
});
