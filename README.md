# Taigu menu

A mobile-first web menu for Taigu, a matcha café. Every item is shown as a watercolour painting, and customers can customise their drink and show the result to the cashier.

**Live:** https://taigu-menu.vercel.app

## Features

- **Watercolour menu:** 24 drinks, desserts and dishes, each with its own painting, on a washi-paper background framed by bonsai branches.
- **Drink builder:** customers drag or tap toppings onto the drink and choose milk, matcha intensity, sweetness and whipped cream. The price updates live, and the drink preview changes to match each topping combination (52 paintings).
- **Order screen:** a clean summary to show the cashier, introduced by a short shake-and-mix animation.
- **Accessible:** built to WCAG 2.1 AA, with a tap alternative to every drag and reduced-motion support.

## Design

The look is meant to feel like the café itself: calm, minimal, rustic wood and greenery. All illustrations and UI pieces, including buttons, sliders and highlights, are hand-painted-style watercolours. The `prototypes/` folder holds the hi-fi prototype, and [`Taigu Digital Menu – PRD.md`](./Taigu%20Digital%20Menu%20–%20PRD.md) has the product spec.

## How it was made

| Step | Tools |
| --- | --- |
| Inspiration and research | Pinterest and a Miro board for mood, references and organising ideas |
| Planning, PRD and prototypes | Claude for planning, writing the PRD and structuring the project; Claude Design for the hi-fi prototypes |
| Illustrations | Gemini, turning photos of the real menu items into watercolour paintings, guided by a watercolour skill (`watercolor-obj`) from https://github.com/morikyl/skills/tree/main/watercolor-skills |
| Build | Claude Code |
| Code | Next.js, React and TypeScript, deployed on Vercel. Vitest for unit tests, Playwright for end-to-end tests. |

## Run locally

```bash
npm install
npm run dev    # http://localhost:3000
```
