# Taigu Digital Menu – PRD

Dec 9, 2026 · updated Dec 15, 2026 to match the shipped build · @Livia Yeung

## Overview

Taigu will launch a mobile-first web menu that shows every item, option and add-on as a watercolour illustration and can be shared from Google Maps, Instagram and an in-store QR code. The first release has the menu and the drink builder (section B): customers browse and customise, then still order and pay at the cashier.

| Field | Value |
| --- | --- |
| Product | Taigu digital menu (web app) |
| Status | MVP built (menu + drink builder) and deployed on Vercel |
| Primary platform | Mobile web (QR code in store), responsive to desktop |
| MVP language | English |
| Ordering and payment | Out of scope for MVP (see Out of scope) |

## Problem

Customers choose their order with incomplete, outdated information, which slows decisions at the counter and suppresses add-on and specials revenue.

### 1. The physical menu doesn't show most of what customers can order

- Only popular items (e.g. matcha latte, matcha tart) have photos. Customisations have none: hot/cold, matcha intensity, sugar level, milk type (dairy, oat, coconut) and toppings (e.g. mochi dango, red beans).
- Menu research consistently finds that clear, accurate photos help customers decide faster with less guesswork. Images scan faster than text and bridge language and cultural gaps, which matters for Japanese items customers may not recognise.&#32;
- To fill the gap, customers switch to Google Maps photos, the Uber Eats menu or Instagram. That switching adds friction and cognitive load, and customers who can't picture a topping are less likely to add it.

### 2. The physical menu is out of date as soon as something changes

- Limited-time specials (a weekend or a season) are higher-value, but are only promoted on Instagram and a separate card by the cashier.
- Sold-out items and toppings aren't marked anywhere; staff tell customers at the till.
- Customers learn about specials and sold-out items only after they've decided and reached the cashier. They re-decide under queue pressure, and specials are missed.

### 3. The physical menu can't travel online

- Many customers discover Taigu on Google Maps and Instagram, where they only see photos of the paper menu or of individual dishes.
- Prospective visitors can't see the full range, prices or what's available today, so they have less reason to visit.

## Goals and success metrics

The menu succeeds if customers decide faster, add more toppings and specials, and staff keep it current with almost no effort. Targets are proposed and need a baseline measured before launch.

### Goals

1. **Faster, more confident ordering.** Customers can picture any item and customisation before they reach the till.
2. **More add-on and specials revenue.** Toppings and limited-time items are visible at the moment of choice.
3. **One source of truth.** Specials and stock are correct across in-store QR, Google Maps and Instagram links.
4. **Better online discovery.** People who find Taigu online can browse the full menu.

### Non-goals (MVP)

- Online ordering, payment or pickup scheduling
- Loyalty, accounts or saved favourites
- Replacing the Uber Eats listing or the POS
- Languages other than English

## Users and user stories

Three groups use the product: customers in the café, people discovering Taigu online, and staff who keep the menu current.

| User | Context | Main need |
| --- | --- | --- |
| In-store customer | In the queue or at a table, on their phone via QR code | Decide quickly and picture a custom drink |
| Online discoverer | On Google Maps or Instagram, deciding whether to visit | See the full range, prices and today's specials |
| Staff member | Behind the counter, busy, on a phone or the counter tablet | Mark items sold out and post specials in seconds |
| Owner / manager | Occasionally, on desktop | Edit items, prices, images and categories |

### Customer stories

- As a first-time visitor, I want to see an illustration and short description of every item so I know what a hojicha latte or mochi dango is.
- As a regular, I want to build my drink (cold, oat milk, ultra rich matcha, less sugar, red beans) and see it so I can order it confidently.
- As a customer, I want to drag toppings onto my drink so choosing feels playful and I can see the result.
- As a customer, I want sold-out items clearly marked so I don't choose something I can't have.
- As a customer, I want today's specials at the top so I don't miss them.
- As a customer, I want to show my built drink to the cashier so I don't have to repeat every option.
- As someone browsing on Instagram, I want to open the menu from a link and see the offerings and prices before I visit.

### Staff stories

- As staff, I want to toggle an item or topping sold out in one tap so the menu is right before the next customer orders.
- As a manager, I want to add a special with an image, a short description, price and start/end dates so it appears and disappears on its own. I can preview what it would look like on the online menu before publishing.
- As a manager, I want to edit prices and descriptions without a developer.

## Solution and MVP requirements

The MVP has three parts: a customer menu, an interactive drink builder, and a staff platform. P0 items are required for launch, P1 items are wanted for launch now, and P2 items can follow.

### A. Customer menu

The whole menu is one scrolling page; tabs only jump to a section.

**Layout, top to bottom**

1. Taigu logo, centred, flanked by bonsai branches.
2. Three tabs: Drinks, Desserts, Food. Tapping a tab scrolls to its section, which lands just below the tab bar; the active tab follows the scroll. The tab bar stays pinned at the top. The last section (Food) is always at least one screen tall, so its tab lands on Food rather than stopping at the end of Desserts.
3. Sections in this order: Drinks, Desserts, Food, with no section headings. Drinks lists the matcha and hojicha drinks first, then the loose-leaf teas. Every item and price is listed in A2.
4. Items sit directly on the paper (no cards): the painting, then the name and price below, then an optional one-line description in warm grey (see A2). Hot or Iced shows at the top left of each drink painting. Matcha latte and Hojicha latte show an Iced/Hot switch there instead; the unselected painting sits behind at 50% opacity. Tapping the faded painting or the switch swaps temperature; tapping the main painting opens the drink builder.

**"Customise" button**

- Under the name and price of the matcha and hojicha lattes and frappes, centred. A smaller version of the builder's "Order it" button: white text on the matcha green wash, with a soft shadow that lifts slightly on hover (or when hovering the painting).
- Opens the drink builder (section B) for that drink, as does tapping the drink's painting.

| ID | Requirement | Priority |
| --- | --- | --- |
| M1 | Every item has a watercolour illustration, name, price | P0 |
| M2 | Items are grouped into categories (Drinks, Desserts, Food) with a sticky top category bar for jumping between them | P0 |
| M3 | A "Today's specials" section sits at the top, shows only when specials are active, and displays the end date ("Until Sun 14 Dec") | P2 |
| M4 | Sold-out items and toppings stay visible but greyed out with a "Sold out" label, and can't be selected | P2 |
| M5 | Dietary filter (e.g. dairy-free, caffeine-free) | P2 |

### A2. Menu items and prices

The first release has 25 items in three sections, one watercolour painting each. Prices are in euros and shown without the € sign. Items, prices and descriptions live in `src/data/menu.ts`; each painting's source file in menu-images/watercolour-images is mapped to its web copy (`public/img/<key>.webp`) in `scripts/build_images.py`.

| Section | Item | Description (warm grey, under the name) | Price |
| --- | --- | --- | --- |
| Drinks | Matcha latte (iced, hot behind) | – | 5.95 |
| Drinks | Hojicha latte (iced, hot behind) | – | 5.95 |
| Drinks | Matcha frappe | – | 6.25 |
| Drinks | Hojicha frappe | – | 6.25 |
| Drinks | Matcha cloud | Matcha cream with coconut water | 6.25 |
| Drinks | Hojicha cloud | Hojicha cream with coconut water | 6.25 |
| Drinks | Sencha (loose leaf) | – | 7.00 |
| Drinks | Hojicha (loose leaf) | Green tea roasted in porcelain roaster | 7.00 |
| Drinks | Genmaicha (loose leaf) | Tea with roasted rice | 7.00 |
| Drinks | Kabusecha (loose leaf) | 2-25 days shaded pre-harvest, umami with mild astringency | 8.00 |
| Drinks | Gyokuro (loose leaf) | 3 weeks shaded pre-harvest, very umami, no astringency | 8.50 |
| Drinks | Tencha (loose leaf) | Loose leaves of matcha, very umami, no astringency | 8.50 |
| Desserts | Matcha tart | – | 5.95 |
| Desserts | Hojicha tart | – | 5.95 |
| Desserts | Matcha roll cake | – | 5.95 |
| Desserts | Hojicha roll cake | – | 5.95 |
| Desserts | Matcha nama chocolate | – | 5.95 |
| Desserts | Hojicha nama chocolate | – | 5.95 |
| Desserts | Strawberry & red bean monaka | – | 5.95 |
| Desserts | Matcha kakigōri | Shaved ice | 6.50 |
| Desserts | Hojicha kakigōri | Shaved ice | 6.50 |
| Food | Unaju (eel) bento | – | 21.00 |
| Food | A5 Japanese Wagyu burger bento | – | 20.00 |
| Food | Mapo tofu | – | 16.00 |
| Food | Cold soba noodle and tempura | Shrimp, shiitake, sweet potato, eggplant, okura tempuras | 17.50 |

The older red bean & mochi latte painting (wc-matcha-latte-red-bean-mochi) is not used; the builder has its own painting for every combination.

The paintings have a grey paper background, which is removed before they go on the menu so they sit cleanly on the page background.

### B. Drink builder

**In this release (P0).** The builder ships with the menu; it is no longer a later phase.

Four drinks can be customised: matcha latte, hojicha latte, matcha frappe and hojicha frappe. Pure Matcha is out of scope. The builder has two views: customise (live preview and price) and the order screen the customer shows the cashier.

### B1. Open the builder

- A centred "Customise" button (green wash, see A) sits under the name and price of each of the four drinks; tapping the drink's painting does the same. It replaces the old "Build my drink" button.
- It opens the builder full-screen over the menu. The builder has its own address (e.g. `?customise=matcha-latte&temp=hot`), so the phone's Back button closes it. The painted × (top right) or Esc also closes it.
- A latte opens in whichever temperature is showing on the menu; frappes are iced only.

| Drink | Temperatures | Price | Toppings | Milk | Matcha intensity | Sweetness | Whipped cream |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Matcha latte | Iced, Hot | 5.95 | Yes | Yes | Yes | Yes | No |
| Hojicha latte | Iced, Hot | 5.95 | Yes | Yes | No | Yes | No |
| Matcha frappe | Iced | 6.25 | No | Yes | No | No | Yes, by default |
| Hojicha frappe | Iced | 6.25 | No | Yes | No | No | Yes, by default |

### B2. Customise

- Layout, desktop (lattes): three columns, with toppings on the left, the drink in the centre and options on the right. The options column is as tall as the drink column (Iced/Hot tag down to "Order it") and its groups are evenly spaced down it: equal gaps above milk, between each group and below the last.
- Layout, desktop (frappes): two columns, with the drink on the left half and milk and whipped cream on the right half, evenly spaced the same way (gap · milk · gap · cream · gap). The pair is narrower than the latte layout so it sits centred as a group.
- Layout, mobile: the drink on top, options below, and a pinned bottom bar (price left, "Order it" centred, restart right); the drink and the open options always fit on one screen, without page scroll.
  - Lattes: options sit in three tabs under the drink: Toppings, Milk, Taste. The open panel fills the space down to the bar, with its contents evenly spread. Milk: spare height splits 3 : 7 above and below the list, so it sits nearer the tabs. Taste: on matcha lattes, sweetness then matcha intensity (with a "Matcha intensity" subheading) as one group with a fixed gap; on hojicha lattes the single sweetness slider uses the same 3 : 7 split as Milk.
  - Frappes: no tabs. Milk and Whipped cream sit side by side in two columns, each with a heading on the same line. Spare height splits into three equal gaps: above the drink, between the drink and the options, and between the options and the bar.
  - The drink painting is the same size for lattes and frappes (up to 312 px, smaller on short screens).
- Centre: the drink painting, its name, the live total and a one-line summary (e.g. "Oat milk · rich · less sweet"; frappes: "Oat milk · no whipped cream"). The painting swaps to the matching finished painting as toppings or cream change. On mobile the name and summary are hidden to give the painting room (kept for screen readers).
- Temperature (lattes): an Iced/Hot toggle at the top left of the painting, with blue and red watercolour washes; on mobile it overlaps the painting's left edge slightly so it isn't cut off. Frappes show a plain "Iced" label.
- Toppings (lattes only): customers drag a topping onto the drink or tap it. A selected topping's name gets the green wash, with a painted × to remove it. While dragging, only the painting moves.
- Milk: text options in this order: Dairy (default, no extra cost), Coconut +1.00, Oat +0.75, Soy +0.75. The selected milk gets the green wash. Milk has no paintings, so no dairy icon is needed.
- Matcha intensity (matcha lattes only; hojicha drinks and frappes have no intensity section or slider): three icons (Minimal, Rich, Ultra rich) above a painted slider. Minimal is disabled to show that Taigu only serves stronger tea; Rich is the default. The line below reads "2–5x the European average" for Rich and "5–9x the European average" for Ultra rich. No extra cost.
- Sweetness (lattes only): three sugar-cube icons (No sugar, Less sweet, Regular) above a painted slider; Regular is the default. No extra cost.
- Whipped cream (frappes only): two text options, "With whipped cream" (default) and "No whipped cream". The selected option gets the green wash, like milk (no radio buttons). A row on desktop, stacked on mobile. No extra cost.
- Restart: a circular painted button beside "Order it". Active when any option the drink offers differs from its default, faded and disabled otherwise. It resets everything except temperature.
- "Order it": the primary button, on the green wash. It opens the order screen.

| Topping | Position | Price | Hot drinks |
| --- | --- | --- | --- |
| Mochi dango | Top | 1.00 | Yes |
| Ube foam | Top | 1.50 | No |
| Black sesame foam | Top | 1.50 | No |
| Adzuki red beans | Bottom | 1.00 | Yes |
| Strawberry jam | Bottom | 1.00 | No |
| Peach purée | Bottom | 1.00 | No |
| Mango purée | Bottom | 1.00 | No |

### B3. Order screen

- The side panels hide; the × stays top right.
- Centred, top to bottom: the drink painting (larger), "こんにちは! My order is" in small black text, the drink name on the green wash in white, the total, then the chosen options as plain text, with no per-option prices (the total already includes them).
- Drink names: "Iced matcha latte", "Hot hojicha latte", "Matcha frappe". Latte options read, for example: "Oat milk", "Rich matcha" (matcha lattes only), "Less sweet", "Mochi dango". Frappe options are milk and cream only, e.g. "Oat milk", "Whipped cream" or "No whipped cream".
- A green, underlined "Edit drink" link returns to customise with every choice kept.

### B4. Rules

- Each latte takes at most one top topping (mochi dango, ube foam or black sesame foam) and one bottom topping (strawberry jam, adzuki red beans, peach purée or mango purée).
- Toppings that become unavailable because of a group (the rest of a group once one is picked) stay visible but are disabled at 50% opacity.
- Hot lattes hide the cold-only toppings entirely and show only mochi dango and adzuki red beans, in the first two tile positions (exactly where they sit on iced drinks), so the tray does not reflow. Switching to Hot removes any cold-only topping already picked.
- Frappes are iced only and offer milk and whipped cream only: no toppings, intensity or sweetness. Hojicha drinks have no intensity option.
- Only toppings and whipped cream change the painting; milk, intensity and sweetness don't.
- The squeeze-the-cream animation and shake-to-order are not in this release.

### B5. Interaction states

| State | What the customer sees |
| --- | --- |
| Topping dropped on the drink, or tapped | The painting swaps; the name gets the green wash and an ×; the total updates |
| Topping dropped anywhere else | Nothing changes |
| A topping from a group is picked | The rest of that group fades to 50% and can't be picked |
| Switched to Hot | Cold-only toppings fade to 50%; any picked one is removed |
| Milk, slider or cream changed | The total, summary line and painting (for cream) update straight away |
| Everything at defaults | The restart button is faded and disabled |
| Reduced-motion setting on | No brush or drop animations; simple fades only |

### C. Staff admin

All staff admin requirements move after the MVP. Until then, the developer updates menu items and prices directly in the menu data.

| ID | Requirement | Priority |
| --- | --- | --- |
| S1 | Password-protected admin, usable on a phone or counter tablet, with no developer involved | P2 |
| S2 | One-tap sold-out toggle for any item or topping, live on the menu within 1 minute | P2 |
| S3 | Sold-out flags reset automatically each day at opening time; staff can mark something sold out "until further notice" instead | P2 |
| S4 | Create a special with name, image, price, description, options and start/end date and time; it appears and disappears automatically | P2 |
| S5 | Edit items, prices, descriptions, categories and display order | P2 |
| S6 | Upload images, auto-resized and compressed for mobile | P2 |
| S7 | Separate staff and owner roles: staff can toggle stock only; owner can edit everything | P2 |
| S8 | Change history showing who changed what, and when | P2 |

## Content and data model

The drink preview uses one finished painting per drink and topping combination. Milk, matcha intensity and sweetness don't change the picture, so they need no paintings.

| Entity | Key fields | Notes |
| --- | --- | --- |
| Category | name, display order | e.g. Matcha drinks, Hojicha, Desserts |
| Item | name, category, price, description, image, allergens, tags, is\_special, start/end date, sold-out state | Specials are items with a date window |
| Option group | name, type (single choice), choices, applies to which items | Temperature, intensity, sugar, milk, whipped cream |
| Option choice | label, price adjustment, sold-out state | e.g. Oat milk +€0.75 (choices have no paintings) |
| Topping | name, price, image, layer position, sold-out state, applies to which items | Draggable in the builder |
| Staff user | name, role (staff or owner) | For admin login |

### Illustration set needed for MVP

- One illustration per menu item: 25, all done (plus the hot latte paintings shown behind the iced ones).
- Drink preview paintings: 52, all done. Each latte has 20 iced versions (no topping, or up to one top and one bottom topping) and 4 hot versions (none, mochi dango, adzuki red beans, or both). Each frappe has 2: with and without whipped cream.
- One small painting per topping for the topping panel (done)
- Icons for the 3 sugar levels (No sugar, Less sweet, Regular) and 3 matcha levels as whisks (Minimal, Rich, Ultra rich), all done. Whipped cream needs no icons; its options are text with the green wash. (P2: extra build-up stages and a whipped cream can for the squeeze animation.)
- A template so new specials can be illustrated in the same style quickly

## Design requirements

The menu should feel like being in the café: minimal, calm and natural, with rustic wood, tatami and greenery. Generous white space, soft textures and slow, gentle motion carry that feeling; dense grids and bright UI chrome would break it.

### Visual direction

- Atmosphere: washi-paper background, generous space, no cards or containers, square corners (the restart button is the only circle).
- Illustrations: soft watercolour paintings of every item, matching the Miro moodboard (details below), reviewed for accuracy against the real items.
- Logo and type: the existing black Taigu logo (taigu-logo.png): a brush-stroke ぐ in a thin circle, the kanji 大愚 in bold brush calligraphy, and "TAIGU" in a heavy slab serif. All text uses Courier Prime, the closest web font to the wordmark, in regular weight (400).
- Painted UI: the dismiss ×, restart button, slider track and knob, and the green, blue and red brush washes are watercolour paintings (ui-components folder), not drawn shapes. The green wash also forms the "Customise" and "Order it" buttons.
- Motion: slow fades, a left-to-right brush stroke when a wash appears, and gentle settles only; respect reduced-motion settings.

### Background and layout

The menu sits on clean washi paper, with the painted bonsai only around the edges.

- Background: the washi texture (background/washi-paper.jpeg) fills the page; the centre stays clear.
- Bonsai: branches (background/bonsai.png) line both side edges, including on smaller screens and mobile, and never sit behind text.
- Header branches grow out of the logo: the right one as painted (trunk next to the logo), the left one mirrored. Each trunk meets the logo at the height of the ぐ circle with a small gap, and its cut end fades in over the first 15% so it seems to emerge rather than start with a stump.
- On the first visit of a browser session, the header branches are painted in from trunk to tips (soft, irregular watercolour edge, a slight scale from 0.94, 2.2 s ease-out, right branch 150 ms after the left). The side-edge branches don't animate; they are there from the first load. The logo, tabs and items are visible and usable throughout. Skipped with reduced motion, on later visits in the session, or if the images aren't ready within 1.5 s.
- Items: no cards, no section headings. The painting, name and price sit directly on the paper in a 4-column grid on desktop (3 below 1100 px, 2 below 760 px).
- Tab bar: sticky, over a soft paper-coloured fade so the items scroll under it cleanly.

### Illustration style (from the moodboard)

The moodboard has six reference paintings: an iced matcha latte, a strawberry matcha roll cake, a matcha chocolate tart, a matcha bowl with a bamboo scoop, figs, and strawberry daifuku. They share these traits, which every menu illustration should follow:

- Soft washes with no ink outlines; edges are defined by colour and light, not lines
- Plain white or cream background with visible paper texture, and only a faint shadow under the item
- Natural colours: matcha green is the strongest colour, with strawberry red and chocolate brown as accents
- Realistic proportions and textures (ice cubes, cream, cut fruit) so the painting shows what's actually served
- One item per image, centred, at a slight three-quarter angle

For the drink builder, each drink and topping combination is one finished painting in the same style (52 in total; see Illustration set needed for MVP).

### Colour palette

Seven colours. Every text colour passes WCAG AA (4.5:1) on the beige background, and white passes on every wash. Contrast below is against beige #F2EBDD.

| Colour | Hex | Contrast | Role |
| --- | --- | --- | --- |
| Ink black | #1E1B17 | 14.5:1 | All text and prices, unselected tabs, painted × |
| Matcha green | #4A6B2A | 5.2:1 | Primary: selected states, links, "Customise" and "Order it" |
| Strawberry red | #A8383A | 5.4:1 | Accent, sparingly: "Hot" |
| Iced blue | #2F5D8A | 5.8:1 | "Iced" only |
| Light wood brown | #C9A57E | 1.9:1 | Decoration only (slider track, painted details); never text |
| Beige | #F2EBDD | – | Page background (washi texture) and the fade behind sticky bars |
| Warm grey | #5C5349 | 6.4:1 | Secondary text: descriptions, the builder's summary line, the intensity note |

**Colours by component**

| Component | Colours |
| --- | --- |
| Tabs | Unselected: ink black text. Selected: white text on the matcha green wash, brushed in left to right |
| Menu item name and price | Ink black; prices without the € sign |
| Item description | Warm grey |
| Hot / Iced tag | Strawberry red / iced blue text, no border or background |
| Iced/Hot switch (lattes) | Selected: white text on the iced blue or strawberry red wash; unselected: ink black text |
| "Customise" button | White text on the matcha green wash, centred |
| Dismiss × | Painted, ink black |
| Topping and milk options | Ink black names and prices; selected: white name on the matcha green wash; unavailable (group rule): the whole option at 50% opacity; cold-only toppings are hidden on hot lattes |
| Remove-topping × | Painted, ink black, small |
| Intensity and sweetness | Labels ink black; selected label matcha green and bold; Minimal at 35% opacity; note in warm grey |
| Sliders | Painted light wood brown track; painted matcha green knob, with a pale green halo while dragging |
| Whipped cream options | Same as milk: ink black text; selected: white text on the matcha green wash |
| "Order it" | White text on the matcha green wash |
| Restart | Painted matcha green ring and arrow; faded painting when disabled |
| Builder total and summary line | Total ink black; summary warm grey |
| Order screen | Greeting ink black; drink name white on the matcha green wash; options and prices ink black; "Edit drink" matcha green, underlined |

### Accuracy and accessibility

- Illustrations must match what's served (colour, cup, portion, toppings); research shows inaccurate images hurt trust. Each image is checked against the real item before publishing.
- Text meets WCAG 2.1 AA contrast (4.5:1); the palette above passes, and light wood brown is never used for text.
- Every image has alt text; colour is never the only signal (sold-out uses a label, not just grey).
- Drag and drop always has a tap alternative; touch targets are at least 44 × 44 px.

## Tech stack and non-functional requirements

**As built (MVP).** The menu and builder are one Next.js 16 app (TypeScript, React 19), prerendered as a static page and hosted on Vercel. Menu items, prices, toppings and options live in `src/data/menu.ts` and `src/data/builder.ts`; there is no database or admin yet (section C is P2), so changes are a code edit and a redeploy. The source paintings are converted to web-ready WebP by `npm run images` (`scripts/build_images.py`) and served through Next.js image optimisation. Drag and drop is a small custom pointer-events implementation (mouse and touch), with no library. Code lives in a public repo on Livia's personal GitHub (livibae/taigu-menu); every push to main deploys automatically.

**Target (with staff admin).** One Next.js app on Vercel serves both the customer menu and the staff admin, reading from a hosted database so staff changes appear without a redeploy.

*Diagram: Staff edits reach the live menu without a redeploy (MVP architecture · customer menu and staff admin share one app and one data store)*

The customer menu loads live data, so a sold-out toggle shows on the next page load.

### Proposed stack

| Layer | Proposal | Why |
| --- | --- | --- |
| Framework | Next.js (React), TypeScript | Native fit with Vercel; fast static pages with live data |
| Hosting | Vercel, linked to personal GitHub; preview deploy for every branch | As requested; free Hobby tier may not allow commercial use, so check whether Pro is needed |
| Data and auth | Supabase (Postgres + auth + image storage) or a headless CMS such as Sanity | Gives staff a login and live updates without custom servers |
| Images | Vercel image optimisation, WebP/AVIF | Watercolours stay sharp but light on mobile data |
| Drag and drop | Built: custom pointer events, with tap as the alternative | Works on phones and desktop with no extra library |
| Analytics | None in the MVP; add Vercel Analytics or Plausible later | Privacy-friendly; measures the success metrics |
| Domain | e.g. menu.taigu.com (to confirm) | Needed for QR codes and links |

### Non-functional requirements

- **Responsive:** mobile-first from 360 px wide; tablet and desktop layouts up to 1440 px.
- **Speed:** menu usable within 2.5 s on a mid-range phone over 4G (Largest Contentful Paint); images lazy-load below the fold.
- **Freshness:** stock and specials changes visible to customers within 1 minute.
- **Browsers:** last 2 versions of Safari (iOS), Chrome (Android, desktop), Edge and Firefox.
- **Accessibility:** WCAG 2.1 AA.
- **Security:** admin behind a login over HTTPS; no customer personal data collected.
- **SEO and sharing:** server-rendered pages with titles, descriptions and Open Graph images so Google and social apps can preview the menu.
- **Cost:** hosting and data on free or low-cost tiers; target under \~$30 a month (to confirm).

## Out of scope and future phases

The MVP stops at helping customers decide; ordering, payment and other languages come later once usage is proven.

| Phase | Candidate features |
| --- | --- |
| Phase 2 | Japanese and Chinese (Simplified/Traditional) translations; dietary filters; "popular this week" badges |
| Phase 3 | Order-ahead and pay at the table or for pickup, integrated with the POS; saved favourite drinks |
| Later | Loyalty stamps; seasonal storytelling content; sync of specials to Google Business Profile and Instagram |

Also out of scope for MVP: customer accounts, reviews, delivery, and replacing the Uber Eats listing.

## Risks, dependencies and milestones

The biggest risk is the illustration set: the drink builder needs 52 consistent combination paintings, and they are on the critical path for launch.

### Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Illustrations don't match real items | Customer disappointment, lost trust | Review each image against the real item; owner signs off before publishing |
| Layered drink art looks wrong in some combinations | Builder feels broken | Test every temperature × milk × intensity combination; fall back to a single image per drink if needed |
| Staff forget to update stock or specials | Menu becomes stale, undoing the main benefit | One-tap toggles, daily auto-reset, specials that expire on their own, short staff training |
| Drag and drop is fiddly on small phones | Low builder use | Tap-to-add alternative; usability test with 5 customers |
| Generated watercolours drift in style | Menu looks inconsistent | Fixed prompts and reference images in the illustration skill; one person reviews all art |

### Dependencies

- Full current menu: items, prices, descriptions, allergens, options and which options apply to which items
- Logo files (SVG) and font names/files with web licences
- Access to the illustration skill repo and the Miro moodboard
- Domain or subdomain and DNS access
- Staff availability for a 15-minute admin walkthrough

### Milestones

1. **Discovery:** confirm menu data, open questions and baseline metrics.
2. **Design:** low-fidelity flows, then high-fidelity screens in the Taigu style; style test of 3–5 illustrations.
3. **Illustration production:** all items, drink layers and toppings.
4. **Build:** customer menu, drink builder, staff admin.
5. **Pilot:** soft launch in store with QR codes for 1–2 weeks; usability test; fix issues.
6. **Launch:** QR codes on tables and counter; links on Google Maps and Instagram bio.

Target dates to be set once the open questions are answered.

## Open questions

These answers change scope, design or cost; tick each off once decided.

### Scope and business

- [ ] What is your role: owner, an employee, or building this for Taigu as a client or portfolio project? Who signs off?
- [ ] Is browse-and-show-the-cashier enough for MVP, or do you want ordering or payment from day one?
- [ ] Your draft has an unfinished bullet, "Customers…". What was it meant to say?
- [ ] How many items, toppings and option combinations are on the menu today? Do all drinks support every option?
- [ ] Do options cost extra (e.g. oat milk, extra-strong matcha)? What are the topping prices?
- [ ] Allergen and dietary information: decided, not shown in the MVP.
- [ ] Which POS does Taigu use (e.g. Square, Toast)? Could the menu or stock sync from it later?
- [ ] How often do specials change, and who will update the menu day to day?
- [ ] Is there a launch date or event to aim for?
- [ ] What is the budget for hosting, domain and illustration?

### Design and assets

- [ ] Can you share the logo as a vector file (SVG)? The Miro board has only an image, which will look blurry on large screens.
- [ ] What are the logo file format and font names, and are the fonts licensed for web use?
- [ ] Hex values: decided; see Colour palette.
- [ ] Where is the GitHub illustration skill, and can it produce layered parts (cup, liquid, toppings) or only whole-item paintings?
- [ ] Should illustrations replace photos entirely, or sit alongside real photos for popular items?

### Content follow-ups from the build (Dec 15)

- [ ] Shincha: add to the loose-leaf teas? Needs a price and a painting (description drafted: "Each year's new harvest fine leaves before rain, very umami, no astringency").
- [ ] Kabusecha description says "2-25 days" shaded; confirm the range (Gyokuro is 3 weeks).
- [ ] Sencha is the only loose-leaf tea without a description.
- [ ] Cold soba painting shows shrimp tempura only, while the description lists five tempuras; update one or the other. "Okura" vs English "okra".

### Technical

- [ ] Is there a domain, or should the menu live on a Vercel subdomain at first?
- [ ] Any preference between a database (e.g. Supabase) and a headless CMS (e.g. Sanity) for staff editing?
- [ ] How many staff need admin access, and do they need separate logins?
- [ ] Opening hours and a "closed" state: decided, not in the MVP.
- [ ] Analytics and cookie consent: decided, not in the MVP, so no cookies are set and no consent banner is needed.
