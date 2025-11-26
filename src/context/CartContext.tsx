import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { Product } from '../types/database'

type CartEntry = {
  id: string
  product: Product
  quantity: number
  selected_color?: string
  selected_size?: string
  selected_density?: string
  lace_color?: string
  bundle?: string[]
}

type CartState = {
  items: CartEntry[]
  add: (
    product: Product,
    quantity: number,
    selected_color?: string,
    selected_size?: string,
    selected_density?: string,
    lace_color?: string,
    bundle?: string[]
  ) => void
  update: (id: string, quantity: number) => void
  remove: (id: string) => void
  clear: () => void
  totalItems: number
  totalPrice: number
}

const CartContext = createContext<CartState | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartEntry[]>(() => {
    try {
      const raw = localStorage.getItem('cart')
      if (raw) return JSON.parse(raw)
    } catch {}
    return []
  })

  useEffect(() => {
    try { localStorage.setItem('cart', JSON.stringify(items)) } catch {}
  }, [items])

  const add: CartState['add'] = (product, quantity, selected_color, selected_size, selected_density, lace_color, bundle) => {
    const key = `${product.id}:${selected_color || ''}:${selected_size || ''}:${selected_density || ''}:${lace_color || ''}`
    const existing = items.find(i => i.id === key)
    if (existing) {
      setItems(prev => prev.map(i => i.id === key ? { ...i, quantity: i.quantity + quantity } : i))
    } else {
      setItems(prev => [...prev, { id: key, product, quantity, selected_color, selected_size, selected_density, lace_color, bundle }])
    }
  }

  const update: CartState['update'] = (id, quantity) => {
    if (quantity < 1) return
    setItems(prev => prev.map(i => i.id === id ? { ...i, quantity } : i))
  }

  const remove: CartState['remove'] = (id) => {
    setItems(prev => prev.filter(i => i.id !== id))
  }

  const clear: CartState['clear'] = () => {
    setItems([])
  }

  const totalItems = useMemo(() => items.reduce((t, i) => t + i.quantity, 0), [items])
  const totalPrice = useMemo(() => items.reduce((t, i) => t + i.product.price * i.quantity, 0), [items])

  const value: CartState = { items, add, update, remove, clear, totalItems, totalPrice }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (ctx) return ctx
  return {
    items: [],
    add: () => {},
    update: () => {},
    remove: () => {},
    clear: () => {},
    totalItems: 0,
    totalPrice: 0,
  }
}
