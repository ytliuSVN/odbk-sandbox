import { useEffect, useRef, useState } from 'react'
import {
  OrderBookEngine,
  type OrderBookPayload,
  type OrderBookView,
} from './mergeOrderBook'

const WS_URL = 'wss://ws.btse.com/ws/oss/futures'
const TOPIC = 'update:BTCPFC'

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected'

type WsEnvelope = {
  topic?: string
  data?: OrderBookPayload
}

export function useOrderBook() {
  const [view, setView] = useState<OrderBookView>({
    bids: [],
    asks: [],
    midPrice: null,
  })
  const [status, setStatus] = useState<ConnectionStatus>('disconnected')

  const engineRef = useRef(new OrderBookEngine())

  useEffect(() => {
    engineRef.current = new OrderBookEngine()
    setView({ bids: [], asks: [], midPrice: null })
    setStatus('connecting')

    const engine = engineRef.current
    const ws = new WebSocket(WS_URL)

    ws.onopen = () => {
      setStatus('connected')
      ws.send(
        JSON.stringify({
          op: 'subscribe',
          args: [TOPIC],
        }),
      )
    }

    ws.onmessage = (event) => {
      console.log('onmessage', event)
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

        if (data.type === 'snapshot') {
          engine.applySnapshot(data)
        } else if (data.type === 'delta') {
          engine.applyDelta(data)
        } else {
          return
        }

        setView(engine.getView())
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
      ws.close()
    }
  }, [])

  return { view, status }
}
