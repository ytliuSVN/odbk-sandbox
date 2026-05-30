import { useEffect, useRef, useState } from 'react'
import { getMidTrend, type MidTrend } from './mergeOrderBook'

const WS_URL = 'wss://ws.btse.com/ws/futures'
const TOPIC = 'tradeHistoryApi:BTCPFC'

type TradeFill = {
  price: number | string
}

type WsEnvelope = {
  topic?: string
  data?: TradeFill[]
}

export function useLastPrice(connectKey: number) {
  const [lastPrice, setLastPrice] = useState<number | null>(null)
  const [trend, setTrend] = useState<MidTrend | null>(null)
  const prevPriceRef = useRef<number | null>(null)
  const [prevConnectKey, setPrevConnectKey] = useState(connectKey)

  if (connectKey !== prevConnectKey) {
    setPrevConnectKey(connectKey)
    setLastPrice(null)
    setTrend(null)
  }

  useEffect(() => {
    prevPriceRef.current = null

    const ws = new WebSocket(WS_URL)

    ws.onopen = () => {
      ws.send(
        JSON.stringify({
          op: 'subscribe',
          args: [TOPIC],
        }),
      )
    }

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data as string) as WsEnvelope
        if (!msg.data?.length) return

        const raw = msg.data[0].price
        const price =
          typeof raw === 'number' ? raw : parseFloat(String(raw))
        if (Number.isNaN(price)) return

        setTrend(getMidTrend(price, prevPriceRef.current))
        prevPriceRef.current = price
        setLastPrice(price)
      } catch {
        // ignore malformed packets
      }
    }

    return () => {
      ws.close()
    }
  }, [connectKey])

  return { lastPrice, trend }
}
