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
  total: number
  depthPercent: number
}

export type OrderBookView = {
  bids: DisplayRow[]
  asks: DisplayRow[]
  midPrice: number | null
}

const DISPLAY_LEVELS = 8

/** snapshot 一律接受；delta 須 prevSeqNum 接續本地 lastSeqNum */
export function shouldAcceptPayload(
  payload: OrderBookPayload,
  lastSeqNum: number | null,
): boolean {
  if (payload.type === 'snapshot') return true
  if (lastSeqNum === null) return false
  return payload.prevSeqNum === lastSeqNum
}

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

  const top = entries.slice(0, DISPLAY_LEVELS)
  let cumulative = 0
  const withTotals = top.map((entry) => {
    cumulative += entry.sizeNum
    return {
      price: entry.price,
      size: entry.size,
      total: cumulative,
      depthPercent: 0,
    }
  })

  const maxTotal = withTotals.at(-1)?.total ?? 0
  return withTotals.map((row) => ({
    ...row,
    depthPercent: maxTotal > 0 ? (row.total / maxTotal) * 100 : 0,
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
    const bids = buildSideRows(this.bids, 'bid')
    const asks = buildSideRows(this.asks, 'ask')
    const bestBid = bids[0] ? parseFloat(bids[0].price) : null
    const bestAsk = asks[0] ? parseFloat(asks[0].price) : null
    const midPrice =
      bestBid !== null && bestAsk !== null ? (bestBid + bestAsk) / 2 : null

    return {
      bids,
      asks,
      midPrice,
    }
  }
}
