import HeartIcon from './HeartIcon'
import ProductCard from './ProductCard'
import type { Product } from '../data/products'

interface FavoritesPageProps {
  favoriteProducts: Product[]
  favoriteIds: string[]
  onBack: () => void
  onContinue: () => void
  onOpenProduct: (id: string) => void
  onToggleFavorite: (id: string) => void
}

function countLabel(n: number) {
  if (n === 1) return 'منتج واحد'
  if (n === 2) return 'منتجين'
  if (n >= 3 && n <= 10) return `${n} منتجات`
  return `${n} منتج`
}

export default function FavoritesPage({
  favoriteProducts,
  favoriteIds,
  onBack,
  onContinue,
  onOpenProduct,
  onToggleFavorite,
}: FavoritesPageProps) {
  return (
    <div className="shell favorites-page">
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

      {favoriteProducts.length === 0 ? (
        <div className="favorites-empty">
          <HeartIcon filled={false} size={96} stroke="#CFC9C0" />
          <h1 className="favorites-empty-title">لسه مفيش مفضلة</h1>
          <p className="favorites-empty-sub">دوس على القلب على أي منتج يعجبك وهيظهر هنا</p>
          <button type="button" className="cart-black-button" onClick={onContinue}>
            تسوّق دلوقتي
          </button>
        </div>
      ) : (
        <>
          <div className="favorites-head">
            <h1 className="favorites-title">المفضلة</h1>
            <span className="count">{countLabel(favoriteProducts.length)}</span>
          </div>
          <div className="product-grid favorites-grid">
            {favoriteProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpen={onOpenProduct}
                isFavorite={favoriteIds.includes(product.id)}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
