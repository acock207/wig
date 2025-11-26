import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Trash2, Plus, Minus, ShoppingCart } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { CartItem } from '../types/database'
import { useCart } from '../context/CartContext'

export default function Cart() {
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const localCart = useCart()

  useEffect(() => {
    fetchCartItems()
  }, [])

  async function fetchCartItems() {
    try {
      if (!supabase) {
        setLoading(false)
        return
      }
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setCartItems([])
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('cart_items')
        .select(`
          *,
          products (*)
        `)
        .eq('user_id', user.id)

      if (error) throw error
      
      setCartItems(data || [])
    } catch (error) {
      console.error('Error fetching cart items:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return

    try {
      if (supabase) {
        const { error } = await supabase
          .from('cart_items')
          .update({ quantity: newQuantity })
          .eq('id', itemId)
        if (error) throw error
        fetchCartItems()
      }
    } catch (error) {
      console.error('Error updating cart item:', error)
    }
  }

  const removeItem = async (itemId: string) => {
    try {
      if (supabase) {
        const { error } = await supabase
          .from('cart_items')
          .delete()
          .eq('id', itemId)
        if (error) throw error
        fetchCartItems()
      }
    } catch (error) {
      console.error('Error removing cart item:', error)
    }
  }

  const getTotalPrice = () => {
    if (!supabase || cartItems.length === 0) {
      return localCart.totalPrice
    }
    return cartItems.reduce((total, item) => {
      return total + (item.product?.price || 0) * item.quantity
    }, 0)
  }

  const getTotalItems = () => {
    if (!supabase || cartItems.length === 0) {
      return localCart.totalItems
    }
    return cartItems.reduce((total, item) => total + item.quantity, 0)
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white p-6 rounded-lg shadow-sm border flex gap-4">
              <div className="w-24 h-24 bg-gray-200 rounded-lg"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (cartItems.length === 0 && localCart.items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>
        <div className="text-center py-12">
          <ShoppingCart className="mx-auto h-16 w-16 text-gray-400 mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-600 mb-2">Add some products to get started!</p>
          {!supabase && (
            <p className="text-sm text-gray-500 mb-6">Cart requires account sign‑in. Configure Supabase keys to enable.</p>
          )}
          <Link
            to="/products"
            className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart ({getTotalItems()} items)</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {/* Render items from Supabase if available and has entries, otherwise local cart */}
          { (supabase && cartItems.length > 0) && cartItems.map((item) => (
            <div key={item.id} className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex gap-4">
                <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
                  <img
                    src={item.product?.images[0] || 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20wig%20product%20photo%2C%20professional%20lighting%2C%20clean%20background&image_size=square'}
                    alt={item.product?.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{item.product?.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">Color: {item.selected_color} • Size: {item.selected_size}</p>
                      <p className="text-lg font-semibold text-purple-600 mt-2">${item.product?.price}</p>
                    </div>
                    <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1} className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-12 text-center font-semibold">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50">
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="text-lg font-semibold">${((item.product?.price || 0) * item.quantity).toFixed(2)}</div>
                  </div>
                </div>
              </div>
            </div>
          )) }

          { (!supabase || cartItems.length === 0) && localCart.items.map((item) => (
            <div key={item.id} className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex gap-4">
                <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
                  <img
                    src={item.product.images[0] || 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20wig%20product%20photo%2C%20professional%20lighting%2C%20clean%20background&image_size=square'}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{item.product.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">Color: {item.selected_color} • Size: {item.selected_size}</p>
                      <p className="text-lg font-semibold text-purple-600 mt-2">${item.product.price}</p>
                    </div>
                    <button onClick={() => localCart.remove(item.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => localCart.update(item.id, Math.max(1, item.quantity - 1))} disabled={item.quantity <= 1} className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-12 text-center font-semibold">{item.quantity}</span>
                      <button onClick={() => localCart.update(item.id, item.quantity + 1)} className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50">
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="text-lg font-semibold">${(item.product.price * item.quantity).toFixed(2)}</div>
                  </div>
                </div>
              </div>
            </div>
          )) }
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-lg shadow-sm border sticky top-8">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            
            <div className="space-y-3 mb-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal ({getTotalItems()} items)</span>
                <span className="font-semibold">{'$' + getTotalPrice().toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span className="text-green-600">Free</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tax</span>
                <span className="font-semibold">{'$' + (getTotalPrice() * 0.08).toFixed(2)}</span>
              </div>
            </div>
            
            <div className="border-t pt-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold">Total</span>
                <span className="text-2xl font-bold text-purple-600">
                  {'$' + (getTotalPrice() * 1.08).toFixed(2)}
                </span>
              </div>
            </div>
            
            <Link
              to="/checkout"
              className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
            >
              Proceed to Checkout
            </Link>
            
            <Link
              to="/products"
              className="w-full mt-3 text-center text-purple-600 hover:text-purple-700 font-medium block"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
