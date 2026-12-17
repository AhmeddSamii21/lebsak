import { useEffect, useMemo, useState } from 'react'
import ClothingArt from './components/ClothingArt'
import { products, type Gender, type ProductType } from './data/products'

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

  const filtered = useMemo(
    () => products.filter((p) => p.gender === gender && (type === 'all' || p.type === type)),
    [gender, type],
  )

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
    setGender(nextGender)
    setType(nextType)
    setMenuOpen(false)
    document.body.style.overflow = ''
    window.setTimeout(scrollToGrid, 300)
  }

  const chooseGender = (nextGender: Gender) => {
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

          <a className="logo" href="#" onClick={(e) => e.preventDefault()} aria-label="لبسك">
            لبسك
          </a>

          <button type="button" className="icon-button bag-button" aria-label="شنطة التسوق">
            <BagIcon />
            <span className="bag-badge">0</span>
          </button>
        </div>
      </header>

      <main>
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

        <button type="button" className="budget-banner">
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
        <section id="products" className="products-section" aria-label="المنتجات">
          <div className="section-header">
            <h2>{genderLabels[gender]}</h2>
            <span className="count">{countLabel(filtered.length)}</span>
          </div>

          <div className="product-grid">
            {filtered.map((product) => {
              const discount = product.oldPrice
                ? Math.round((1 - product.price / product.oldPrice) * 100)
                : null
              return (
                <article className="product-card" key={product.id}>
                  <div className="product-image">
                    {discount !== null && <span className="discount-badge">-{discount}%</span>}
                    <ClothingArt type={product.type} fill={product.fill} className="product-art" />
                  </div>
                  <div className="product-info">
                    <h3>{product.name}</h3>
                    <p className="price-row">
                      <span className="price">{product.price} ج.م</span>
                      {product.oldPrice && <span className="old-price">{product.oldPrice} ج.م</span>}
                    </p>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
        </div>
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
    </div>
  )
}
