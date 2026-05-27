import { formatNumber } from './format'

export default function App() {
  const samples: Array<string | number> = [12345.6789, '9876543.21', 'oops']

  return (
    <main className="flex min-h-screen items-center justify-center p-8">
      <div className="w-full max-w-xl rounded-lg border border-[#2a3b5f] bg-[#182235] p-6">
        <ul className="mt-4 space-y-2 text-sm">
          {samples.map((value, idx) => (
            <li key={idx} className="flex items-center justify-between">
              <span className="text-[#8698aa]">輸入：{String(value)}</span>
              <span className="font-medium">{formatNumber(value)}</span>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
