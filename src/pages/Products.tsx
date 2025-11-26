import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Search, Filter, Star, ShoppingCart, ChevronLeft, ChevronRight } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { Product } from '../types/database'
import { useCart } from '../context/CartContext'
import { FALLBACK_SQUARE } from '../utils/images'

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || searchParams.get('keywords') || '')
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '')
  const [priceRange, setPriceRange] = useState({
    min: Number(searchParams.get('price_min')) || 0,
    max: Number(searchParams.get('price_max')) || 1000
  })
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'created_at')
  const [currentPage, setCurrentPage] = useState(Number(searchParams.get('page')) || 1)
  const [totalProducts, setTotalProducts] = useState(0)
  const [showFilters, setShowFilters] = useState(false)
  const [sizeFilter, setSizeFilter] = useState(searchParams.get('size') || '')
  const [materialFilter, setMaterialFilter] = useState(searchParams.get('material') || '')
  const { add } = useCart()
  const [densityMap, setDensityMap] = useState<Record<string, '150%' | '180%' | '250%'>>({})

  const productsPerPage = 12
  const categories = ['synthetic', 'human-hair', 'lace-front', 'short', 'long', 'curly']
  const sizes = ['short', 'medium', 'long']
  const quickChips = [
    { label: 'Texture: Jeri Curl', onClick: () => { setSelectedCategory('curly'); setSearchTerm('jeri') } },
    { label: 'Material: Human Hair', onClick: () => setMaterialFilter('human-hair') },
    { label: 'Lace Front', onClick: () => setSelectedCategory('lace-front') },
    { label: 'Length: Long', onClick: () => setSizeFilter('long') },
  ]

  useEffect(() => {
    fetchProducts()
  }, [searchParams])

  useEffect(() => {
    const params = new URLSearchParams()
    if (searchTerm) params.set('search', searchTerm)
    if (selectedCategory) params.set('category', selectedCategory)
    if (materialFilter) params.set('material', materialFilter)
    if (sizeFilter) params.set('size', sizeFilter)
    if (priceRange.min > 0) params.set('price_min', priceRange.min.toString())
    if (priceRange.max < 1000) params.set('price_max', priceRange.max.toString())
    if (sortBy !== 'created_at') params.set('sort', sortBy)
    if (currentPage > 1) params.set('page', currentPage.toString())
    setSearchParams(params)
    if (selectedCategory) {
      localStorage.setItem('lastCategory', selectedCategory)
    } else if (searchTerm) {
      localStorage.setItem('lastCategory', 'search:' + searchTerm)
    }
  }, [searchTerm, selectedCategory, materialFilter, sizeFilter, priceRange, sortBy, currentPage])

  async function fetchProducts() {
    try {
      setLoading(true)
      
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
          },
          {
            id: 'mock-4',
            name: 'Bob Cut – Classic',
            description: 'Timeless bob style with soft texture and easy maintenance.',
            price: 99.0,
            images: ['https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=classic%20bob%20wig%20product%20photo%2C%20studio%20lighting%2C%20minimal%20ecommerce%20style&image_size=square'],
            category: 'short',
            colors: ['black', 'espresso', 'ash brown'],
            sizes: ['short'],
            in_stock: true,
            created_at: new Date().toISOString()
          },
          {
            id: 'mock-5',
            name: 'Body Wave – 20"',
            description: 'Soft waves with natural movement, perfect for photo-ready looks.',
            price: 159.0,
            images: ['https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=body%20wave%20wig%20on%20white%20background%2C%20studio%20lighting%2C%20ecommerce%20photo&image_size=square'],
            category: 'long',
            colors: ['natural black', 'deep brown'],
            sizes: ['long'],
            in_stock: true,
            created_at: new Date().toISOString()
          },
          {
            id: 'mock-6',
            name: 'Pixie – Feathered',
            description: 'Feathered pixie cut with airy texture and comfortable cap.',
            price: 69.0,
            images: ['https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=pixie%20cut%20wig%20product%20photo%20minimal%20white%20background%2C%20studio%20lighting&image_size=square'],
            category: 'short',
            colors: ['black', 'espresso'],
            sizes: ['short'],
            in_stock: true,
            created_at: new Date().toISOString()
          },
          {
            id: 'mock-7',
            name: 'Kinky Curly – Natural',
            description: 'Natural-texture curls for protective styling with confidence.',
            price: 139.0,
            images: ['https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=kinky%20curly%20wig%20product%20photo%20studio%20lighting%20ecommerce%20shot&image_size=square'],
            category: 'curly',
            colors: ['natural black', 'espresso'],
            sizes: ['medium', 'long'],
            in_stock: true,
            created_at: new Date().toISOString()
          },
          {
            id: 'mock-8',
            name: 'Ombre – Chestnut Blend',
            description: 'Modern ombre color blend with smooth transition and shine.',
            price: 169.0,
            images: ['https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=ombre%20color%20blend%20wig%20product%20photo%2C%20studio%20lighting%2C%20clean%20ecommerce%20packshot&image_size=square'],
            category: 'human-hair',
            colors: ['ombre chestnut', 'honey caramel'],
            sizes: ['medium', 'long'],
            in_stock: true,
            created_at: new Date().toISOString()
          }
        ]

        let filtered = mock.filter(p => p.in_stock)
        if (searchTerm) {
          const term = searchTerm.toLowerCase()
          filtered = filtered.filter(p =>
            p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term)
          )
        }
        if (selectedCategory) {
          filtered = filtered.filter(p => p.category === selectedCategory)
        }
        if (materialFilter) {
          filtered = filtered.filter(p =>
            materialFilter === 'human-hair' ? p.category === 'human-hair' : p.category === 'synthetic'
          )
        }
        if (sizeFilter) {
          filtered = filtered.filter(p => p.sizes.includes(sizeFilter))
        }
        filtered = filtered.filter(p => p.price >= priceRange.min && p.price <= priceRange.max)

        const sortKey = sortBy === 'price-desc' ? 'price' : sortBy
        const ascending = sortBy === 'price' || sortBy === 'name' || sortBy === 'created_at'
        filtered.sort((a: any, b: any) => {
          const av = a[sortKey]
          const bv = b[sortKey]
          if (typeof av === 'number' && typeof bv === 'number') {
            return ascending ? av - bv : bv - av
          }
          return ascending ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av))
        })

        const start = (currentPage - 1) * productsPerPage
        const end = start + productsPerPage
        setProducts(filtered.slice(start, end))
        setTotalProducts(filtered.length)
        return
      }

      let query = supabase
        .from('products')
        .select('*', { count: 'exact' })
        .eq('in_stock', true)

      if (searchTerm) {
        query = query.or(`name.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`)
      }

      if (selectedCategory) {
        query = query.eq('category', selectedCategory)
      }
      if (materialFilter) {
        query = query.eq('category', materialFilter)
      }
      if (sizeFilter) {
        query = query.contains('sizes', [sizeFilter])
      }

      if (priceRange.min > 0) {
        query = query.gte('price', priceRange.min)
      }

      if (priceRange.max < 1000) {
        query = query.lte('price', priceRange.max)
      }

      const orderColumn = sortBy === 'price-desc' ? 'price' : sortBy
      const ascending = sortBy !== 'price-desc'
      const { data, count, error } = await query
        .order(orderColumn, { ascending })
        .range((currentPage - 1) * productsPerPage, currentPage * productsPerPage - 1)

      if (error) throw error
      
      setProducts(data || [])
      setTotalProducts(count || 0)
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const totalPages = Math.ceil(totalProducts / productsPerPage)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setCurrentPage(1)
    fetchProducts()
  }

  const clearFilters = () => {
    setSearchTerm('')
    setSelectedCategory('')
    setMaterialFilter('')
    setSizeFilter('')
    setPriceRange({ min: 0, max: 1000 })
    setSortBy('created_at')
    setCurrentPage(1)
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <div className="text-sm text-gray-500">Home / Products{searchTerm ? ` / Search: "${searchTerm}"` : ''}</div>
          <h1 className="text-3xl font-bold">Results{searchTerm ? ` for "${searchTerm}"` : ''}</h1>
        </div>
      <div className="flex items-center gap-2 w-full">
          <form onSubmit={handleSearch} className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search wigs (e.g. jeri curl)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 input-rounded focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </form>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 input-rounded hover:bg-gray-50"
          >
            <Filter className="h-5 w-5" />
            Filters
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {quickChips.map((chip) => (
          <button
            key={chip.label}
            onClick={chip.onClick}
            className="px-3 py-1 pill border border-accent-lilac text-sm hover:bg-white/50"
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Material</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setMaterialFilter('human-hair')}
                  className={`px-3 py-2 rounded-lg border ${materialFilter === 'human-hair' ? 'border-purple-600 text-purple-600 bg-purple-50' : 'border-gray-300'}`}
                >
                  Human Hair
                </button>
                <button
                  onClick={() => setMaterialFilter('synthetic')}
                  className={`px-3 py-2 rounded-lg border ${materialFilter === 'synthetic' ? 'border-purple-600 text-purple-600 bg-purple-50' : 'border-gray-300'}`}
                >
                  Synthetic
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Texture</label>
              <div className="flex gap-2 flex-wrap">
                {['curly', 'straight', 'wavy'].map(tex => (
                  <button
                    key={tex}
                    onClick={() => setSelectedCategory(tex)}
                    className={`px-3 py-2 rounded-lg border ${selectedCategory === tex ? 'border-purple-600 text-purple-600 bg-purple-50' : 'border-gray-300'}`}
                  >
                    {tex.charAt(0).toUpperCase() + tex.slice(1)}
                  </button>
                ))}
                <button
                  onClick={() => setSelectedCategory('lace-front')}
                  className={`px-3 py-2 rounded-lg border ${selectedCategory === 'lace-front' ? 'border-purple-600 text-purple-600 bg-purple-50' : 'border-gray-300'}`}
                >
                  Lace Front
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Length</label>
              <div className="flex gap-2 flex-wrap">
                {sizes.map(s => (
                  <button
                    key={s}
                    onClick={() => setSizeFilter(s)}
                    className={`px-3 py-2 rounded-lg border ${sizeFilter === s ? 'border-purple-600 text-purple-600 bg-purple-50' : 'border-gray-300'}`}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={priceRange.min}
                  onChange={(e) => setPriceRange({ ...priceRange, min: Number(e.target.value) })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500"
                />
                <span>-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={priceRange.max}
                  onChange={(e) => setPriceRange({ ...priceRange, max: Number(e.target.value) })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500"
              >
                <option value="created_at">Newest</option>
                <option value="price">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={clearFilters}
                className="w-full px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      <div className="flex justify-between items-center">
        <p className="text-gray-600">{totalProducts} results found</p>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2"
        >
          <option value="created_at">Newness</option>
          <option value="price">Price Low → High</option>
          <option value="price-desc">Price High → Low</option>
        </select>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow-sm overflow-hidden animate-pulse">
              <div className="aspect-square bg-gray-200"></div>
              <div className="p-4 space-y-3">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-6 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                <div className="h-10 bg-gray-200 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No products found matching your criteria.</p>
          <button
            onClick={clearFilters}
            className="mt-4 text-purple-600 hover:text-purple-700 font-medium"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => {
            const compareAt = Math.round(product.price * 1.2 * 100) / 100
            const savings = Math.max(0, Math.round((1 - product.price / compareAt) * 100))
            return (
              <div key={product.id} className="bg-white rounded-[14px] card-shadow overflow-hidden hover-lift group">
                <Link to={`/products/${product.id}`}>
                  <div className="aspect-square overflow-hidden relative">
                    <img
                      src={product.images[0] || FALLBACK_SQUARE}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => { e.currentTarget.src = FALLBACK_SQUARE }}
                    />
                    {savings > 0 && (
                      <span className="absolute top-2 left-2 bg-purple-600 text-white text-xs px-2 py-1 pill">Save {savings}%</span>
                    )}
                  </div>
                </Link>
                <div className="p-4 space-y-2">
                  <Link to={`/products/${product.id}`}>
                    <h3 className="font-semibold text-lg hover:text-purple-600">{product.name}</h3>
                  </Link>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold text-purple-600">${product.price.toFixed(2)}</span>
                    <span className="text-sm text-gray-500 line-through">${compareAt.toFixed(2)}</span>
                  </div>
                  <div className="text-xs text-gray-600">{product.category.includes('lace') ? 'HD Lace' : 'Classic Lace'} • Density {densityMap[product.id] || '180%'} • Length {product.sizes[0] || 'standard'}</div>
                  <div className="flex gap-2">
                    {(['150%','180%','250%'] as const).map(d => (
                      <button
                        key={d}
                        onClick={() => setDensityMap(prev => ({ ...prev, [product.id]: d }))}
                        className={`px-2 py-1 text-xs rounded border ${densityMap[product.id]===d ? 'border-purple-600 text-purple-600 bg-purple-50' : 'border-gray-300'}`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <span className="text-xs pill px-2 py-1 bg-accent-lilac text-white">HD Lace</span>
                    <span className="text-xs pill px-2 py-1 bg-gray-200">Pre‑Plucked</span>
                    <span className="text-xs pill px-2 py-1 bg-gray-200">180% Density</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {product.colors.slice(0,4).map((c, idx) => (
                      <span key={idx} className="w-3 h-3 rounded-full border border-gray-300" title={c}></span>
                    ))}
                    {product.colors.length > 4 && <span className="text-xs text-gray-500">+{product.colors.length - 4}</span>}
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                  <button
                    onClick={async () => {
                      try {
                        if (supabase) {
                          const { data: { user } } = await supabase.auth.getUser()
                          if (user) {
                            await supabase
                              .from('cart_items')
                              .insert({
                                user_id: user.id,
                                product_id: product.id,
                                quantity: 1,
                                selected_color: product.colors[0] || 'default',
                                selected_size: product.sizes[0] || 'default'
                              })
                          } else {
                            const d = densityMap[product.id] || '180%'
                            add(product, 1, product.colors[0], product.sizes[0], d, 'transparent', [])
                          }
                        } else {
                          const d = densityMap[product.id] || '180%'
                          add(product, 1, product.colors[0], product.sizes[0], d, 'transparent', [])
                        }
                      } catch {}
                    }}
                    className="bg-purple-600 text-white px-4 py-2 pill hover:bg-purple-700 transition-colors flex items-center gap-2"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    Add to Cart
                  </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-12">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>
          
          <div className="flex gap-1">
            {[...Array(Math.min(5, totalPages))].map((_, i) => {
              const pageNum = Math.max(1, Math.min(currentPage - 2, totalPages - 4)) + i
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`px-3 py-2 rounded-lg ${
                    currentPage === pageNum
                      ? 'bg-purple-600 text-white'
                      : 'border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {pageNum}
                </button>
              )
            })}
          </div>
          
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
}
