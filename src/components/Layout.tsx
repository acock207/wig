import { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, User, LogOut, Sun, Moon, Instagram, Facebook, Youtube, Twitter } from 'lucide-react'
import { supabase } from '../lib/supabase'
import ChatAssistant from './ChatAssistant'
import { useTheme } from '../hooks/useTheme'
import { useCart } from '../context/CartContext'
import RouteSpinner from './RouteSpinner'

interface LayoutProps {
  children: ReactNode
  user: any | null
}

export default function Layout({ children, user }: LayoutProps) {
  const navigate = useNavigate()
  const { theme, toggleTheme, isDark } = useTheme()
  const { totalItems } = useCart()
  const displayName = (user && (user.user_metadata?.full_name || user.full_name || user.email)) || 'Account'

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut()
    }
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 dark:text-gray-100 transition-colors duration-300">
      <div className="bg-gray-900 text-nearwhite">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 text-sm flex items-center justify-between">
          <span className="font-medium">Seasonal Must‑Haves</span>
          <div className="flex items-center gap-4">
            <Link to="/products" className="accent-lilac hover:text-white">Shop Now</Link>
            <button onClick={toggleTheme} className="rounded-full bg-white/10 hover:bg-white/20 px-2 py-1 flex items-center gap-1">
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              <span className="text-xs">{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
      
      <nav className="bg-white border-b shadow-sm">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <Link to="/" className="text-2xl font-bold text-purple-600">
                WigShop
              </Link>
              <div className="hidden space-x-6 md:flex">
                <Link to="/products" className="text-gray-700 transition-colors hover:text-purple-600">
                  All Wigs
                </Link>
                <Link to="/products?category=human-hair" className="text-gray-700 transition-colors hover:text-purple-600">
                  Human Hair
                </Link>
                <Link to="/products?category=synthetic" className="text-gray-700 transition-colors hover:text-purple-600">
                  Synthetic
                </Link>
                <Link to="/products?category=lace-front" className="text-gray-700 transition-colors hover:text-purple-600">
                  Lace Front
                </Link>
                <Link to="/products?category=curly" className="text-gray-700 transition-colors hover:text-purple-600">
                  Curly
                </Link>
                <Link to="/products?category=long" className="text-gray-700 transition-colors hover:text-purple-600">
                  Long
                </Link>
                <Link to="/support" className="text-gray-700 transition-colors hover:text-purple-600">
                  Support
                </Link>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Link to="/cart" className="relative p-2 text-gray-700 transition-colors hover:text-purple-600">
                <ShoppingCart className="w-6 h-6" />
                <span className="flex absolute -top-1 -right-1 justify-center items-center w-5 h-5 text-xs text-white bg-purple-600 rounded-full">
                  {totalItems}
                </span>
              </Link>
              
              {user ? (
                <div className="flex items-center space-x-4">
                  <Link to="/account" className="flex items-center space-x-2 text-gray-700 transition-colors hover:text-purple-600">
                    <User className="w-5 h-5" />
                    <span className="hidden md:block">{displayName}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 text-gray-700 transition-colors hover:text-purple-600"
                  >
                    <LogOut className="w-5 h-5" />
                    <span className="hidden md:block">Logout</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link to="/login" className="text-gray-700 transition-colors hover:text-purple-600">
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="px-4 py-2 text-white bg-purple-600 rounded-lg transition-colors hover:bg-purple-700"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="px-4 py-8 mx-auto max-w-7xl sm:px-6 lg:px-8">
        <RouteSpinner />
        {children}
      </main>

      <footer className="mt-16 text-white bg-gray-900">
        <div className="px-4 py-12 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <div>
              <h3 className="mb-4 text-lg font-semibold">WigShop</h3>
              <p className="text-gray-400">Premium quality wigs for every style and occasion.</p>
            </div>
            <div>
              <h4 className="mb-4 font-semibold">Categories</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/products?category=synthetic" className="hover:text-white">Synthetic Wigs</Link></li>
                <li><Link to="/products?category=human-hair" className="hover:text-white">Human Hair</Link></li>
                <li><Link to="/products?category=lace-front" className="hover:text-white">Lace Front</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4 font-semibold">Customer Service</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/account" className="hover:text-white">My Account</Link></li>
                <li><Link to="/account/orders" className="hover:text-white">Order History</Link></li>
                <li><Link to="#" className="hover:text-white">Contact Us</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4 font-semibold">Follow Us</h4>
              <div className="flex items-center gap-3 text-gray-400">
                <a href="#" aria-label="Instagram" className="hover:text-white"><Instagram className="h-5 w-5" /></a>
                <a href="#" aria-label="Facebook" className="hover:text-white"><Facebook className="h-5 w-5" /></a>
                <a href="#" aria-label="Twitter" className="hover:text-white"><Twitter className="h-5 w-5" /></a>
                <a href="#" aria-label="YouTube" className="hover:text-white"><Youtube className="h-5 w-5" /></a>
              </div>
            </div>
          </div>
          <div className="pt-8 mt-8 text-center text-gray-400 border-t border-gray-800">
            <p>&copy; 2024 WigShop. All rights reserved.</p>
          </div>
        </div>
      </footer>
      <ChatAssistant />
    </div>
  )
}
