import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

import Layout from './components/Layout'
import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Account from './pages/Account'
import Login from './pages/Login'
import Register from './pages/Register'
import Support from './pages/Support'
import { CartProvider } from './context/CartContext'
import LoadingScreen from './components/LoadingScreen'

function App() {
  const [user, setUser] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)
  const [booting, setBooting] = useState(true)

  useEffect(() => {
    checkUser()
    if (supabase) {
      supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null)
      })
    } else {
      setUser(null)
    }
    const t = setTimeout(() => setBooting(false), 600)
    return () => clearTimeout(t)
  }, [])

  async function checkUser() {
    try {
      if (!supabase) {
        setUser(null)
        return
      }
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
    } catch (error) {
      console.error('Error checking user:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading || booting) {
    return (
      <LoadingScreen />
    )
  }

  return (
    <CartProvider>
      <Router>
        <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/*" element={
          <Layout user={user}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/:id" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/account" element={<Account />} />
              <Route path="/support" element={<Support />} />
            </Routes>
          </Layout>
        } />
        </Routes>
      </Router>
    </CartProvider>
  )
}

export default App
