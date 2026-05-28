export type QuoteTuple = [string, string]

export type OrderBookPayload = {
  bids: QuoteTuple[]
  asks: QuoteTuple[]
  type: 'snapshot' | 'delta'
  seqNum: number
  prevSeqNum: number
}

export type DisplayRow = {
  price: string
  size: string
}

export type OrderBookView = {
  bids: DisplayRow[]
  asks: DisplayRow[]
}

const DISPLAY_LEVELS = 8

function applyQuotes(map: Map<string, string>, quotes: QuoteTuple[]) {
  for (const [price, size] of quotes) {
    if (parseFloat(size) === 0) {
      map.delete(price)
    } else {
      map.set(price, size)
    }
  }
}

function buildSideRows(
  map: Map<string, string>,
  side: 'bid' | 'ask',
): DisplayRow[] {
  const entries = [...map.entries()]
    .map(([price, size]) => ({ price, size, sizeNum: parseFloat(size) }))
    .filter((entry) => entry.sizeNum > 0)

  entries.sort((a, b) => {
    const pa = parseFloat(a.price)
    const pb = parseFloat(b.price)
    return side === 'bid' ? pb - pa : pa - pb
  })

  return entries.slice(0, DISPLAY_LEVELS).map(({ price, size }) => ({
    price,
    size,
  }))
}

export class OrderBookEngine {
  private bids = new Map<string, string>()
  private asks = new Map<string, string>()

  applySnapshot(payload: OrderBookPayload) {
    this.bids.clear()
    this.asks.clear()
    this.applyDelta(payload)
  }

  applyDelta(payload: OrderBookPayload) {
    applyQuotes(this.bids, payload.bids)
    applyQuotes(this.asks, payload.asks)
  }

  getView(): OrderBookView {
    return {
      bids: buildSideRows(this.bids, 'bid'),
      asks: buildSideRows(this.asks, 'ask'),
    }
  }
}