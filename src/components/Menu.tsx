"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState } from "react";
import { sections } from "@/data/menu";
import { isBaseId, type BaseId, type Temp } from "@/data/builder";
import TabBar from "./TabBar";
import MenuItemCard from "./MenuItemCard";
import { BonsaiEdges, HeaderBranches } from "./Bonsai";
import Builder, { type BuilderView } from "./builder/Builder";

type Open = { base: BaseId; temp: Temp; view: BuilderView } | null;

// The builder has its own address (?customise=matcha-latte&temp=hot&view=order) so the phone's
// Back button closes it (or returns from the order screen) and it can be linked to directly.
const readUrl = (): Open => {
  const q = new URLSearchParams(window.location.search);
  const base = q.get("customise");
  if (!isBaseId(base)) return null;
  return { base, temp: q.get("temp") === "hot" ? "hot" : "iced", view: q.get("view") === "order" ? "order" : "edit" };
};

const urlFor = (o: NonNullable<Open>) => {
  const q = new URLSearchParams({ customise: o.base });
  if (o.temp === "hot") q.set("temp", "hot");
  if (o.view === "order") q.set("view", "order");
  return `?${q}`;
};

const depthOf = (state: unknown) => (state && typeof state === "object" && "taigu" in state ? Number((state as { taigu: number }).taigu) : 0);

export default function Menu() {
  const [hot, setHot] = useState<Record<string, boolean>>({});
  const [open, setOpen] = useState<Open>(null);
  const opener = useRef<HTMLElement | null>(null);

  // Deep link on first load + Back/Forward.
  useEffect(() => {
    const sync = () => {
      const o = readUrl();
      // A direct link to the order screen has no choices behind it: show customise instead.
      setOpen((prev) => (o && o.view === "order" && !prev ? { ...o, view: "edit" } : o));
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const openBuilder = useCallback((base: BaseId, temp: Temp, el: HTMLElement) => {
    opener.current = el;
    const o = { base, temp, view: "edit" as const };
    window.history.pushState({ taigu: 1 }, "", urlFor(o));
    setOpen(o);
  }, []);

  const close = useCallback(() => {
    const depth = depthOf(window.history.state);
    if (depth > 0) window.history.go(-depth);
    else window.history.replaceState(null, "", window.location.pathname);
    setOpen(null);
    window.setTimeout(() => opener.current?.focus(), 0);
  }, []);

  const setView = useCallback(
    (view: BuilderView) => {
      if (!open) return;
      const depth = depthOf(window.history.state);
      if (view === "edit" && open.view === "order" && depth >= 2) {
        window.history.back(); // popstate brings us back to customise, choices kept
        return;
      }
      const o = { ...open, view };
      if (view === "order") window.history.pushState({ taigu: depth + 1 }, "", urlFor(o));
      else window.history.replaceState(window.history.state, "", urlFor(o));
      setOpen(o);
    },
    [open],
  );

  // Lock the page behind the full-screen builder.
  useEffect(() => {
    document.documentElement.classList.toggle("locked", !!open);
  }, [open]);

  return (
    <>
      <div className="page" inert={!!open}>
        <BonsaiEdges />
        <header className="masthead">
          <div className="logo-wrap">
            <img src="/img/ui-logo.png" alt="Taigu 大愚" className="logo" width={639} height={1344} />
            <HeaderBranches />
          </div>
        </header>

        <TabBar sections={sections.map(({ id, title }) => ({ id, title }))} />

        <main className="menu">
          {sections.map((section, si) => (
            <section key={section.id} id={section.id} aria-label={section.title} className="menu-section">
              <div className="grid">
                {section.items.map((item, i) => (
                  <MenuItemCard
                    key={item.id}
                    item={item}
                    priority={si === 0 && i < 4}
                    hot={!!hot[item.id]}
                    onHot={(v) => setHot((h) => ({ ...h, [item.id]: v }))}
                    onCustomise={openBuilder}
                  />
                ))}
              </div>
            </section>
          ))}
        </main>
      </div>

      {open && (
        <Builder
          key={open.base}
          base={open.base}
          temp={open.temp}
          view={open.view}
          onView={setView}
          onClose={close}
        />
      )}
    </>
  );
}
