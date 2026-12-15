// Drink builder rules (PRD B1–B5).

export type Temp = "iced" | "hot";
export type BaseId = "matcha-latte" | "hojicha-latte" | "matcha-frappe" | "hojicha-frappe";
export type ToppingId = "dango" | "jam" | "azuki" | "peach" | "mango" | "ube" | "sesame";
export type MilkId = "dairy" | "coconut" | "oat" | "soy";
export type Level = 0 | 1 | 2; // Minimal (never selectable), Rich, Ultra rich
export type Sweet = 0 | 1 | 2; // No sugar, Less sweet, Regular

export type Base = {
  id: BaseId;
  name: string;
  tea: "matcha" | "hojicha";
  price: number;
  frappe: boolean;
};

export const bases: Record<BaseId, Base> = {
  "matcha-latte": { id: "matcha-latte", name: "Matcha latte", tea: "matcha", price: 5.95, frappe: false },
  "hojicha-latte": { id: "hojicha-latte", name: "Hojicha latte", tea: "hojicha", price: 5.95, frappe: false },
  "matcha-frappe": { id: "matcha-frappe", name: "Matcha frappe", tea: "matcha", price: 6.25, frappe: true },
  "hojicha-frappe": { id: "hojicha-frappe", name: "Hojicha frappe", tea: "hojicha", price: 6.25, frappe: true },
};

export const isBaseId = (v: unknown): v is BaseId => typeof v === "string" && v in bases;

export type Topping = {
  id: ToppingId;
  name: string;
  price: number;
  spot: "top" | "bottom";
  coldOnly: boolean;
  image: string;
  /** Visual size tweak in the tray (some paintings are drawn smaller). */
  scale: number;
  /** Key used in the finished-painting file names. */
  paintKey: string;
};

// Prototype order (not grouped by top/bottom).
export const toppings: Topping[] = [
  { id: "dango", name: "Mochi dango", price: 1, spot: "top", coldOnly: false, image: "t-dango", scale: 1.2, paintKey: "dango" },
  { id: "jam", name: "Strawberry jam", price: 1, spot: "bottom", coldOnly: true, image: "t-strawberry", scale: 1, paintKey: "strawberry" },
  { id: "azuki", name: "Adzuki red beans", price: 1, spot: "bottom", coldOnly: false, image: "t-redbean", scale: 1.2, paintKey: "redbean" },
  { id: "peach", name: "Peach purée", price: 1, spot: "bottom", coldOnly: true, image: "t-peach", scale: 0.8, paintKey: "peach" },
  { id: "mango", name: "Mango purée", price: 1, spot: "bottom", coldOnly: true, image: "t-mango", scale: 1, paintKey: "mango" },
  { id: "ube", name: "Ube foam", price: 1.5, spot: "top", coldOnly: true, image: "t-ube", scale: 1, paintKey: "ube" },
  { id: "sesame", name: "Black sesame foam", price: 1.5, spot: "top", coldOnly: true, image: "t-sesame", scale: 1, paintKey: "sesame" },
];

export const milks: { id: MilkId; name: string; price: number }[] = [
  { id: "dairy", name: "Dairy", price: 0 },
  { id: "coconut", name: "Coconut", price: 1 },
  { id: "oat", name: "Oat", price: 0.75 },
  { id: "soy", name: "Soy", price: 0.75 },
];

export const levels = ["Minimal", "Rich", "Ultra rich"] as const;
export const levelNote = (l: Level) => (l === 2 ? "5–9x the European average" : "2–5x the European average");
export const sweets = ["No sugar", "Less sweet", "Regular"] as const;

export type Drink = {
  base: BaseId;
  temp: Temp;
  toppings: ToppingId[];
  milk: MilkId;
  level: Level;
  sweet: Sweet;
  cream: boolean;
};

const DEFAULTS = { toppings: [] as ToppingId[], milk: "dairy" as MilkId, level: 1 as Level, sweet: 2 as Sweet, cream: true };

export const newDrink = (base: BaseId, temp: Temp): Drink => ({ base, temp: bases[base].frappe ? "iced" : temp, ...DEFAULTS });

/** Restart: everything back to default except temperature (PRD B2). */
export const resetDrink = (d: Drink): Drink => ({ ...d, ...DEFAULTS });

export const isChanged = (d: Drink) => {
  const b = bases[d.base];
  // Frappes have no intensity or sweetness choice
  if (b.frappe) return d.milk !== "dairy" || !d.cream;
  return d.milk !== "dairy" || (b.tea === "matcha" && d.level !== 1) || d.sweet !== 2 || d.toppings.length > 0;
};

const byId = (id: ToppingId) => toppings.find((t) => t.id === id)!;
export const chosenToppings = (d: Drink) => (bases[d.base].frappe ? [] : d.toppings.map(byId));

export type ToppingState = "on" | "available" | "unavailable";
/** Toppings offered for this drink: hot lattes only show the hot-friendly ones
 *  (cold-only toppings are hidden, not shown disabled). */
export const toppingsFor = (d: Drink) => (d.temp === "hot" ? toppings.filter((t) => !t.coldOnly) : toppings);

export const toppingState = (d: Drink, t: Topping): ToppingState => {
  if (d.toppings.includes(t.id)) return "on";
  if (d.temp === "hot" && t.coldOnly) return "unavailable";
  if (chosenToppings(d).some((c) => c.spot === t.spot)) return "unavailable";
  return "available";
};

export const addTopping = (d: Drink, id: ToppingId): Drink =>
  toppingState(d, byId(id)) === "available" ? { ...d, toppings: [...d.toppings, id] } : d;
export const removeTopping = (d: Drink, id: ToppingId): Drink => ({ ...d, toppings: d.toppings.filter((x) => x !== id) });

/** Switching to Hot removes any cold-only topping already picked (PRD B4). */
export const setTemp = (d: Drink, temp: Temp): Drink =>
  bases[d.base].frappe ? d : { ...d, temp, toppings: temp === "hot" ? d.toppings.filter((id) => !byId(id).coldOnly) : d.toppings };

export const total = (d: Drink) => {
  const sum = bases[d.base].price + milks.find((m) => m.id === d.milk)!.price + chosenToppings(d).reduce((s, t) => s + t.price, 0);
  return Math.round(sum * 100) / 100;
};

/** Only toppings and whipped cream change the painting (PRD B4). */
export const drinkImage = (d: Drink) => {
  const b = bases[d.base];
  if (b.frappe) return d.cream ? d.base : `${d.base}-nocream`;
  const chosen = chosenToppings(d);
  const top = chosen.find((t) => t.spot === "top")?.paintKey ?? "none";
  const bottom = chosen.find((t) => t.spot === "bottom")?.paintKey ?? "none";
  return `b-${d.base}-${d.temp}-${top}-${bottom}`;
};

/** "Iced matcha latte", "Hot hojicha latte", "Matcha frappe" (PRD B3). */
export const drinkTitle = (d: Drink) => {
  const b = bases[d.base];
  return b.frappe ? b.name : `${d.temp === "hot" ? "Hot" : "Iced"} ${b.name.toLowerCase()}`;
};

const sweetLine = (s: Sweet) => (s === 2 ? "regular sweetness" : sweets[s].toLowerCase());

/** One-line summary under the total, e.g. "Oat milk · rich · less sweet". */
export const summaryLine = (d: Drink) => {
  const b = bases[d.base];
  const milk = milks.find((m) => m.id === d.milk)!;
  const parts = [`${milk.name} milk`];
  if (b.frappe) {
    if (!d.cream) parts.push("no whipped cream");
    return parts.join(" · ");
  }
  if (b.tea === "matcha") parts.push(levels[d.level].toLowerCase());
  parts.push(sweetLine(d.sweet));
  return parts.join(" · ");
};

/** Rows on the order screen, with add-on prices. */
export const orderRows = (d: Drink) => {
  const b = bases[d.base];
  const milk = milks.find((m) => m.id === d.milk)!;
  const rows: { label: string; price?: number }[] = [{ label: `${milk.name} milk`, price: milk.price || undefined }];
  if (!b.frappe) {
    if (b.tea === "matcha") rows.push({ label: `${levels[d.level]} matcha` });
    rows.push({ label: d.sweet === 2 ? "Regular sweetness" : sweets[d.sweet] });
  }
  if (b.frappe) rows.push({ label: d.cream ? "Whipped cream" : "No whipped cream" });
  chosenToppings(d).forEach((t) => rows.push({ label: t.name, price: t.price }));
  return rows;
};
