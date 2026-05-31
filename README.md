# BTCPFC Order Book

A live order book for the BTCPFC perpetual contract. It connects to BTSE over WebSocket, keeps the book in sync, and renders updates in the browser.

## Preview

| Mobile | Desktop |
| --- | --- |
| ![Mobile preview (dark)](public/iPhone-14-PRO-MAX.png) | ![Desktop preview (dark)](public/Macbook-Air.png) |
| ![Mobile preview (light)](public/iPhone-14-PRO-light.png) | ![Desktop preview (light)](public/Macbook-Air-light.png) |

## Features

- Top 8 bid and ask levels with price, size, and running total
- Depth bars showing how much size is stacked at each level
- Last traded price with up/down color cues
- Flash animations when a level is new or the size changes
- Connection status and a manual reconnect button
- Auto-resubscribe when updates fall out of sync

## Tech stack

| Category | Technology |
| --- | --- |
| Framework | React 19 + TypeScript |
| Build | Vite 8 |
| Styling | Tailwind CSS 4 |

## Getting started

```bash
npm install
npm run dev
```

Other scripts:

```bash
npm run build    # type-check and build for production
npm run preview  # preview the production build
npm run lint     # run ESLint
```

## Project layout

```
src/
├── App.tsx            # app entry
├── OrderBook.tsx      # order book UI
├── useOrderBook.ts    # order book WebSocket + UI updates
├── useLastPrice.ts    # last price WebSocket
├── mergeOrderBook.ts  # order book logic, depth, flash highlights
└── format.ts          # number formatting
```

## Data sources

The app uses two BTSE WebSocket feeds:

| Data | Endpoint | Topic |
| --- | --- | --- |
| Order book | `wss://ws.btse.com/ws/oss/futures` | `update:BTCPFC` |
| Last price | `wss://ws.btse.com/ws/futures` | `tradeHistoryApi:BTCPFC` |

## Competitor reference

UI and interaction patterns were referenced from:

- [Binance — BTC/USDT Order Book](https://www.binance.com/en/orderbook/BTC_USDT)
- [BTSE — BTC-PERP Futures](https://www.btse.com/en/futures/BTC-PERP)
- [OKX — BTC/USDT Perpetual Swap](https://www.okx.com/trade-swap/btc-usdt-swap#workspaceId=1780153207445)
