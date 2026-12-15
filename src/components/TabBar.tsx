"use client";

import { useEffect, useRef, useState } from "react";

type Props = { sections: { id: string; title: string }[] };

/** Sticky category bar over a paper fade: tap to jump, active tab follows the scroll (PRD A.2). */
export default function TabBar({ sections }: Props) {
  const [active, setActive] = useState(sections[0].id);
  const jumping = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      if (jumping.current !== null) return;
      const line = (document.querySelector(".tabbar")?.getBoundingClientRect().bottom ?? 0) + 40;
      let current = sections[0].id;
      for (const { id } of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = sections[sections.length - 1].id;
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sections]);

  const jump = (id: string) => {
    setActive(id);
    if (jumping.current) window.clearTimeout(jumping.current);
    jumping.current = window.setTimeout(() => (jumping.current = null), 800);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <nav className="tabbar" aria-label="Menu sections">
      <ul className="tabs">
        {sections.map(({ id, title }) => {
          const on = active === id;
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                // key forces the brush animation to replay each time a tab becomes active
                key={on ? "on" : "off"}
                className={`tab${on ? " brush green" : ""}`}
                aria-current={on ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  jump(id);
                }}
              >
                {title}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
