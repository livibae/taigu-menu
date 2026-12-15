"use client";

import Image from "next/image";
import { formatPrice, img, type MenuItem } from "@/data/menu";
import type { BaseId, Temp } from "@/data/builder";

const SIZES = "(max-width: 760px) 46vw, (max-width: 1100px) 31vw, 270px";

type Props = {
  item: MenuItem;
  priority?: boolean;
  hot: boolean;
  onHot: (hot: boolean) => void;
  onCustomise: (base: BaseId, temp: Temp, opener: HTMLElement) => void;
};

/** One menu item sitting directly on the paper (PRD A.4). */
export default function MenuItemCard({ item, priority, hot, onHot, onCustomise }: Props) {
  const lower = item.name.toLowerCase();

  // Customisable drinks: tapping the painting opens the builder (the "Customise" link stays the
  // keyboard/screen-reader path, so the painting button is skipped in the tab order).
  const temp = hot ? "hot" : "iced";
  const open = item.customise
    ? (e: React.MouseEvent<HTMLElement>) => {
        // Return focus to the Customise link on close, whichever was clicked.
        const link = e.currentTarget.closest(".item")?.querySelector<HTMLElement>(".customise");
        onCustomise(item.customise!, temp, link ?? e.currentTarget);
      }
    : undefined;

  return (
    <article className="item">
      {item.hotImage ? (
        <div className="painting">
          {/* Main painting opens the builder; the faded one behind switches temperature.
              Both are mouse/touch shortcuts: the Iced/Hot toggle and Customise link cover keyboards. */}
          <button type="button" className={`swap-layer ${hot ? "back" : "front open-art"}`} tabIndex={-1} aria-hidden="true" onClick={hot ? () => onHot(false) : open}>
            <Image src={img(item.image)} alt="" fill sizes={SIZES} priority={priority} />
          </button>
          <button type="button" className={`swap-layer ${hot ? "front open-art" : "back"}`} tabIndex={-1} aria-hidden="true" onClick={hot ? open : () => onHot(true)}>
            <Image src={img(item.hotImage)} alt="" fill sizes={SIZES} priority={priority} />
          </button>
          <span className="sr-only">{hot ? `Hot ${lower}` : `Iced ${lower}`}</span>
          <TempToggle hot={hot} onChange={onHot} label={`${item.name} temperature`} />
        </div>
      ) : open ? (
        <div className="painting">
          <button type="button" className="swap" tabIndex={-1} aria-hidden="true" onClick={open}>
            <Image src={img(item.image)} alt="" fill sizes={SIZES} priority={priority} />
          </button>
          <span className="sr-only">{item.name}</span>
          {item.temp && <span className={`temp-tag ${item.temp}`}>{item.temp === "hot" ? "Hot" : "Iced"}</span>}
        </div>
      ) : (
        <div className="painting">
          <Image src={img(item.image)} alt={item.name} fill sizes={SIZES} priority={priority} />
          {item.temp && <span className={`temp-tag ${item.temp}`}>{item.temp === "hot" ? "Hot" : "Iced"}</span>}
        </div>
      )}

      <div className="name-row">
        <h3 className="item-name">{item.name}</h3>
        <span className="item-price">{formatPrice(item.price)}</span>
      </div>
      {item.note && <span className="item-note">{item.note}</span>}
      {item.customise && (
        <button
          type="button"
          className="customise wash"
          aria-label={`Customise ${lower}`}
          onClick={open}
        >
          Customise
        </button>
      )}
    </article>
  );
}

/** Iced/Hot switch on the blue and red washes. */
export function TempToggle({ hot, onChange, label, big }: { hot: boolean; onChange: (hot: boolean) => void; label: string; big?: boolean }) {
  return (
    <div className={`temp-toggle${big ? " big" : ""}`} role="group" aria-label={label}>
      <button type="button" key={hot ? "i0" : "i1"} className={hot ? "" : "brush blue"} aria-pressed={!hot} onClick={() => onChange(false)}>
        Iced
      </button>
      <button type="button" key={hot ? "h1" : "h0"} className={hot ? "brush red" : ""} aria-pressed={hot} onClick={() => onChange(true)}>
        Hot
      </button>
    </div>
  );
}
