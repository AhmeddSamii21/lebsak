import ClothingArt from './ClothingArt'
import type { Product } from '../data/products'

interface ProductCardProps {
  product: Product
  onOpen: (id: string) => void
}

export default function ProductCard({ product, onOpen }: ProductCardProps) {
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : null

  return (
    <button type="button" className="product-card" onClick={() => onOpen(product.id)}>
      <span className="product-image">
        {discount !== null && <span className="discount-badge">-{discount}%</span>}
        <ClothingArt type={product.type} fill={product.fill} className="product-art" />
      </span>
      <span className="product-info">
        <span className="product-name">{product.name}</span>
        <span className="price-row">
          <span className="price">{product.price} ج.م</span>
          {product.oldPrice && <span className="old-price">{product.oldPrice} ج.م</span>}
        </span>
      </span>
    </button>
  )
}
