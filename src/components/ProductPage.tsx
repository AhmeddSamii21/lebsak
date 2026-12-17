import { useState } from 'react'
import ClothingArt from './ClothingArt'
import HeartIcon from './HeartIcon'
import ProductCard from './ProductCard'
import { products, type Gender, type Product, type ProductType } from '../data/products'

interface ProductPageProps {
  product: Product
  onBack: () => void
  onOpenProduct: (id: string) => void
  onAdd: (item: { productId: string; colorName: string; size: string; qty: number }) => void
  isFavorite: boolean
  onToggleFavorite: (id: string) => void
  favoriteIds: string[]
}

const genderLabels: Record<Gender, string> = {
  men: 'رجالي',
  women: 'حريمي',
  kids: 'أطفال',
}

const typeLabels: Record<ProductType, string> = {
  jackets: 'جواكت',
  hoodies: 'هوديز',
  tees: 'تيشيرتات',
  jeans: 'بناطيل',
  dress: 'فساتين',
}

const ADULT_SIZES = ['S', 'M', 'L', 'XL']
const KIDS_SIZES = ['4 سنين', '6 سنين', '8 سنين', '10 سنين']

function suggestedSize(weight: number): string {
  if (weight < 60) return 'S'
  if (weight <= 74) return 'M'
  if (weight <= 89) return 'L'
  return 'XL'
}

function clampWeight(value: number): number {
  if (!Number.isFinite(value)) return 70
  return Math.min(120, Math.max(40, Math.round(value)))
}

export default function ProductPage({
  product,
  onBack,
  onOpenProduct,
  onAdd,
  isFavorite,
  onToggleFavorite,
  favoriteIds,
}: ProductPageProps) {
  const [colorIndex, setColorIndex] = useState(0)
  const [size, setSize] = useState<string | null>(null)
  const [qty, setQty] = useState(1)
  const [sizeError, setSizeError] = useState(false)
  const [helperOpen, setHelperOpen] = useState(false)
  const [weight, setWeight] = useState(70)

  const selectedColor = product.colors[colorIndex]
  const isKids = product.gender === 'kids'
  const sizes = isKids ? KIDS_SIZES : ADULT_SIZES
  const suggestion = suggestedSize(weight)
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : null

  const related = products.filter((p) => p.gender === product.gender && p.id !== product.id)

  const pickSize = (next: string) => {
    setSize(next)
    setSizeError(false)
  }

  const handleAdd = () => {
    if (!size) {
      setSizeError(true)
      return
    }
    onAdd({ productId: product.id, colorName: selectedColor.name, size, qty })
  }

  const applySuggestion = () => {
    pickSize(suggestion)
    setHelperOpen(false)
  }

  return (
    <div className="shell product-page">
      <button type="button" className="back-button" onClick={onBack}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M3 12h17M14 5l7 7-7 7"
            stroke="#141414"
            strokeWidth="2"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </svg>
        رجوع
      </button>

      <div className="product-layout">
        <div className="product-detail-image">
          {discount !== null && <span className="discount-badge detail-badge">-{discount}%</span>}
          <ClothingArt type={product.type} fill={selectedColor.hex} className="product-detail-art" />
        </div>

        <div className="product-details">
          <p className="detail-category">
            {genderLabels[product.gender]} · {typeLabels[product.type]}
          </p>
          <div className="detail-name-row">
            <h1 className="detail-name">{product.name}</h1>
            <button
              type="button"
              className="favorite-button favorite-button-detail"
              aria-label={isFavorite ? `إلغاء مفضلة ${product.name}` : `إضافة ${product.name} للمفضلة`}
              aria-pressed={isFavorite}
              onClick={() => onToggleFavorite(product.id)}
            >
              <HeartIcon filled={isFavorite} size={22} />
            </button>
          </div>
          <p className="detail-price-row">
            <span className="detail-price">{product.price} ج.م</span>
            {product.oldPrice && <span className="detail-old-price">{product.oldPrice} ج.م</span>}
          </p>

          <div className="detail-section">
            <p className="detail-label">
              اللون: <span>{selectedColor.name}</span>
            </p>
            <div className="color-swatches">
              {product.colors.map((color, index) => (
                <button
                  key={color.hex}
                  type="button"
                  className={index === colorIndex ? 'color-swatch selected' : 'color-swatch'}
                  style={{ backgroundColor: color.hex }}
                  aria-label={color.name}
                  aria-pressed={index === colorIndex}
                  onClick={() => setColorIndex(index)}
                />
              ))}
            </div>
          </div>

          <div className="detail-section">
            <p className="detail-label">المقاس:</p>
            <div className="size-buttons">
              {sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={
                    size === s
                      ? 'size-button selected'
                      : sizeError
                        ? 'size-button size-button-error'
                        : 'size-button'
                  }
                  aria-pressed={size === s}
                  onClick={() => pickSize(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            {sizeError && <p className="size-error">اختار المقاس الأول</p>}
          </div>

          {!isKids && (
            <div className="detail-section">
              <button
                type="button"
                className="size-helper-button"
                aria-expanded={helperOpen}
                onClick={() => setHelperOpen((open) => !open)}
              >
                مش عارف مقاسك؟
              </button>

              {helperOpen && (
                <div className="size-helper-panel">
                  <label className="helper-label" htmlFor="helper-weight">
                    وزنك تقريباً (كجم)
                  </label>
                  <div className="helper-controls">
                    <input
                      id="helper-weight"
                      type="number"
                      min={40}
                      max={120}
                      value={weight}
                      onChange={(e) => setWeight(clampWeight(Number(e.target.value)))}
                      className="helper-input"
                    />
                    <input
                      type="range"
                      min={40}
                      max={120}
                      value={weight}
                      onChange={(e) => setWeight(Number(e.target.value))}
                      className="helper-range"
                      aria-label="وزنك تقريباً (كجم)"
                    />
                  </div>
                  <p className="helper-result">مقاسك غالباً: {suggestion}</p>
                  <p className="helper-note">ده ترشيح تقريبي، المقاس النهائي حسب جدول مقاسات المحل</p>
                  <button type="button" className="helper-apply" onClick={applySuggestion}>
                    اختار المقاس ده
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="detail-section">
            <p className="detail-label">الكمية</p>
            <div className="qty-row">
              <button
                type="button"
                className="qty-button"
                aria-label="نقّص الكمية"
                disabled={qty <= 1}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 12h16" stroke="#141414" strokeWidth="2" strokeLinecap="square" />
                </svg>
              </button>
              <span className="qty-value">{qty}</span>
              <button
                type="button"
                className="qty-button"
                aria-label="زوّد الكمية"
                disabled={qty >= 9}
                onClick={() => setQty((q) => Math.min(9, q + 1))}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M12 4v16M4 12h16"
                    stroke="#141414"
                    strokeWidth="2"
                    strokeLinecap="square"
                  />
                </svg>
              </button>
            </div>
          </div>

          <button type="button" className="add-button" onClick={handleAdd}>
            ضيف للشنطة
          </button>
        </div>
      </div>

      <section className="related-section" aria-label="منتجات ذات صلة">
        <h2 className="related-heading">ممكن يعجبك كمان</h2>
        <div className="product-grid related-grid">
          {related.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              onOpen={onOpenProduct}
              isFavorite={favoriteIds.includes(item.id)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      </section>
    </div>
  )
}
