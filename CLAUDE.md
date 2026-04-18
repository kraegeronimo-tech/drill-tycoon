# $DRILL - Oil Tycoon Strategy Sim

Oil empire strategy simulation game. Build rigs, hire crews, manage storage, and sell oil across 8 world regions while navigating geopolitical events and volatile oil prices.

## Tech Stack

- React 19 + Vite 7 + Tailwind CSS 4
- lightweight-charts (oil price chart -- line + OHLC modes)
- useReducer + tick loop (1 tick = 1 game day)
- Single-page app (no router, no backend)
- Self-contained -- no API keys or external services needed

## Setup

```bash
git clone https://github.com/kraegeronimo-tech/drill-tycoon.git
cd drill-tycoon
npm install
npm run dev
```

## Environment Variables

None required. The game is fully self-contained.

## Deployment

Not yet deployed to Vercel.

## Game Features

- 8 world regions: Permian Basin (free start), Gulf of Mexico, North Sea, Persian Gulf, Siberia, West Africa, Arctic, Venezuela
- GBM oil price engine with regime switching
- Geopolitical events system
- Rig building, crew hiring, storage management, oil selling
- Inline SVG world map with interactive regions
- localStorage auto-save every 30 ticks

## Key Notes

- Theme: Bloomberg Terminal meets Risk -- dark navy (#020817, #0B1120), amber/gold accents, sharp borders, no rounded corners.
- Fonts: Inter (body) + JetBrains Mono (data), tabular-nums everywhere.
- State: useReducer with tick-based game loop. 1 tick = 1 game day.
- Phase 1 is complete (boot sequence, main menu, world map, dashboard, sidebar, price chart, events, sell oil, build rigs, hire crew).
- Phases 2-4 are pending (contracts, region detail, save engine, animations, mobile responsive).
