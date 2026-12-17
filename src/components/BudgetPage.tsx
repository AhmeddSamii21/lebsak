import { useState } from 'react'
import ClothingArt from './ClothingArt'
import { products, type Gender, type Product } from '../data/products'
import type { CartItem } from '../data/cart'

interface BudgetPageProps {
  onBack: () => void
  onAddItems: (items: CartItem[]) => void
  onOpenCart: () => void
}

interface Outfit {
  items: Product[]
  total: number
  topPrice: number
  isDress: boolean
}

interface BuiltResult {
  gender: Gender
  budget: number
  outfits: Outfit[]
  cheapest: number
}

const GENDERS: { value: Gender; label: string }[] = [
  { value: 'men', label: 'رجالي' },
  { value: 'women', label: 'حريمي' },
  { value: 'kids', label: 'أطفال' },
]

const PRESETS = [500, 800, 1000, 1200, 1500]

const ADULT_SIZES = ['S', 'M', 'L', 'XL']
const KIDS_SIZES = ['4 سنين', '6 سنين', '8 سنين', '10 سنين']

function sizesForProduct(product: Product): string[] {
  return product.gender === 'kids' ? KIDS_SIZES : ADULT_SIZES
}

function defaultSizeForProduct(product: Product): string {
  return product.gender === 'kids' ? '6 سنين' : 'M'
}

function allOutfitsForGender(gender: Gender): Outfit[] {
  const genderProducts = products.filter((p) => p.gender === gender)
  const tops = genderProducts.filter(
    (p) => p.type === 'jackets' || p.type === 'hoodies' || p.type === 'tees',
  )
  const pants = genderProducts.filter((p) => p.type === 'jeans')

  const outfits: Outfit[] = []
  for (const top of tops) {
    for (const pant of pants) {
      outfits.push({
        items: [top, pant],
        total: top.price + pant.price,
        topPrice: top.price,
        isDress: false,
      })
    }
  }

  if (gender === 'women') {
    const dress = genderProducts.find((p) => p.type === 'dress')
    if (dress) {
      outfits.push({
        items: [dress],
        total: dress.price,
        topPrice: dress.price,
        isDress: true,
      })
    }
  }

  return outfits
}

function buildResult(gender: Gender, budget: number): BuiltResult {
  const all = allOutfitsForGender(gender)
  const outfits = all
    .filter((outfit) => outfit.total <= budget)
    .sort((a, b) => b.total - a.total || a.topPrice - b.topPrice)
  const cheapest = all.length > 0 ? Math.min(...all.map((outfit) => outfit.total)) : 0
  return { gender, budget, outfits, cheapest }
}

function Slot({
  label,
  product,
  selectedSize,
  onSelectSize,
}: {
  label: string
  product: Product
  selectedSize: string
  onSelectSize: (size: string) => void
}) {
  const sizes = sizesForProduct(product)
  const isKids = product.gender === 'kids'
  return (
    <div className="budget-slot">
      <p className="budget-slot-label">{label}</p>
      <div className="budget-card-image">
        <ClothingArt type={product.type} fill={product.fill} className="budget-card-art" />
      </div>
      <div className="budget-card-info">
        <span className="product-name">{product.name}</span>
        <span className="price-row">
          <span className="price">{product.price} ج.م</span>
        </span>
      </div>
      <div className={isKids ? 'budget-sizes budget-sizes-kids' : 'budget-sizes'}>
        {sizes.map((size) => (
          <button
            key={size}
            type="button"
            className={size === selectedSize ? 'budget-size-button selected' : 'budget-size-button'}
            aria-pressed={size === selectedSize}
            onClick={() => onSelectSize(size)}
          >
            {size}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function BudgetPage({ onBack, onAddItems, onOpenCart }: BudgetPageProps) {
  const [gender, setGender] = useState<Gender>('men')
  const [budgetInput, setBudgetInput] = useState('1000')
  const [selectedPreset, setSelectedPreset] = useState<number | null>(1000)
  const [result, setResult] = useState<BuiltResult | null>(null)
  const [outfitIndex, setOutfitIndex] = useState(0)
  const [sizes, setSizes] = useState<string[]>([])
  const [added, setAdded] = useState(false)

  const parsedBudget = Number.parseInt(budgetInput, 10) || 0

  const applyBuild = (nextGender: Gender, nextBudget: number) => {
    const built = buildResult(nextGender, nextBudget)
    setResult(built)
    setOutfitIndex(0)
    setAdded(false)
    const first = built.outfits[0]
    setSizes(first ? first.items.map((item) => defaultSizeForProduct(item)) : [])
  }

  const handleBuild = () => {
    applyBuild(gender, parsedBudget)
  }

  const handlePreset = (value: number) => {
    setSelectedPreset(value)
    setBudgetInput(String(value))
  }

  const handleBudgetInput = (value: string) => {
    setBudgetInput(value.replace(/[^0-9]/g, ''))
    setSelectedPreset(null)
  }

  const handleBuildCheapest = () => {
    if (!result) return
    setGender(result.gender)
    setBudgetInput(String(result.cheapest))
    setSelectedPreset(PRESETS.includes(result.cheapest) ? result.cheapest : null)
    applyBuild(result.gender, result.cheapest)
  }

  const currentOutfit = result && result.outfits.length > 0 ? result.outfits[outfitIndex] : undefined

  const handleTryAnother = () => {
    if (!result || result.outfits.length <= 1) return
    const nextIndex = (outfitIndex + 1) % result.outfits.length
    setOutfitIndex(nextIndex)
    setAdded(false)
    const nextOutfit = result.outfits[nextIndex]
    setSizes(nextOutfit.items.map((item) => defaultSizeForProduct(item)))
  }

  const handleSelectSize = (itemIndex: number, size: string) => {
    setSizes((prev) => prev.map((current, index) => (index === itemIndex ? size : current)))
    setAdded(false)
  }

  const handleAddOutfit = () => {
    if (added) {
      onOpenCart()
      return
    }
    if (!currentOutfit) return
    const items: CartItem[] = currentOutfit.items.map((product, index) => ({
      productId: product.id,
      colorName: product.colors[0].name,
      size: sizes[index] ?? defaultSizeForProduct(product),
      qty: 1,
    }))
    onAddItems(items)
    setAdded(true)
  }

  const remaining = result && currentOutfit ? result.budget - currentOutfit.total : 0

  return (
    <div className="shell budget-page">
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

      <div className="budget-inner-wrap">
        <h1 className="budget-title">معاك كام؟</h1>
        <p className="budget-subtitle">قول ميزانيتك ونركّبلك طقم كامل على قدها</p>

        <div className="budget-genders" role="group" aria-label="القسم">
          {GENDERS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={gender === option.value ? 'budget-gender-button selected' : 'budget-gender-button'}
              aria-pressed={gender === option.value}
              onClick={() => setGender(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="form-field budget-field">
          <label className="form-label" htmlFor="budget-amount">
            ميزانيتك (ج.م)
          </label>
          <input
            id="budget-amount"
            className="budget-input"
            type="text"
            inputMode="numeric"
            value={budgetInput}
            onChange={(e) => handleBudgetInput(e.target.value)}
          />
        </div>

        <div className="budget-presets">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              className={selectedPreset === preset ? 'budget-preset selected' : 'budget-preset'}
              aria-pressed={selectedPreset === preset}
              onClick={() => handlePreset(preset)}
            >
              {preset}
            </button>
          ))}
        </div>

        <button type="button" className="budget-build-button" onClick={handleBuild}>
          ركّب الطقم
        </button>

        {result && result.outfits.length === 0 && (
          <div className="budget-empty">
            <p className="budget-empty-title">الميزانية دي مش مكفية طقم كامل</p>
            <p className="budget-empty-sub">
              أرخص طقم عندنا بـ{result.cheapest} ج.م، زوّد {result.cheapest - result.budget} ج.م ونركّبهولك
            </p>
            <button type="button" className="budget-empty-button" onClick={handleBuildCheapest}>
              خليها {result.cheapest} ج.م
            </button>
          </div>
        )}

        {result && currentOutfit && (
          <>
            {result.outfits.length > 1 && (
              <p className="budget-counter">
                طقم {outfitIndex + 1} من {result.outfits.length}
              </p>
            )}

            {currentOutfit.isDress ? (
              <div className="budget-outfit budget-outfit-single">
                <Slot
                  label="فستان كامل"
                  product={currentOutfit.items[0]}
                  selectedSize={sizes[0] ?? defaultSizeForProduct(currentOutfit.items[0])}
                  onSelectSize={(size) => handleSelectSize(0, size)}
                />
              </div>
            ) : (
              <div className="budget-outfit">
                <Slot
                  label="القطعة اللي فوق"
                  product={currentOutfit.items[0]}
                  selectedSize={sizes[0] ?? defaultSizeForProduct(currentOutfit.items[0])}
                  onSelectSize={(size) => handleSelectSize(0, size)}
                />
                <span className="budget-plus" aria-hidden="true">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                    <path d="M12 3v18M3 12h18" stroke="#141414" strokeWidth="2.4" strokeLinecap="square" />
                  </svg>
                </span>
                <Slot
                  label="البنطلون"
                  product={currentOutfit.items[1]}
                  selectedSize={sizes[1] ?? defaultSizeForProduct(currentOutfit.items[1])}
                  onSelectSize={(size) => handleSelectSize(1, size)}
                />
              </div>
            )}

            <div className="summary-box budget-summary">
              <div className="budget-total-row">
                <span>إجمالي الطقم</span>
                <span>{currentOutfit.total} ج.م</span>
              </div>
              <div className="summary-row budget-summary-row">
                <span>ميزانيتك</span>
                <span>{result.budget} ج.م</span>
              </div>
              <div className="summary-row budget-summary-row-last">
                <span>هيتبقى معاك</span>
                {remaining === 0 ? (
                  <span className="budget-remaining-value">على القد بالظبط</span>
                ) : (
                  <span className="budget-remaining-value">{remaining} ج.م</span>
                )}
              </div>
            </div>

            <div className="budget-actions">
              <button type="button" className="budget-add-button" onClick={handleAddOutfit}>
                {added ? 'اتضاف، شوف الشنطة' : 'ضيف الطقم للشنطة'}
              </button>
              {result.outfits.length > 1 && (
                <button type="button" className="budget-try-button" onClick={handleTryAnother}>
                  جرّب طقم تاني
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
