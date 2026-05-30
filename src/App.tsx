import { useCallback, useState } from 'react'
import { formatNumber } from './format'
import type { MidTrend } from './mergeOrderBook'
import { useLastPrice } from './useLastPrice'
import { useOrderBook } from './useOrderBook'

const STATUS_LABEL = {
  connecting: '連線中…',
  connected: '已連線',
  disconnected: '已斷線',
} as const

const LAST_PRICE_TREND_CLASS: Record<
  MidTrend,
  { text: string; bg: string }
> = {
  up: {
    text: 'text-[#00b15d]',
    bg: 'bg-[rgba(16,186,104,0.12)]',
  },
  down: {
    text: 'text-[#FF5B5A]',
    bg: 'bg-[rgba(255,90,90,0.12)]',
  },
  same: {
    text: 'text-[#F0F4F8]',
    bg: 'bg-[rgba(134,152,170,0.12)]',
  },
}

export default function App() {
  const [connectKey, setConnectKey] = useState(0)
  const { view, status } = useOrderBook(connectKey)
  const { lastPrice, trend } = useLastPrice(connectKey)

  const reconnect = useCallback(() => {
    setConnectKey((k) => k + 1)
  }, [])

  const lastPriceText =
    lastPrice !== null ? formatNumber(lastPrice) : '—'
  const lastPriceStyle =
    trend !== null
      ? LAST_PRICE_TREND_CLASS[trend]
      : { text: 'text-[#F0F4F8]', bg: 'bg-[rgba(134,152,170,0.12)]' }

  return (
    <main className="flex min-h-screen items-center justify-center p-8">
      <div className="w-full max-w-2xl rounded-lg border border-[#2a3b5f] bg-[#182235] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">Order Book - BTCPFC</h1>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span
              className={
                status === 'connected'
                  ? 'text-[#00b15d]'
                  : status === 'connecting'
                    ? 'text-[#8698aa]'
                    : 'text-[#FF5B5A]'
              }
            >
              {STATUS_LABEL[status]}
            </span>
            <button
              type="button"
              onClick={reconnect}
              className="rounded border border-[#8698aa] px-3 py-1.5 text-[#F0F4F8] transition hover:bg-[#1E3059]"
            >
              重新連線
            </button>
          </div>
        </div>

        <div
          className={`mt-4 rounded-lg px-4 py-3 text-center ${lastPriceStyle.bg}`}
        >
          <div className="text-xs text-[#8698aa]">最新成交價 (Last Price)</div>
          <div
            className={`mt-1 text-2xl font-semibold tabular-nums ${lastPriceStyle.text}`}
          >
            {lastPriceText}
          </div>
        </div>

        <div className="mt-3 rounded bg-[#111826] px-3 py-2 text-sm">
          Mid Price:{' '}
          {view.midPrice !== null ? formatNumber(view.midPrice) : '—'}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <section>
            <h2 className="text-sm font-medium text-[#8698aa]">Bids</h2>
            {view.bids.length === 0 ? (
              <p className="mt-2 text-sm text-[#8698aa]">等待資料…</p>
            ) : (
              <ul className="mt-2 space-y-1 text-sm">
                {view.bids.map((row) => (
                  <li
                    key={`bid-${row.price}-${row.flashKey ?? 0}`}
                    className="grid grid-cols-4 gap-2"
                  >
                    <span className="text-[#00b15d]">
                      {formatNumber(row.price)}
                      {row.rowFlash ? ' *' : ''}
                    </span>
                    <span className="text-right">
                      {formatNumber(row.size)}
                      {row.sizeFlash === 'up'
                        ? ' ↑'
                        : row.sizeFlash === 'down'
                          ? ' ↓'
                          : ''}
                    </span>
                    <span className="text-right">
                      {formatNumber(row.total)}
                    </span>
                    <span className="text-right">
                      {row.depthPercent.toFixed(1)}%
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2 className="text-sm font-medium text-[#8698aa]">Asks</h2>
            {view.asks.length === 0 ? (
              <p className="mt-2 text-sm text-[#8698aa]">等待資料…</p>
            ) : (
              <ul className="mt-2 space-y-1 text-sm">
                {view.asks.map((row) => (
                  <li
                    key={`ask-${row.price}-${row.flashKey ?? 0}`}
                    className="grid grid-cols-4 gap-2"
                  >
                    <span className="text-[#FF5B5A]">
                      {formatNumber(row.price)}
                      {row.rowFlash ? ' *' : ''}
                    </span>
                    <span className="text-right">
                      {formatNumber(row.size)}
                      {row.sizeFlash === 'up'
                        ? ' ↑'
                        : row.sizeFlash === 'down'
                          ? ' ↓'
                          : ''}
                    </span>
                    <span className="text-right">
                      {formatNumber(row.total)}
                    </span>
                    <span className="text-right">
                      {row.depthPercent.toFixed(1)}%
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}
