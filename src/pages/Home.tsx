import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, ShieldCheck, Truck, Sparkles, Star } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { Product } from '../types/database'
import { FALLBACK_SQUARE, FALLBACK_LANDSCAPE } from '../utils/images'

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [bestsellers, setBestsellers] = useState<Product[]>([])
  const [loadingBest, setLoadingBest] = useState(true)

  const heroSlides = [
    {
      image: 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20woman%20modeling%20long%20curly%20synthetic%20wig%20in%20purple%20gradient%20lighting%2C%20professional%20photography%2C%20high%20fashion%20style&image_size=landscape_16_9',
      title: 'Premium Synthetic Wigs',
      subtitle: 'Natural look & feel with advanced fiber technology'
    },
    {
      image: 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20woman%20wearing%20long%20straight%20human%20hair%20wig%2C%20studio%20lighting%2C%20elegant%20pose%2C%20professional%20photography&image_size=landscape_16_9',
      title: '100% Human Hair',
      subtitle: 'Luxurious quality that moves and feels natural'
    },
    {
      image: 'https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=stylish%20woman%20modeling%20lace%20front%20wig%20with%20natural%20hairline%2C%20professional%20photography%2C%20soft%20lighting&image_size=landscape_16_9',
      title: 'Lace Front Wigs',
      subtitle: 'Undetectable hairline for the most natural look'
    }
  ]

  const aboutText = `Loyalé was founded with the shared vision to elevate the standards of haircare. Our founders set out to build a progressive brand with a reputation of authenticity — combining excellence and beauty to unite a loyal following of discerning customers globally.`

  // home-only page: keep hero rotation

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    fetchBestsellers()
  }, [])

  async function fetchBestsellers() {
    try {
      if (!supabase) {
        const mock: Product[] = [
          { id: 'mock-1', name: 'Lace Front – Natural Black', description: 'Natural hairline luxury lace front.', price: 129.99, images: ['https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20lace%20front%20wig%20product%20photo%2C%20black%20background%2C%20studio%20lighting&image_size=square'], category: 'lace-front', colors: ['natural black'], sizes: ['medium'], in_stock: true, created_at: new Date().toISOString() },
          { id: 'mock-2', name: 'Human Hair – Straight 24"', description: 'Premium straight 24" human hair.', price: 249.0, images: ['https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=premium%20human%20hair%20wig%20product%20photo%2C%20black%20background%2C%20studio%20lighting&image_size=square'], category: 'human-hair', colors: ['espresso'], sizes: ['long'], in_stock: true, created_at: new Date().toISOString() },
          { id: 'mock-3', name: 'Synthetic – Curly Glam', description: 'Lightweight curls with volume.', price: 79.99, images: ['https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=curly%20synthetic%20wig%20product%20photo%2C%20black%20background%2C%20studio%20lighting&image_size=square'], category: 'synthetic', colors: ['auburn'], sizes: ['medium'], in_stock: true, created_at: new Date().toISOString() }
        ]
        setBestsellers(mock)
        return
      }
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('in_stock', true)
        .order('created_at', { ascending: false })
        .limit(8)
      setBestsellers(data || [])
    } finally {
      setLoadingBest(false)
    }
  }

  // no product data on home-only version

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
  }

  return (
    <div className="space-y-16">
      <section className="relative h-[560px] md:h-[680px] overflow-hidden rounded-2xl bg-black">
        <div className="relative h-full">
          {heroSlides.map((slide, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                index === currentSlide ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.title}
                className="object-cover w-full h-full grayscale"
              />
              <div className="absolute inset-0 lux-grad" />
            </div>
          ))}
        </div>
        
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 p-2 rounded-full transition-colors transform -translate-y-1/2 bg-white/60 hover:bg-white"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 p-2 rounded-full transition-colors transform -translate-y-1/2 bg-white/60 hover:bg-white"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
        
        <div className="flex absolute bottom-4 left-1/2 space-x-2 transform -translate-x-1/2">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-colors ${
                index === currentSlide ? 'bg-white' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto fade-in">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div className="rounded-2xl overflow-hidden shadow-soft">
            <img
              src={FALLBACK_LANDSCAPE}
              alt="Loyalé"
              className="w-full h-full object-cover"
              onError={(e) => { e.currentTarget.src = FALLBACK_LANDSCAPE }}
            />
          </div>
          <div>
            <h2 className="text-4xl font-serif text-nearwhite mb-3">About Loyalé</h2>
            <div className="w-12 h-0.5 bg-purple-600 mb-4"></div>
            <p className="text-nearwhite/90 leading-relaxed text-lg">{aboutText}</p>
            <Link to="/products" className="inline-block mt-6 text-purple-400 hover:text-purple-300 font-medium">Read More →</Link>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto fade-in">
        <h3 className="text-lg font-semibold mb-3">Subscribe to our emails</h3>
        <div className="flex gap-2 items-center">
          <input
            type="email"
            placeholder="Email"
            className="flex-1 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-900 dark:border-gray-700 dark:text-gray-100"
          />
          <button className="px-4 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700">Join</button>
        </div>
      </section>

      <section className="max-w-7xl mx-auto fade-in">
        <h2 className="text-3xl font-serif text-nearwhite mb-6">Bestsellers</h2>
        <div className="overflow-x-auto flex gap-6 pb-2">
          {loadingBest ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="min-w-[220px] bg-white rounded-xl shadow-soft p-4 animate-pulse">
                <div className="h-40 bg-gray-200 rounded-lg"></div>
              </div>
            ))
          ) : (
            bestsellers.map(p => (
              <div key={p.id} className="min-w-[240px] bg-white rounded-xl shadow-soft">
                <div className="aspect-square overflow-hidden rounded-t-xl">
                <img src={p.images[0] || FALLBACK_SQUARE} alt={p.name} className="w-full h-full object-cover hover:scale-105 transition-transform" onError={(e) => { e.currentTarget.src = FALLBACK_SQUARE }} />
                </div>
                <div className="p-4">
                  <div className="font-semibold mb-1">{p.name}</div>
                  <div className="text-purple-600 font-bold">${p.price}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="max-w-7xl mx-auto fade-in">
        <h2 className="text-3xl font-serif text-nearwhite mb-6">Why Choose Us</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white/90 rounded-xl p-6 shadow-soft">
            <ShieldCheck className="h-6 w-6 text-purple-600 mb-3" />
            <div className="font-semibold mb-1">100% Virgin Hair</div>
            <div className="text-sm text-gray-600">Premium feel and longevity.</div>
          </div>
          <div className="bg-white/90 rounded-xl p-6 shadow-soft">
            <Sparkles className="h-6 w-6 text-purple-600 mb-3" />
            <div className="font-semibold mb-1">Tangle‑Free</div>
            <div className="text-sm text-gray-600">World‑class texture and finish.</div>
          </div>
          <div className="bg-white/90 rounded-xl p-6 shadow-soft">
            <Truck className="h-6 w-6 text-purple-600 mb-3" />
            <div className="font-semibold mb-1">Fast Shipping</div>
            <div className="text-sm text-gray-600">Free standard delivery.</div>
          </div>
          <div className="bg-white/90 rounded-xl p-6 shadow-soft">
            <Star className="h-6 w-6 text-purple-600 mb-3" />
            <div className="font-semibold mb-1">Loved by Customers</div>
            <div className="text-sm text-gray-600">Real photos and reviews.</div>
          </div>
        </div>
      </section>
    </div>
  )
}
