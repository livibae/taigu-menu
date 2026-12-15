// Menu content (PRD A2 + HTML prototype). Until the staff admin exists, edit items and prices here.
// Prices are euros, shown without the € sign.

import type { BaseId } from "./builder";

export type SectionId = "drinks" | "desserts" | "food";

export type MenuItem = {
  id: string;
  name: string;
  price: number;
  image: string; // key in /public/img (without .webp)
  /** Lattes only: the hot painting, shown behind at 50% until switched. */
  hotImage?: string;
  /** Fixed temperature tag shown top-left of the painting (non-switchable drinks). */
  temp?: "iced" | "hot";
  /** Short line under the name, in warm grey. */
  note?: string;
  /** Shows the "Customise" link, opening this builder base. */
  customise?: BaseId;
};

export type Section = { id: SectionId; title: string; items: MenuItem[] };

export const sections: Section[] = [
  {
    id: "drinks",
    title: "Drinks",
    items: [
      { id: "matcha-latte", name: "Matcha latte", price: 5.95, image: "matcha-latte", hotImage: "matcha-latte-hot", customise: "matcha-latte" },
      { id: "hojicha-latte", name: "Hojicha latte", price: 5.95, image: "hojicha-latte", hotImage: "hojicha-latte-hot", customise: "hojicha-latte" },
      { id: "matcha-frappe", name: "Matcha frappe", price: 6.25, image: "matcha-frappe", temp: "iced", customise: "matcha-frappe" },
      { id: "hojicha-frappe", name: "Hojicha frappe", price: 6.25, image: "hojicha-frappe", temp: "iced", customise: "hojicha-frappe" },
      { id: "matcha-cloud", name: "Matcha cloud", price: 6.25, image: "matcha-cloud", temp: "iced", note: "Matcha cream with coconut water" },
      { id: "hojicha-cloud", name: "Hojicha cloud", price: 6.25, image: "hojicha-cloud", temp: "iced", note: "Hojicha cream with coconut water" },
      { id: "sencha", name: "Sencha", price: 7.0, image: "sencha", temp: "hot" },
      { id: "hojicha-tea", name: "Hojicha", price: 7.0, image: "hojicha-tea", temp: "hot", note: "Green tea roasted in porcelain roaster" },
      { id: "genmaicha", name: "Genmaicha", price: 7.0, image: "genmaicha", temp: "hot", note: "Tea with roasted rice" },
      { id: "kabusecha", name: "Kabusecha", price: 8.0, image: "kabusecha", temp: "hot", note: "2-25 days shaded pre-harvest, umami with mild astringency" },
      { id: "gyokuro", name: "Gyokuro", price: 8.5, image: "gyokuro", temp: "hot", note: "3 weeks shaded pre-harvest, very umami, no astringency" },
      { id: "tencha", name: "Tencha", price: 8.5, image: "tencha", temp: "hot", note: "Loose leaves of matcha, very umami, no astringency" },
    ],
  },
  {
    id: "desserts",
    title: "Desserts",
    items: [
      { id: "matcha-tart", name: "Matcha tart", price: 5.95, image: "matcha-tart" },
      { id: "hojicha-tart", name: "Hojicha tart", price: 5.95, image: "hojicha-tart" },
      { id: "matcha-roll-cake", name: "Matcha roll cake", price: 5.95, image: "matcha-roll-cake" },
      { id: "hojicha-roll-cake", name: "Hojicha roll cake", price: 5.95, image: "hojicha-roll-cake" },
      { id: "matcha-nama", name: "Matcha nama chocolate", price: 5.95, image: "matcha-nama" },
      { id: "hojicha-nama", name: "Hojicha nama chocolate", price: 5.95, image: "hojicha-nama" },
      { id: "monaka", name: "Strawberry & red bean monaka", price: 5.95, image: "monaka" },
      { id: "matcha-kakigori", name: "Matcha kakigōri", price: 6.5, image: "matcha-kakigori", note: "Shaved ice" },
      { id: "hojicha-kakigori", name: "Hojicha kakigōri", price: 6.5, image: "hojicha-kakigori", note: "Shaved ice" },
    ],
  },
  {
    id: "food",
    title: "Food",
    items: [
      { id: "eel-bento", name: "Unaju (eel) bento", price: 21.0, image: "eel-bento" },
      { id: "wagyu-bento", name: "A5 Japanese Wagyu burger bento", price: 20.0, image: "wagyu-bento" },
      { id: "mapo-tofu", name: "Mapo tofu", price: 16.0, image: "mapo-tofu" },
      { id: "soba", name: "Cold soba noodle and tempura", price: 17.5, image: "soba", note: "Shrimp, shiitake, sweet potato, eggplant, okura tempuras" },
    ],
  },
];

export const formatPrice = (n: number) => n.toFixed(2);
export const img = (key: string) => `/img/${key}.webp`;
