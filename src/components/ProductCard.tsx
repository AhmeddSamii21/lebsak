import type { KeyboardEvent } from 'react'
import ClothingArt from './ClothingArt'
import HeartIcon from './HeartIcon'
import type { Product } from '../data/products'

interface ProductCardProps {
  product: Product
  onOpen: (id: string) => void
  isFavorite: boolean
  onToggleFavorite: (id: string) => void
}

export default function ProductCard({ product, onOpen, isFavorite, onToggleFavorite }: ProductCardProps) {
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : null

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onOpen(product.id)
    }
  }

  return (
    <div
      className="product-card"
      role="button"
      tabIndex={0}
      onClick={() => onOpen(product.id)}
      onKeyDown={handleKeyDown}
    >
      <span className="product-image">
        {discount !== null && <span className="discount-badge">-{discount}%</span>}
        <button
          type="button"
          className="favorite-button"
          aria-label={isFavorite ? `إلغاء مفضلة ${product.name}` : `إضافة ${product.name} للمفضلة`}
          aria-pressed={isFavorite}
          onClick={(e) => {
            e.stopPropagation()
            e.preventDefault()
            onToggleFavorite(product.id)
          }}
        >
          <HeartIcon filled={isFavorite} size={20} />
        </button>
        <ClothingArt type={product.type} fill={product.fill} className="product-art" />
      </span>
      <span className="product-info">
        <span className="product-name">{product.name}</span>
        <span className="price-row">
          <span className="price">{product.price} ج.م</span>
          {product.oldPrice && <span className="old-price">{product.oldPrice} ج.م</span>}
        </span>
      </span>
    </div>
  )
}
