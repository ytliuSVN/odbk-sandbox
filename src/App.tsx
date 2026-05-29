import { formatNumber } from './format'
import {
  applyDisplayHighlights,
  getMidTrend,
  type DisplayRow,
  type MidTrend,
  OrderBookEngine,
  shouldAcceptPayload,
  type OrderBookPayload,
} from './mergeOrderBook'

export default function App() {
  const engine = new OrderBookEngine()

  const snapshot: OrderBookPayload = {
    type: 'snapshot',
    seqNum: 1,
    prevSeqNum: 0,
    bids: [
      ['68000', '1.2'],
      ['67999.5', '0.8'],
      ['67998', '2.1'],
    ],
    asks: [
      ['68001', '1.5'],
      ['68002', '0.6'],
      ['68003.5', '3.2'],
    ],
  }

  const delta: OrderBookPayload = {
    type: 'delta',
    seqNum: 2,
    prevSeqNum: 1,
    bids: [
      ['67999.5', '1.1'],
      ['67998', '0'],
    ],
    asks: [
      ['68002', '1.4'],
      ['68004', '0.5'],
    ],
  }

  engine.applySnapshot(snapshot)
  engine.applyDelta(delta)
  const view = engine.getView()

  const prevBids = new Map<string, string>([
    ['68000', '1.0'],
    ['67999.5', '1.1'],
  ])
  const flashKeys = new Map<string, number>()
  const highlightedBids = applyDisplayHighlights(
    prevBids,
    view.bids,
    flashKeys,
    'bid',
  )

  const trend = getMidTrend(view.midPrice, 68000.2)
  const trendText: Record<MidTrend, string> = {
    up: 'up',
    down: 'down',
    same: 'same',
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-8">
      <div className="w-full max-w-2xl rounded-lg border border-[#2a3b5f] bg-[#182235] p-6">

        <div className="mt-3 rounded bg-[#111826] px-3 py-2 text-sm">
          Mid Price: {view.midPrice !== null ? formatNumber(view.midPrice) : '—'}
        </div>
        <div className="mt-2 rounded bg-[#111826] px-3 py-2 text-sm">
          Mid Trend（vs 68000.2）: {trend !== null ? trendText[trend] : '—'}
        </div>
        <div className="mt-2 rounded bg-[#111826] px-3 py-2 text-sm">
          Seq check（last=1）: {shouldAcceptPayload(delta, 1) ? 'accept' : 'reject'}
          {' / '}
          Seq check（last=99）:{' '}
          {shouldAcceptPayload(delta, 99) ? 'accept' : 'reject'}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <section>
            <h2 className="text-sm font-medium text-[#8698aa]">Bids</h2>
            <ul className="mt-2 space-y-1 text-sm">
              {highlightedBids.map((row: DisplayRow) => (
                <li key={`bid-${row.price}`} className="grid grid-cols-4 gap-2">
                  <span>{formatNumber(row.price)}</span>
                  <span className="text-right">{formatNumber(row.size)}</span>
                  <span className="text-right">{formatNumber(row.total)}</span>
                  <span className="text-right">
                    {row.depthPercent.toFixed(1)}%
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-2 text-xs text-[#8698aa]">
              highlight flags:{' '}
              {highlightedBids
                .map((row) =>
                  `${row.price}:${row.rowFlash ? 'row' : row.sizeFlash ?? 'none'}`,
                )
                .join(', ')}
            </div>
          </section>

          <section>
            <h2 className="text-sm font-medium text-[#8698aa]">Asks</h2>
            <ul className="mt-2 space-y-1 text-sm">
              {view.asks.map((row) => (
                <li key={`ask-${row.price}`} className="grid grid-cols-4 gap-2">
                  <span>{formatNumber(row.price)}</span>
                  <span className="text-right">{formatNumber(row.size)}</span>
                  <span className="text-right">{formatNumber(row.total)}</span>
                  <span className="text-right">
                    {row.depthPercent.toFixed(1)}%
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  )
}