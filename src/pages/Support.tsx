import { useEffect, useRef, useState } from 'react'
import { Send, Paperclip, LifeBuoy } from 'lucide-react'
import { findFaq } from '../lib/faqs'

type ChatMessage = { role: 'user' | 'assistant'; content: string }

export default function Support() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = localStorage.getItem('support_chat')
      if (raw) return JSON.parse(raw)
    } catch {}
    return [{ role: 'assistant', content: 'Hi! I\'m here to help with shipping, stock, sizing, returns, or style recommendations.' }]
  })
  const [input, setInput] = useState('')
  const [uploadPreview, setUploadPreview] = useState<string[]>([])
  const panelRef = useRef<HTMLDivElement | null>(null)
  const aiEndpoint = import.meta.env.VITE_AI_ENDPOINT || ''

  useEffect(() => {
    try { localStorage.setItem('support_chat', JSON.stringify(messages)) } catch {}
    if (panelRef.current) panelRef.current.scrollTop = panelRef.current.scrollHeight
  }, [messages])

  const tryAiRespond = async (text: string) => {
    if (!aiEndpoint) return null
    try {
      const res = await fetch(aiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [
          { role: 'system', content: 'You are a helpful customer support assistant for a wig store. Be concise, friendly, and trustworthy. Use store policies: fast shipping, 45‑day returns, secure checkout.' },
          { role: 'user', content: text }
        ] })
      })
      if (!res.ok) throw new Error('AI endpoint error')
      const data = await res.json()
      return (data.reply || data.content || '').toString()
    } catch { return null }
  }

  const onSend = async () => {
    const trimmed = input.trim()
    if (!trimmed) return
    const userMsg: ChatMessage = { role: 'user', content: trimmed }
    setMessages(prev => [...prev, userMsg])
    const ai = await tryAiRespond(trimmed)
    if (ai) {
      setMessages(prev => [...prev, { role: 'assistant', content: ai }])
    } else {
      const faq = findFaq(trimmed)
      const ans = faq ? faq.answer : 'I can help with shipping, stock, sizing, returns, and recommendations. Please provide details (style, length, material, color).'
      setMessages(prev => [...prev, { role: 'assistant', content: ans }])
    }
    setInput('')
  }

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    const urls: string[] = []
    Array.from(files).forEach(f => urls.push(URL.createObjectURL(f)))
    setUploadPreview(urls)
  }

  const quick = [
    'Shipping speed',
    'Stock availability',
    'Returns policy',
    'Recommend long human hair lace front',
    'Size and fit guidance',
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-2 mb-6">
        <LifeBuoy className="h-6 w-6 text-purple-600" />
        <h1 className="text-3xl font-bold">Customer Support</h1>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700">
        <div className="px-4 py-3 border-b dark:border-gray-700 flex flex-wrap gap-2">
          {quick.map(q => (
            <button key={q} onClick={() => setInput(q)} className="px-3 py-1 rounded-full border border-gray-300 text-sm hover:bg-gray-50 dark:border-gray-600 dark:text-gray-100">
              {q}
            </button>
          ))}
        </div>
        <div ref={panelRef} className="max-h-96 overflow-y-auto px-4 py-4 space-y-3">
          {messages.map((m, i) => (
            <div key={i} className={m.role === 'user' ? 'text-right' : 'text-left'}>
              <div className={`inline-block px-3 py-2 rounded-lg text-sm ${m.role === 'user' ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-gray-700 dark:text-gray-100'}`}>{m.content}</div>
            </div>
          ))}
          {uploadPreview.length > 0 && (
            <div className="grid grid-cols-2 gap-2">
              {uploadPreview.map((u, i) => (
                <img key={i} src={u} className="rounded-lg border" />
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 px-4 py-3 border-t dark:border-gray-700">
          <label className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 dark:border-gray-600">
            <Paperclip className="h-4 w-4" />
            <input type="file" multiple accept="image/*,video/*" onChange={onUpload} className="hidden" />
          </label>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') onSend() }}
            placeholder="Ask a question or describe the style you want"
            className="flex-1 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-900 dark:border-gray-700 dark:text-gray-100"
          />
          <button onClick={onSend} className="p-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700">
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

