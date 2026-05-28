import { formatNumber } from './format'
import { OrderBookEngine, type OrderBookPayload } from './mergeOrderBook'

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

  return (
    <main className="flex min-h-screen items-center justify-center p-8">
      <div className="w-full max-w-2xl rounded-lg border border-[#2a3b5f] bg-[#182235] p-6">

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <section>
            <h2 className="text-sm font-medium text-[#8698aa]">Bids</h2>
            <ul className="mt-2 space-y-1 text-sm">
              {view.bids.map((row) => (
                <li key={`bid-${row.price}`} className="flex justify-between">
                  <span>{formatNumber(row.price)}</span>
                  <span>{formatNumber(row.size)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-sm font-medium text-[#8698aa]">Asks</h2>
            <ul className="mt-2 space-y-1 text-sm">
              {view.asks.map((row) => (
                <li key={`ask-${row.price}`} className="flex justify-between">
                  <span>{formatNumber(row.price)}</span>
                  <span>{formatNumber(row.size)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  )
}