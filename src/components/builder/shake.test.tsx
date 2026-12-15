import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import Builder, { type BuilderView } from "./Builder";
import { HOT, ICED, ORIGIN } from "./shake";

// jsdom has no Web Animations API or matchMedia: stub both.
let animate: ReturnType<typeof vi.fn>;
let reducedMotion = false;

beforeEach(() => {
  animate = vi.fn(() => ({ cancel: vi.fn(), addEventListener: vi.fn() }));
  HTMLElement.prototype.animate = animate as unknown as HTMLElement["animate"];
  reducedMotion = false;
  window.matchMedia = ((query: string) => ({
    matches: query.includes("prefers-reduced-motion") && reducedMotion,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
  HTMLElement.prototype.scrollTo = () => {};
});
afterEach(cleanup);

const renderBuilder = (view: BuilderView, base: "matcha-latte" | "matcha-frappe" = "matcha-latte", temp: "iced" | "hot" = "iced") => {
  const props = { base, temp, onView: () => {}, onClose: () => {} } as const;
  const r = render(<Builder {...props} view={view} />);
  return { ...r, setView: (v: BuilderView) => r.rerender(<Builder {...props} view={v} />) };
};

const orderPainting = () => document.querySelector(".b-order-stage .b-drink") as HTMLElement;

describe("order screen shake and mix", () => {
  it("starts when entering the order step, on the painting only", () => {
    const { setView } = renderBuilder("edit");
    expect(animate).not.toHaveBeenCalled();
    setView("order");
    expect(animate).toHaveBeenCalledTimes(1);
    expect(animate.mock.instances[0]).toBe(orderPainting());
    const [keyframes, opts] = animate.mock.calls[0];
    expect(opts.duration).toBe(ICED.liftMs + ICED.shakeMs + ICED.settleMs);
    // transform-only, so nothing reflows
    for (const k of keyframes) expect(Object.keys(k).filter((p) => !["offset", "easing", "transform"].includes(p))).toEqual([]);
    expect(orderPainting().style.transformOrigin).toBe(ORIGIN);
  });

  it("restarts every time the order step is re-entered", () => {
    const { setView } = renderBuilder("edit");
    setView("order");
    setView("edit");
    setView("order");
    expect(animate).toHaveBeenCalledTimes(2);
  });

  it("uses the gentle sway for hot lattes", () => {
    const { setView } = renderBuilder("edit", "matcha-latte", "hot");
    setView("order");
    expect(animate.mock.calls[0][1].duration).toBe(HOT.totalMs);
  });

  it("shakes frappes like iced drinks", () => {
    const { setView } = renderBuilder("edit", "matcha-frappe");
    setView("order");
    expect(animate.mock.calls[0][1].duration).toBe(ICED.liftMs + ICED.shakeMs + ICED.settleMs);
  });

  it("does not run with prefers-reduced-motion", () => {
    reducedMotion = true;
    const { setView } = renderBuilder("edit");
    setView("order");
    setView("edit");
    setView("order");
    expect(animate).not.toHaveBeenCalled();
    expect(orderPainting()).toBeTruthy(); // painting still shown
  });
});
