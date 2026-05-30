import { useEffect, useRef, useState } from 'react'
import {
  applyDisplayHighlights,
  OrderBookEngine,
  shouldAcceptPayload,
  type OrderBookPayload,
  type OrderBookView,
} from './mergeOrderBook'

const WS_URL = 'wss://ws.btse.com/ws/oss/futures'
const TOPIC = 'update:BTCPFC'
/** 畫面更新間隔 */
const RENDER_INTERVAL_MS = 1000

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected'

type WsEnvelope = {
  topic?: string
  data?: OrderBookPayload
}

const EMPTY_ORDER_BOOK_VIEW: OrderBookView = {
  bids: [],
  asks: [],
  midPrice: null,
}

export function useOrderBook(connectKey: number) {
  const [view, setView] = useState(EMPTY_ORDER_BOOK_VIEW)
  const [status, setStatus] = useState<ConnectionStatus>('connecting')
  const [prevConnectKey, setPrevConnectKey] = useState(connectKey)

  const engineRef = useRef(new OrderBookEngine())

  if (connectKey !== prevConnectKey) {
    setPrevConnectKey(connectKey)
    setView(EMPTY_ORDER_BOOK_VIEW)
    setStatus('connecting')
  }

  useEffect(() => {
    engineRef.current = new OrderBookEngine()
    let engine = engineRef.current
    const ws = new WebSocket(WS_URL)
    let lastSeqNum: number | null = null
    const prevBids = new Map<string, string>()
    const prevAsks = new Map<string, string>()
    const flashKeys = new Map<string, number>()

    const resetDisplayMemory = () => {
      prevBids.clear()
      prevAsks.clear()
      flashKeys.clear()
    }

    const publish = () => {
      const raw = engine.getView()
      const bids = applyDisplayHighlights(
        prevBids,
        raw.bids,
        flashKeys,
        'bid',
      )
      const asks = applyDisplayHighlights(
        prevAsks,
        raw.asks,
        flashKeys,
        'ask',
      )
      prevBids.clear()
      prevAsks.clear()
      for (const row of bids) prevBids.set(row.price, row.size)
      for (const row of asks) prevAsks.set(row.price, row.size)
      setView({ ...raw, bids, asks })
    }

    const subscribe = () => {
      ws.send(
        JSON.stringify({
          op: 'subscribe',
          args: [TOPIC],
        }),
      )
    }

    const resubscribe = () => {
      lastSeqNum = null
      resetDisplayMemory()
      engine = new OrderBookEngine()
      engineRef.current = engine
      setView(EMPTY_ORDER_BOOK_VIEW)
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            op: 'unsubscribe',
            args: [TOPIC],
          }),
        )
        subscribe()
      }
    }

    let lastRenderAt = 0
    let renderTimer: ReturnType<typeof setTimeout> | null = null

    const schedulePublish = (immediate = false) => {
      const flush = () => {
        lastRenderAt = Date.now()
        renderTimer = null
        publish()
      }

      if (immediate) {
        if (renderTimer !== null) {
          clearTimeout(renderTimer)
          renderTimer = null
        }
        flush()
        return
      }

      const elapsed = Date.now() - lastRenderAt
      if (elapsed >= RENDER_INTERVAL_MS) {
        if (renderTimer !== null) {
          clearTimeout(renderTimer)
          renderTimer = null
        }
        flush()
        return
      }

      if (renderTimer !== null) return

      renderTimer = setTimeout(flush, RENDER_INTERVAL_MS - elapsed)
    }

    ws.onopen = () => {
      setStatus('connected')
      subscribe()
    }

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data as string) as WsEnvelope
        const data = msg.data
        if (!data || data.type === undefined) return
        if (
          typeof data.seqNum !== 'number' ||
          typeof data.prevSeqNum !== 'number'
        ) {
          return
        }

        if (!shouldAcceptPayload(data, lastSeqNum)) {
          resubscribe()
          return
        }

        if (data.type === 'snapshot') {
          resetDisplayMemory()
          engine.applySnapshot(data)
          schedulePublish(true)
        } else if (data.type === 'delta') {
          engine.applyDelta(data)
          schedulePublish()
        } else {
          return
        }

        lastSeqNum = data.seqNum
      } catch {
        // ignore malformed packets
      }
    }

    ws.onerror = () => {
      setStatus('disconnected')
    }

    ws.onclose = () => {
      setStatus('disconnected')
    }

    return () => {
      if (renderTimer !== null) clearTimeout(renderTimer)
      ws.close()
    }
  }, [connectKey])

  return { view, status }
}
