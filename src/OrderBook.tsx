import { useCallback, useState } from 'react'
import { IoArrowUpOutline } from 'react-icons/io5'
import { formatNumber } from './format'
import type { DisplayRow, MidTrend } from './mergeOrderBook'
import { useLastPrice } from './useLastPrice'
import { useOrderBook, type ConnectionStatus } from './useOrderBook'

const STATUS_LABEL: Record<ConnectionStatus, string> = {
  connecting: 'Connecting…',
  connected: 'Connected',
  disconnected: 'Disconnected',
}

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

function QuoteTable({
  title,
  rows,
  side,
}: {
  title: string
  rows: DisplayRow[]
  side: 'bid' | 'ask'
}) {
  const priceClass = side === 'bid' ? 'text-[#00b15d]' : 'text-[#FF5B5A]'
  const barClass =
    side === 'bid'
      ? 'bg-[rgba(16,186,104,0.12)]'
      : 'bg-[rgba(255,90,90,0.12)]'

  return (
    <section className="min-w-0 flex-1">
      <h2 className="mb-2 text-sm font-medium text-[#8698aa]">{title}</h2>
      <table className="w-full table-fixed border-collapse text-sm">
        <thead>
          <tr className="text-[#8698aa]">
            <th className="pb-2 text-left font-medium">Price</th>
            <th className="pb-2 text-right font-medium">Size</th>
            <th className="pb-2 text-right font-medium">Total</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={3} className="py-6 text-center text-[#8698aa]">
                Waiting for data…
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr
                key={`${side}-${row.price}-${row.flashKey ?? 0}`}
                className="group h-9 hover:bg-[#1E3059]"
              >
                <td colSpan={3} className="p-0 align-middle">
                  <div className="relative flex h-9 items-center px-0">
                    <div
                      className={`pointer-events-none absolute inset-y-0 right-0 ${barClass}`}
                      style={{ width: `${row.depthPercent}%` }}
                      aria-hidden
                    />
                    {row.rowFlash ? (
                      <div
                        className={`pointer-events-none absolute inset-0 z-[5] ${
                          side === 'bid'
                            ? 'ob-flash-row-bid'
                            : 'ob-flash-row-ask'
                        }`}
                        aria-hidden
                      />
                    ) : null}
                    <span
                      className={`relative z-10 w-1/3 font-medium ${priceClass}`}
                    >
                      {formatNumber(row.price)}
                    </span>
                    <span
                      className={`relative z-10 w-1/3 text-right ${
                        row.sizeFlash === 'up'
                          ? 'ob-flash-size-up'
                          : row.sizeFlash === 'down'
                            ? 'ob-flash-size-down'
                            : ''
                      }`}
                    >
                      {formatNumber(row.size)}
                    </span>
                    <span className="relative z-10 w-1/3 text-right">
                      {formatNumber(row.total)}
                    </span>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </section>
  )
}

function LastPriceBanner({
  lastPriceText,
  style,
  trend,
  className = '',
}: {
  lastPriceText: string
  style: { text: string; bg: string }
  trend: MidTrend | null
  className?: string
}) {
  return (
    <div
      className={`rounded-lg px-4 py-3 text-center ${style.bg} ${className}`}
    >
      <div className="text-xs text-[#8698aa]">Last Price</div>
      <div className="mt-1 flex items-center justify-center gap-1">
        <span
          className={`text-2xl font-semibold tabular-nums ${style.text}`}
        >
          {lastPriceText}
        </span>
        {trend === 'up' ? (
          <IoArrowUpOutline className={`text-xl ${style.text}`} />
        ) : trend === 'down' ? (
          <IoArrowUpOutline
            className={`rotate-180 text-xl ${style.text}`}
          />
        ) : null}
      </div>
    </div>
  )
}

export default function OrderBook() {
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
    <div className="mx-auto min-h-screen max-w-5xl px-4 py-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Order Book - BTCPFC</h1>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`text-sm ${
              status === 'connected'
                ? 'text-[#00b15d]'
                : status === 'connecting'
                  ? 'text-[#8698aa]'
                  : 'text-[#FF5B5A]'
            }`}
          >
            {STATUS_LABEL[status]}
          </span>
          <button
            type="button"
            onClick={reconnect}
            className="rounded border border-[#8698aa] px-3 py-1.5 text-sm text-[#F0F4F8] transition hover:bg-[#1E3059]"
          >
            Reconnect
          </button>
        </div>
      </header>

      <LastPriceBanner
        lastPriceText={lastPriceText}
        style={lastPriceStyle}
        trend={trend}
        className="mb-4 hidden lg:block"
      />

      <div className="flex flex-col gap-8 lg:flex-row lg:gap-6">
        <QuoteTable title="Asks" rows={view.asks} side="ask" />
        <LastPriceBanner
          lastPriceText={lastPriceText}
          style={lastPriceStyle}
          trend={trend}
          className="lg:hidden"
        />
        <QuoteTable title="Bids" rows={view.bids} side="bid" />
      </div>
    </div>
  )
}
