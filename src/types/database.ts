export interface Product {
  id: string
  name: string
  description: string
  price: number
  images: string[]
  category: string
  colors: string[]
  sizes: string[]
  in_stock: boolean
  created_at: string
}

export interface CartItem {
  id: string
  user_id: string
  product_id: string
  quantity: number
  selected_color: string
  selected_size: string
  created_at: string
  product?: Product
}

export interface Order {
  id: string
  user_id: string
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  total_amount: number
  shipping_address: {
    street: string
    city: string
    state: string
    zip: string
    country: string
  }
  payment_method: string
  created_at: string
  updated_at: string
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  quantity: number
  price_at_purchase: number
  selected_color: string
  selected_size: string
}

export interface User {
  id: string
  email: string
  full_name: string
  phone?: string
  created_at: string
  updated_at: string
}