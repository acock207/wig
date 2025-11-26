import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Star, ShoppingCart, Heart, Share2, ChevronLeft, ChevronRight, ShieldCheck, Truck, Undo2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { Product } from '../types/database'
import { useCart } from '../context/CartContext'
import { FALLBACK_SQUARE } from '../utils/images'

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedColor, setSelectedColor] = useState('')
  const [selectedSize, setSelectedSize] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [addingToCart, setAddingToCart] = useState(false)
  const [show360, setShow360] = useState(false)
  const [gallery, setGallery] = useState<Array<{ url: string; type: 'image' | 'video'; caption?: string }>>([])
  const { add } = useCart()

  useEffect(() => {
    if (id) {
      fetchProduct()
    }
  }, [id])

  useEffect(() => {
    if (product && product.colors.length > 0) {
      setSelectedColor(product.colors[0])
    }
    if (product && product.sizes.length > 0) {
      setSelectedSize(product.sizes[0])
    }
  }, [product])

  async function fetchProduct() {
    try {
      if (!supabase) {
        const mock: Product[] = [
          {
            id: 'mock-1',
            name: 'Lace Front – Natural Black',
            description: 'Premium lace front wig with natural hairline and silky texture.',
            price: 129.99,
            images: ['https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20lace%20front%20wig%20product%20photo%20on%20white%20table%2C%20studio%20lighting%2C%20glossy%20hair%2C%20ecommerce%20packshot&image_size=square'],
            category: 'lace-front',
            colors: ['natural black', 'espresso', 'dark brown'],
            sizes: ['short', 'medium', 'long'],
            in_stock: true,
            created_at: new Date().toISOString()
          },
          {
            id: 'mock-2',
            name: 'Human Hair – Straight 24"',
            description: '100% human hair wig with sleek straight style for everyday elegance.',
            price: 249.0,
            images: ['https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20human%20hair%20wig%20long%20straight%20product%20photo%2C%20clean%20white%20background%2C%20studio%20lighting&image_size=square'],
            category: 'human-hair',
            colors: ['natural black', 'chocolate', 'caramel'],
            sizes: ['medium', 'long'],
            in_stock: true,
            created_at: new Date().toISOString()
          },
          {
            id: 'mock-3',
            name: 'Synthetic – Curly Glam',
            description: 'Affordable lightweight synthetic curls with vibrant volume and bounce.',
            price: 79.99,
            images: ['https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=curly%20synthetic%20wig%20on%20mannequin%20head%2C%20studio%20lighting%2C%20ecommerce%20product%20shot&image_size=square'],
            category: 'synthetic',
            colors: ['auburn', 'honey blonde', 'jet black'],
            sizes: ['short', 'medium'],
            in_stock: true,
            created_at: new Date().toISOString()
          }
        ]
        const found = mock.find(p => p.id === id) || mock[0]
        setProduct(found)
        return
      }
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      setProduct(data)
      try {
        localStorage.setItem('lastProductName', data.name)
      } catch {}
    } catch (error) {
      console.error('Error fetching product:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = async () => {
    if (!product || !selectedColor || !selectedSize) return

    setAddingToCart(true)
    try {
      if (supabase) {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          add(product, quantity, selectedColor, selectedSize)
        } else {
          const { error } = await supabase
            .from('cart_items')
            .insert({
              user_id: user.id,
              product_id: product.id,
              quantity,
              selected_color: selectedColor,
              selected_size: selectedSize
            })
          if (error) throw error
        }
      } else {
        add(product, quantity, selectedColor, selectedSize)
      }
    } catch (error: any) {
      alert('Error adding to cart: ' + error.message)
    } finally {
      setAddingToCart(false)
    }
  }

  const nextImage = () => {
    setSelectedImage((prev) => (prev + 1) % (product?.images.length || 1))
  }

  const prevImage = () => {
    setSelectedImage((prev) => (prev - 1 + (product?.images.length || 1)) % (product?.images.length || 1))
  }

  const frames360 = Array.from({ length: 12 }).map((_, i) =>
    `https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(`${product?.name || 'premium wig'} 360 degree view angle ${i}, studio lighting, ecommerce photo, clean background`)}&image_size=square`
  )

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    const items: Array<{ url: string; type: 'image' | 'video'; caption?: string }> = []
    Array.from(files).forEach(f => {
      const url = URL.createObjectURL(f)
      const type = f.type.startsWith('video') ? 'video' : 'image'
      items.push({ url, type })
    })
    const updated = [...items, ...gallery]
    setGallery(updated)
    try {
      localStorage.setItem(`gallery:${id}`, JSON.stringify(updated))
    } catch {}
  }

  useEffect(() => {
    try {
      const raw = localStorage.getItem(`gallery:${id}`)
      if (raw) setGallery(JSON.parse(raw))
    } catch {}
  }, [id])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="aspect-square bg-gray-200 rounded-lg animate-pulse"></div>
          <div className="space-y-4">
            <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-6 bg-gray-200 rounded w-24 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Product not found</h1>
          <Link to="/products" className="text-purple-600 hover:text-purple-700 mt-4 inline-block">
            Back to products
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-sm text-gray-600 mb-4">Home / <Link to="/products" className="text-purple-600">Products</Link> / {product.name}</div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
            {!show360 ? (
              <img
                src={product.images[selectedImage] || FALLBACK_SQUARE}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={(e) => { e.currentTarget.src = FALLBACK_SQUARE }}
              />
            ) : (
              <img
                src={frames360[selectedImage % frames360.length]}
                alt={product.name + ' 360 frame'}
                className="w-full h-full object-cover"
                onMouseMove={(e) => {
                  const rect = (e.currentTarget as HTMLImageElement).getBoundingClientRect()
                  const x = e.clientX - rect.left
                  const idx = Math.floor((x / rect.width) * frames360.length)
                  setSelectedImage(idx)
                }}
              />
            )}
            
            {product.images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 p-2 rounded-full hover:bg-white transition-colors"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 p-2 rounded-full hover:bg-white transition-colors"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShow360(false)}
              className={`px-3 py-2 rounded-lg border ${!show360 ? 'border-purple-600 text-purple-600 bg-purple-50' : 'border-gray-300'}`}
            >
              Photos
            </button>
            <button
              onClick={() => setShow360(true)}
              className={`px-3 py-2 rounded-lg border ${show360 ? 'border-purple-600 text-purple-600 bg-purple-50' : 'border-gray-300'}`}
            >
              360° View
            </button>
          </div>
          
          {product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                    selectedImage === index ? 'border-purple-600' : 'border-gray-200'
                  }`}
                >
                  <img
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.currentTarget.src = FALLBACK_SQUARE }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <span className="text-gray-600">(4.8) • 24 reviews</span>
            </div>
            <div className="flex items-center gap-2">
              <p className="text-3xl font-bold text-purple-600">${product.price.toFixed(2)}</p>
              <p className="text-gray-500 line-through">${(product.price * 1.2).toFixed(2)}</p>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <p className="text-gray-700 leading-relaxed">{product.description}</p>
          </div>

          {/* Color Selection */}
          {product.colors.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Color</h3>
              <div className="flex gap-2 flex-wrap">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 rounded-lg border-2 transition-colors ${
                      selectedColor === color
                        ? 'border-purple-600 bg-purple-50 text-purple-600'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selection */}
          {product.sizes.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Size</h3>
              <div className="flex gap-2 flex-wrap">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 rounded-lg border-2 transition-colors ${
                      selectedSize === size
                        ? 'border-purple-600 bg-purple-50 text-purple-600'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Quantity</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-50"
              >
                -
              </button>
              <span className="w-12 text-center font-semibold">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-50"
              >
                +
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <button
              onClick={handleAddToCart}
              disabled={addingToCart || !selectedColor || !selectedSize}
              className="w-full bg-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              <ShoppingCart className="h-5 w-5" />
              {addingToCart ? 'Adding to cart...' : 'Add to Cart'}
            </button>
            
            <div className="flex gap-3">
              <button className="flex-1 border border-gray-300 py-2 px-4 rounded-lg hover:bg-gray-50 flex items-center justify-center gap-2">
                <Heart className="h-5 w-5" />
                Wishlist
              </button>
              <button className="flex-1 border border-gray-300 py-2 px-4 rounded-lg hover:bg-gray-50 flex items-center justify-center gap-2">
                <Share2 className="h-5 w-5" />
                Share
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <ShieldCheck className="h-4 w-4 text-purple-600" /> Secure checkout
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Truck className="h-4 w-4 text-purple-600" /> Free Shipping
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Undo2 className="h-4 w-4 text-purple-600" /> 45‑day Returns
              </div>
            </div>
          </div>

          {/* Product Details */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-semibold mb-3">Product Details</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Category:</span>
                <span className="font-medium capitalize">{product.category.replace('-', ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Availability:</span>
                <span className="font-medium text-green-600">In Stock</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Colors:</span>
                <span className="font-medium">{product.colors.join(', ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Sizes:</span>
                <span className="font-medium">{product.sizes.join(', ')}</span>
              </div>
              <div className="pt-4 text-gray-700">
                Enjoy fast shipping and flexible returns. Contact our wig experts for a free consultation.
              </div>
            </div>
          </div>

          {/* Customer Gallery / Reviews */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-semibold mb-3">Customer Photos & Videos</h3>
            <div className="space-y-3">
              <div className="text-sm text-gray-600">Share your before/after, installs, videos, and length checks to help others.</div>
              <div className="flex items-center gap-3">
                <input type="file" multiple accept="image/*,video/*" onChange={handleGalleryUpload} />
              </div>
              {gallery.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {gallery.map((item, idx) => (
                    <div key={idx} className="rounded-lg overflow-hidden border">
                      {item.type === 'video' ? (
                        <video src={item.url} controls className="w-full h-full" />
                      ) : (
                        <img src={item.url} alt={`customer ${idx}`} className="w-full h-full object-cover" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org/',
            '@type': 'Product',
            name: product.name,
            description: product.description,
            image: product.images,
            category: product.category,
            brand: { '@type': 'Brand', name: 'WigShop' },
            offers: {
              '@type': 'Offer',
              priceCurrency: 'USD',
              price: product.price,
              availability: 'https://schema.org/InStock',
              url: typeof window !== 'undefined' ? window.location.href : ''
            }
          })
        }}
      />
    </div>
  )
}
