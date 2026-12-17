import { useEffect, useMemo, useRef, useState } from 'react'
import BudgetPage from './components/BudgetPage'
import CartPage from './components/CartPage'
import ClothingArt from './components/ClothingArt'
import FavoritesPage from './components/FavoritesPage'
import HeartIcon from './components/HeartIcon'
import ProductCard from './components/ProductCard'
import ProductPage from './components/ProductPage'
import { products, type Gender, type ProductType } from './data/products'
import type { CartItem } from './data/cart'

const CART_KEY = 'lebsak-cart'
const FAVORITES_KEY = 'lebsak-favorites'

function loadFavorites(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (id): id is string => typeof id === 'string' && products.some((p) => p.id === id),
    )
  } catch {
    return []
  }
}

function normalizeArabic(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/[يى]/g, 'ي')
}

function loadCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is CartItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as CartItem).productId === 'string' &&
        typeof (item as CartItem).colorName === 'string' &&
        typeof (item as CartItem).size === 'string' &&
        typeof (item as CartItem).qty === 'number',
    )
  } catch {
    return []
  }
}

type TypeFilter = ProductType | 'all'

interface MenuType {
  value: TypeFilter
  label: string
}

interface MenuGroup {
  gender: Gender
  label: string
  types: MenuType[]
}

const menuGroups: MenuGroup[] = [
  {
    gender: 'men',
    label: 'رجالي',
    types: [
      { value: 'all', label: 'الكل' },
      { value: 'jackets', label: 'جواكت' },
      { value: 'hoodies', label: 'هوديز' },
      { value: 'tees', label: 'تيشيرتات' },
      { value: 'jeans', label: 'بناطيل' },
    ],
  },
  {
    gender: 'women',
    label: 'حريمي',
    types: [
      { value: 'all', label: 'الكل' },
      { value: 'dress', label: 'فساتين' },
      { value: 'hoodies', label: 'هوديز' },
      { value: 'tees', label: 'تيشيرتات' },
      { value: 'jeans', label: 'بناطيل' },
    ],
  },
  {
    gender: 'kids',
    label: 'أطفال',
    types: [
      { value: 'all', label: 'الكل' },
      { value: 'hoodies', label: 'هوديز' },
      { value: 'tees', label: 'تيشيرتات' },
      { value: 'jeans', label: 'بناطيل' },
    ],
  },
]

const genderLabels: Record<Gender, string> = {
  men: 'رجالي',
  women: 'حريمي',
  kids: 'أطفال',
}

function countLabel(n: number) {
  if (n === 1) return 'منتج واحد'
  if (n === 2) return 'منتجين'
  if (n >= 3 && n <= 10) return `${n} منتجات`
  return `${n} منتج`
}

function BagIcon() {
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 8h14l-1.2 12.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3L5 8Z"
        stroke="#141414"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" stroke="#141414" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 5l14 14M19 5L5 19" stroke="#141414" strokeWidth="2" strokeLinecap="square" />
    </svg>
  )
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [gender, setGender] = useState<Gender>('men')
  const [type, setType] = useState<TypeFilter>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showCart, setShowCart] = useState(false)
  const [showBudget, setShowBudget] = useState(false)
  const [showFavorites, setShowFavorites] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [cartVisit, setCartVisit] = useState(0)
  const [cart, setCart] = useState<CartItem[]>(loadCart)
  const [favorites, setFavorites] = useState<string[]>(loadFavorites)
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number | null>(null)

  const genderFiltered = useMemo(
    () => products.filter((p) => p.gender === gender && (type === 'all' || p.type === type)),
    [gender, type],
  )

  const isSearching = searchQuery.trim().length > 0
  const visibleProducts = useMemo(() => {
    if (!isSearching) return genderFiltered
    const query = normalizeArabic(searchQuery)
    return products.filter((p) => normalizeArabic(p.name).includes(query))
  }, [genderFiltered, isSearching, searchQuery])

  const favoriteProducts = useMemo(
    () => products.filter((p) => favorites.includes(p.id)),
    [favorites],
  )

  const selectedProduct = selectedId ? products.find((p) => p.id === selectedId) : undefined
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0)

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((fav) => fav !== id) : [...prev, id]))
  }

  const showToast = (message: string) => {
    setToast(message)
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2500)
  }

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      // التخزين المحلي مش متاح، الشنطة هتفضل في الذاكرة بس
    }
  }, [cart])

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
    } catch {
      // التخزين المحلي مش متاح، المفضلة هتفضل في الذاكرة بس
    }
  }, [favorites])

  useEffect(() => {
    if (selectedId) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [selectedId])

  useEffect(() => {
    if (showCart) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [showCart])

  useEffect(() => {
    if (showBudget) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [showBudget])

  useEffect(() => {
    if (showFavorites) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [showFavorites])

  useEffect(
    () => () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current)
    },
    [],
  )

  const openProduct = (id: string) => {
    setShowCart(false)
    setShowBudget(false)
    setShowFavorites(false)
    setSelectedId(id)
  }

  const openCart = () => {
    setSelectedId(null)
    setShowBudget(false)
    setShowFavorites(false)
    setShowCart(true)
    setCartVisit((visit) => visit + 1)
  }

  const openBudget = () => {
    setShowCart(false)
    setShowFavorites(false)
    setSelectedId(null)
    setShowBudget(true)
  }

  const openFavorites = () => {
    setShowCart(false)
    setShowBudget(false)
    setSelectedId(null)
    setShowFavorites(true)
  }

  const goHome = () => {
    setShowCart(false)
    setShowBudget(false)
    setShowFavorites(false)
    setSelectedId(null)
  }

  const sameCartItem = (entry: CartItem, target: CartItem) =>
    entry.productId === target.productId &&
    entry.colorName === target.colorName &&
    entry.size === target.size

  const updateQty = (target: CartItem, qty: number) => {
    const nextQty = Math.min(9, Math.max(1, qty))
    setCart((prev) =>
      prev.map((entry) => (sameCartItem(entry, target) ? { ...entry, qty: nextQty } : entry)),
    )
  }

  const removeItem = (target: CartItem) => {
    setCart((prev) => prev.filter((entry) => !sameCartItem(entry, target)))
  }

  const clearCart = () => {
    setCart([])
  }

  const addToBag = (item: CartItem) => {
    setCart((prev) => {
      const index = prev.findIndex(
        (entry) =>
          entry.productId === item.productId &&
          entry.colorName === item.colorName &&
          entry.size === item.size,
      )
      if (index === -1) return [...prev, item]
      const next = [...prev]
      next[index] = { ...next[index], qty: next[index].qty + item.qty }
      return next
    })
    showToast('اتضافت للشنطة')
  }

  const addOutfitToBag = (items: CartItem[]) => {
    setCart((prev) => {
      const next = [...prev]
      for (const item of items) {
        const index = next.findIndex(
          (entry) =>
            entry.productId === item.productId &&
            entry.colorName === item.colorName &&
            entry.size === item.size,
        )
        if (index === -1) {
          next.push(item)
        } else {
          next[index] = { ...next[index], qty: next[index].qty + item.qty }
        }
      }
      return next
    })
    showToast('اتضاف الطقم للشنطة')
  }

  useEffect(() => {
    if (!menuOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [menuOpen])

  const scrollToGrid = () => {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const choose = (nextGender: Gender, nextType: TypeFilter) => {
    setShowCart(false)
    setShowBudget(false)
    setShowFavorites(false)
    setSelectedId(null)
    setSearchQuery('')
    setGender(nextGender)
    setType(nextType)
    setMenuOpen(false)
    document.body.style.overflow = ''
    window.setTimeout(scrollToGrid, 300)
  }

  const chooseGender = (nextGender: Gender) => {
    setShowCart(false)
    setShowBudget(false)
    setShowFavorites(false)
    setSelectedId(null)
    setSearchQuery('')
    setGender(nextGender)
    setType('all')
    window.setTimeout(scrollToGrid, 60)
  }

  return (
    <div className="app">
      <div className="announcement">
        <p>تصميم تجريبي · الأسعار للعرض فقط</p>
      </div>

      <header className="header">
        <div className="shell header-inner">
          <button type="button" className="icon-button hamburger" aria-label="فتح القائمة" onClick={() => setMenuOpen(true)}>
            <span />
            <span />
            <span className="short" />
          </button>

          <a
            className="logo"
            href="#"
            onClick={(e) => {
              e.preventDefault()
              goHome()
            }}
            aria-label="لبسك"
          >
            لبسك
          </a>

          <div className="header-actions">
            <button
              type="button"
              className="icon-button"
              aria-label="المفضلة"
              onClick={openFavorites}
            >
              <HeartIcon filled={false} size={23} />
              {favorites.length > 0 && <span className="bag-badge">{favorites.length}</span>}
            </button>
            <button
              type="button"
              className="icon-button bag-button"
              aria-label="شنطة التسوق"
              onClick={openCart}
            >
              <BagIcon />
              <span className="bag-badge">{totalQty}</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {showCart ? (
          <CartPage
            key={cartVisit}
            items={cart}
            onBack={goHome}
            onContinue={goHome}
            onUpdateQty={updateQty}
            onRemove={removeItem}
            onClear={clearCart}
          />
        ) : showBudget ? (
          <BudgetPage onBack={goHome} onAddItems={addOutfitToBag} onOpenCart={openCart} />
        ) : showFavorites ? (
          <FavoritesPage
            favoriteProducts={favoriteProducts}
            favoriteIds={favorites}
            onBack={goHome}
            onContinue={goHome}
            onOpenProduct={openProduct}
            onToggleFavorite={toggleFavorite}
          />
        ) : selectedProduct ? (
          <ProductPage
            key={selectedProduct.id}
            product={selectedProduct}
            onBack={() => setSelectedId(null)}
            onOpenProduct={openProduct}
            onAdd={addToBag}
            isFavorite={favorites.includes(selectedProduct.id)}
            onToggleFavorite={toggleFavorite}
            favoriteIds={favorites}
          />
        ) : (
          <>
        <section className="hero" aria-label="تشكيلة الشتا">
          <div className="hero-inner">
            <div className="hero-circle" aria-hidden="true" />
            <ClothingArt type="jackets" fill="#5A4632" className="hero-jacket" />
            <ClothingArt type="jeans" fill="#2E3F57" className="hero-jeans" />
            <div className="hero-bottom">
              <h1>
                تشكيلة <span>الشتا</span>
              </h1>
              <button type="button" className="hero-button" onClick={scrollToGrid}>
                تسوّق دلوقتي
              </button>
            </div>
          </div>
        </section>

        <button type="button" className="budget-banner" onClick={openBudget}>
          <span className="budget-inner">
            <span className="budget-text">
              <span className="budget-title">معاك كام؟</span>
              <span className="budget-sub">قول ميزانيتك ونركّبلك طقم كامل</span>
            </span>
            <span className="budget-arrow" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M21 12H4M10 5l-7 7 7 7" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter" />
              </svg>
            </span>
          </span>
        </button>

        <div className="shell">
        <div className="search-wrap">
          <div className="search-bar" role="search">
            <span className="search-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="7" stroke="#66605A" strokeWidth="2" />
                <path d="M16.5 16.5L21 21" stroke="#66605A" strokeWidth="2" strokeLinecap="square" />
              </svg>
            </span>
            <label className="sr-only" htmlFor="search-input">
              دور على منتج
            </label>
            <input
              id="search-input"
              className="search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="دور على جاكيت، هودي، فستان..."
              aria-label="دور على منتج"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear"
                aria-label="امسح البحث"
                onClick={() => setSearchQuery('')}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 5l14 14M19 5L5 19" stroke="#141414" strokeWidth="2" strokeLinecap="square" />
                </svg>
              </button>
            )}
          </div>
        </div>

        <section id="products" className="products-section" aria-label="المنتجات">
          <div className="section-header">
            <h2>{isSearching ? 'نتايج البحث' : genderLabels[gender]}</h2>
            <span className="count">{countLabel(visibleProducts.length)}</span>
          </div>

          {isSearching && visibleProducts.length === 0 ? (
            <div className="search-empty">
              <svg width="72" height="72" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="11" cy="11" r="7" stroke="#CFC9C0" strokeWidth="1.6" />
                <path d="M16.5 16.5L21 21" stroke="#CFC9C0" strokeWidth="1.6" strokeLinecap="square" />
              </svg>
              <p className="search-empty-title">ملقيناش حاجة بالاسم ده</p>
              <p className="search-empty-sub">جرّب كلمة تانية أو شوف الأقسام من المنيو</p>
              <button type="button" className="search-clear-button" onClick={() => setSearchQuery('')}>
                امسح البحث
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onOpen={openProduct}
                  isFavorite={favorites.includes(product.id)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          )}
        </section>
        </div>
          </>
        )}
      </main>

      <footer className="footer">
        <p className="footer-logo">لبسك</p>
        <p className="footer-tagline">متجر ملابس تجريبي · الأسعار للعرض فقط</p>
        <nav className="footer-nav" aria-label="أقسام المتجر">
          <button type="button" onClick={() => chooseGender('men')}>
            رجالي
          </button>
          <button type="button" onClick={() => chooseGender('women')}>
            حريمي
          </button>
          <button type="button" onClick={() => chooseGender('kids')}>
            أطفال
          </button>
        </nav>
        <p className="footer-copy">© 2026 لبسك</p>
      </footer>

      {menuOpen && (
        <div className="drawer-overlay" onClick={() => setMenuOpen(false)}>
          <aside className="drawer" aria-label="الأقسام" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <h2>الأقسام</h2>
              <button type="button" className="icon-button" aria-label="إغلاق القائمة" onClick={() => setMenuOpen(false)}>
                <CloseIcon />
              </button>
            </div>

            <nav>
              {menuGroups.map((group, groupIndex) => (
                <div className={groupIndex > 0 ? 'menu-group separated' : 'menu-group'} key={group.gender}>
                  <h3>{group.label}</h3>
                  <ul>
                    {group.types.map((item) => (
                      <li key={item.value}>
                        <button
                          type="button"
                          className={
                            gender === group.gender && type === item.value ? 'menu-item active' : 'menu-item'
                          }
                          onClick={() => choose(group.gender, item.value)}
                        >
                          {item.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  )
}
