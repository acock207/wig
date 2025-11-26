import { useEffect, useMemo, useRef, useState } from 'react'
import { MessageCircle, X, Send } from 'lucide-react'

type ChatMessage = { role: 'user' | 'assistant'; content: string }

const canned: Record<string, string> = {
  shipping: 'We offer fast shipping and flexible 45‑day returns. Standard shipping is free. Expedited options are available at checkout.',
  stock: 'Most styles are in stock. If a product shows “In Stock”, it ships within 1–2 business days. Limited colors may have short lead times.',
  returns: 'Returns are accepted within 45 days in original condition. Contact support for exchanges or assistance.',
}

function recommendFromBrowsing() {
  const lastCategory = localStorage.getItem('lastCategory') || ''
  const lastProduct = localStorage.getItem('lastProductName') || ''
  if (lastProduct) {
    return `Based on your interest in “${lastProduct}”, consider similar styles in ${lastCategory || 'our curated collections'}. Try Lace Front for natural hairlines or Human Hair for premium feel.`
  }
  if (lastCategory) {
    return `Looking for ${lastCategory.replace('-', ' ')} styles? Explore our top picks with true‑to‑life color imagery and customer photos.`
  }
  return 'Tell me the look you want (e.g., long wavy human hair, jeri curl, lace front) and I’ll recommend options.'
}

export default function ChatAssistant() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([{
    role: 'assistant',
    content: 'Hi! I’m your Wig Expert. Ask about shipping, stock, or get style recommendations.',
  }, { role: 'assistant', content: recommendFromBrowsing() }])
  const panelRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (open && panelRef.current) {
      panelRef.current.scrollTop = panelRef.current.scrollHeight
    }
  }, [open, messages])

  const aiEndpoint = import.meta.env.VITE_AI_ENDPOINT || ''

  const tryAiRespond = async (text: string) => {
    if (!aiEndpoint) return null
    try {
      const res = await fetch(aiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: 'You are a helpful wig shopping assistant. Provide concise, trustworthy recommendations. If unsure, ask a follow-up.' },
            { role: 'user', content: text },
          ],
        }),
      })
      if (!res.ok) throw new Error('AI endpoint error')
      const data = await res.json()
      return (data.reply || data.content || '').toString()
    } catch (e) {
      return null
    }
  }

  const reply = (text: string) => {
    const q = text.toLowerCase()
    if (q.includes('ship')) return canned.shipping
    if (q.includes('stock') || q.includes('available')) return canned.stock
    if (q.includes('return')) return canned.returns
    if (q.includes('recommend') || q.includes('suggest') || q.includes('style')) return recommendFromBrowsing()
    return 'I can help with styles, colors, length, and cap types. Try asking: “Recommend long human hair with lace front in chestnut.”'
  }

  const onSend = async () => {
    const trimmed = input.trim()
    if (!trimmed) return
    const userMsg: ChatMessage = { role: 'user', content: trimmed }
    setMessages(prev => [...prev, userMsg])
    const ai = await tryAiRespond(trimmed)
    const assistantMsg: ChatMessage = { role: 'assistant', content: ai || reply(trimmed) }
    setMessages(prev => [...prev, assistantMsg])
    setInput('')
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!open && (
        <button
          aria-label="Open Support"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-full shadow-lg bg-gray-900 text-nearwhite hover:bg-black"
        >
          <MessageCircle className="h-5 w-5" />
          Ask an Expert
        </button>
      )}
      {open && (
        <div className="w-[320px] sm:w-[360px] rounded-xl shadow-2xl border bg-white dark:bg-gray-800 dark:border-gray-700 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-purple-600 text-white">
            <div className="font-semibold">Wig Expert Assistant</div>
            <button onClick={() => setOpen(false)} className="hover:opacity-80">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div ref={panelRef} className="max-h-64 overflow-y-auto px-4 py-3 space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'text-right' : 'text-left'}>
                <div className={`inline-block px-3 py-2 rounded-lg text-sm ${m.role === 'user' ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-gray-700 dark:text-gray-100'}`}>{m.content}</div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 px-3 py-3 border-t dark:border-gray-700">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') onSend() }}
              placeholder="Ask about styles, shipping, stock…"
              className="flex-1 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-900 dark:border-gray-700 dark:text-gray-100"
            />
            <button onClick={onSend} className="p-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700">
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
