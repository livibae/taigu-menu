"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { formatPrice } from "@/data/menu";
import {
  addTopping,
  bases,
  drinkImage,
  drinkTitle,
  isChanged,
  levelNote,
  levels,
  milks,
  newDrink,
  orderRows,
  removeTopping,
  resetDrink,
  setTemp,
  summaryLine,
  sweets,
  toppingState,
  toppingsFor,
  toppings,
  total,
  type BaseId,
  type Drink,
  type Level,
  type Sweet,
  type Temp,
} from "@/data/builder";
import { TempToggle } from "../MenuItemCard";
import ToppingTile from "./ToppingTile";
import StepPicker from "./StepPicker";
import { playShake } from "./shake";

export type BuilderView = "edit" | "order";

type Props = {
  base: BaseId;
  temp: Temp;
  view: BuilderView;
  onView: (v: BuilderView) => void;
  onClose: () => void;
};

const src = (key: string) => `/img/${key}.webp`;

type MobileTab = "toppings" | "milk" | "taste" | "cream";

/** Full-screen drink builder over the menu (PRD B). */
export default function Builder({ base, temp, view, onView, onClose }: Props) {
  const [drink, setDrink] = useState<Drink>(() => newDrink(base, temp));
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const b = bases[drink.base];
  const title = drinkTitle(drink);
  const image = drinkImage(drink);
  const changed = isChanged(drink);

  // Mobile: latte options live in three tabs so the drink and the open panel fit on one screen.
  // Frappes have few enough options to show them all at once under subtitles (no tabs).
  const tabs: { id: MobileTab; label: string }[] = [
    { id: "toppings", label: "Toppings" },
    { id: "milk", label: "Milk" },
    { id: "taste", label: "Taste" },
  ];
  const [mTab, setMTab] = useState<MobileTab>(tabs[0].id);
  const pane = (id: MobileTab, extra = "") => ({
    className: `pane pane-${extra || id}${b.frappe || mTab === id ? "" : " m-hide"}`,
    id: `pane-${extra || id}`,
  });

  useEffect(() => {
    dialogRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    dialogRef.current?.scrollTo({ top: 0 });
  }, [view]);

  // Order screen: "shake and mix" the painting once on every entry. The counter keys the
  // painting so each "Order it" (including after "Edit drink") restarts the animation.
  const orderArt = useRef<HTMLImageElement>(null);
  const [orderEntry, setOrderEntry] = useState(0);
  useEffect(() => {
    if (view === "order") setOrderEntry((n) => n + 1);
  }, [view]);
  useEffect(() => {
    if (view !== "order" || orderEntry === 0) return;
    const anim = playShake(orderArt.current, drink.temp);
    return () => anim?.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- replay per entry, not per option change
  }, [orderEntry]);

  const tempControl = b.frappe ? (
    <span className="temp-tag iced fixed-temp">Iced</span>
  ) : (
    <TempToggle big hot={drink.temp === "hot"} onChange={(h) => setDrink((d) => setTemp(d, h ? "hot" : "iced"))} label="Temperature" />
  );

  const milkSection = (
    <section {...pane("milk")} aria-label="Milk type">
      {b.frappe && <h2 className="m-sub mobile-only">Milk</h2>}
      <h2 className="opt-h">Milk type</h2>
      <div className="milks" role="radiogroup" aria-label="Milk type">
        {milks.map((m) => {
          const on = drink.milk === m.id;
          return (
            <button key={m.id} type="button" role="radio" aria-checked={on} className="milk" onClick={() => setDrink((d) => ({ ...d, milk: m.id }))}>
              <span key={on ? "on" : "off"} className={`milk-name${on ? " brush green" : ""}`}>
                {m.name}
              </span>
              <span className="milk-price">{m.price ? `+${formatPrice(m.price)}` : ""}</span>
            </button>
          );
        })}
      </div>
    </section>
  );

  const intensitySection = (
    <div {...pane("taste", "intensity")}>
    <StepPicker
      label="Matcha intensity"
      steps={levels}
      icons={["ui-whisk-1", "ui-whisk-2", "ui-whisk-3"]}
      value={drink.level}
      disabled={[0]}
      onChange={(v) => setDrink((d) => ({ ...d, level: v as Level }))}
      note={levelNote(drink.level)}
    />
    </div>
  );

  const sweetSection = (
    <div {...pane("taste", "sweet")}>
    <StepPicker
      label="Sweetness"
      steps={sweets}
      icons={["ui-sugar-0", "ui-sugar-1", "ui-sugar-2"]}
      value={drink.sweet}
      onChange={(v) => setDrink((d) => ({ ...d, sweet: v as Sweet }))}
    />
    </div>
  );

  const creamSection = (
    <section {...pane("cream")} aria-label="Whipped cream">
      {b.frappe && <h2 className="m-sub mobile-only">Whipped cream</h2>}
      <h2 className="opt-h">Whipped cream</h2>
      <div className="creams" role="radiogroup" aria-label="Whipped cream">
        {[true, false].map((v) => {
          const on = drink.cream === v;
          return (
            <button key={String(v)} type="button" role="radio" aria-checked={on} className="cream" onClick={() => setDrink((d) => ({ ...d, cream: v }))}>
              {/* green wash marks the choice, same as milk */}
              <span key={on ? "on" : "off"} className={`cream-name${on ? " brush green" : ""}`}>
                {v ? "With whipped cream" : "No whipped cream"}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );

  return (
    <div ref={dialogRef} tabIndex={-1} className="builder" role="dialog" aria-modal="true" aria-label={`Customise ${title.toLowerCase()}`}>
      <button ref={closeRef} type="button" className="b-close" aria-label="Close" onClick={onClose}>
        <img src={src("ui-dismiss")} alt="" />
      </button>

      {view === "edit" ? (
        <div className={`b-edit${b.frappe ? " is-frappe" : ""}`}>
          {/* Centre: painting, name, total, summary */}
          <div className="b-centre">
            <div ref={stageRef} className="b-stage">
              <img key={image} className="b-drink fade" src={src(image)} alt={title} />
              <div className="b-temp">{tempControl}</div>
            </div>
            <h1 className="b-title">{title}</h1>
            <span className="b-total desktop-only" aria-live="polite">
              {formatPrice(total(drink))}
            </span>
            <span className="b-summary">{summaryLine(drink)}</span>
            <div className="b-actions desktop-only">
              <OrderButton onClick={() => onView("order")} />
              <RestartButton enabled={changed} onClick={() => setDrink(resetDrink)} />
            </div>
          </div>

          {!b.frappe && (
          <div className="b-tabs mobile-only" role="tablist" aria-label="Options">
            {tabs.map((t) => {
              const on = mTab === t.id;
              return (
                <button
                  key={t.id + (on ? "-on" : "")}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls={t.id === "taste" ? "pane-sweet" : `pane-${t.id}`}
                  className={`b-tab${on ? " brush green" : ""}`}
                  onClick={() => setMTab(t.id)}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
          )}

          {b.frappe ? (
            <>
              {/* Frappes: only milk and whipped cream are customisable; both sit in the
                  right-hand column, evenly spaced down the drink's height (desktop) */}
              <div className="b-opts">
                {milkSection}
                {creamSection}
              </div>
            </>
          ) : (
            <>
              {/* Lattes: toppings on the left (prototype order), options on the right */}
              <section {...pane("toppings")} aria-label="Toppings">
                <h2 className="opt-h centre">Toppings</h2>
                <div className="tray">
                  {toppingsFor(drink).map((t) => (
                    <ToppingTile
                      key={t.id}
                      topping={t}
                      state={toppingState(drink, t)}
                      dropTarget={stageRef}
                      onAdd={() => setDrink((d) => addTopping(d, t.id))}
                      onRemove={() => setDrink((d) => removeTopping(d, t.id))}
                    />
                  ))}
                  {/* Hot lattes: cold-only toppings are hidden, not disabled. Invisible
                      placeholders keep their slots so the two hot toppings sit exactly where
                      the first two tiles are on iced drinks, and the tray keeps its shape. */}
                  {toppings
                    .filter((t) => !toppingsFor(drink).includes(t))
                    .map((t) => (
                      <div key={t.id} className="tile-ghost" aria-hidden="true" inert>
                        <ToppingTile topping={t} state="unavailable" dropTarget={stageRef} onAdd={() => {}} onRemove={() => {}} />
                      </div>
                    ))}
                </div>
              </section>
              <div className="b-opts">
                {milkSection}
                {b.tea === "matcha" && intensitySection}
                {sweetSection}
              </div>
            </>
          )}

          {/* Mobile: pinned bar — price left, Order it centred, restart right */}
          <div className="b-bar mobile-only">
            <span className="b-bar-price" aria-live="polite">
              {formatPrice(total(drink))}
            </span>
            <OrderButton onClick={() => onView("order")} />
            <span className="b-bar-end">
              <RestartButton enabled={changed} onClick={() => setDrink(resetDrink)} />
            </span>
          </div>
        </div>
      ) : (
        <div className="b-order fade">
          <div className="b-order-stage">
            <img ref={orderArt} key={orderEntry} className="b-drink" src={src(image)} alt={title} />
          </div>
          <p className="greeting">こんにちは! My order is</p>
          <h1 className="b-order-name brush green">{title}</h1>
          <span className="b-order-total">{formatPrice(total(drink))}</span>
          <ul className="b-rows" aria-label="Your choices">
            {orderRows(drink).map((r) => (
              <li key={r.label}>
                {r.label}
              </li>
            ))}
          </ul>
          <button type="button" className="link edit-link" onClick={() => onView("edit")}>
            Edit drink
          </button>
        </div>
      )}
    </div>
  );
}

function OrderButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="order-btn wash" onClick={onClick}>
      Order it
    </button>
  );
}

function RestartButton({ enabled, onClick }: { enabled: boolean; onClick: () => void }) {
  return (
    <button type="button" className="restart" disabled={!enabled} aria-label="Reset to the standard recipe" onClick={onClick}>
      <img src={src(enabled ? "ui-restart-active" : "ui-restart-disabled")} alt="" />
    </button>
  );
}
