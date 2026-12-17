export type Gender = 'men' | 'women' | 'kids'
export type ProductType = 'jackets' | 'hoodies' | 'tees' | 'jeans' | 'dress'

export interface Product {
  id: string
  name: string
  gender: Gender
  type: ProductType
  price: number
  oldPrice?: number
  fill: string
}

export const products: Product[] = [
  { id: 'jacket', name: 'جاكيت شتوي', gender: 'men', type: 'jackets', price: 950, oldPrice: 1200, fill: '#5A4632' },
  { id: 'mjeans', name: 'بنطلون جينز', gender: 'men', type: 'jeans', price: 550, fill: '#2E3F57' },
  { id: 'mhoodie', name: 'هودي تقيل', gender: 'men', type: 'hoodies', price: 650, fill: '#3F4A3A' },
  { id: 'mtee', name: 'تيشيرت قطن', gender: 'men', type: 'tees', price: 250, oldPrice: 320, fill: '#1F1F1F' },
  { id: 'dress', name: 'فستان شتوي', gender: 'women', type: 'dress', price: 780, fill: '#8A3B22' },
  { id: 'whoodie', name: 'هودي أوفر سايز', gender: 'women', type: 'hoodies', price: 620, oldPrice: 750, fill: '#9C6B73' },
  { id: 'wjeans', name: 'جينز واسع', gender: 'women', type: 'jeans', price: 590, fill: '#4F6785' },
  { id: 'wtee', name: 'تيشيرت حريمي', gender: 'women', type: 'tees', price: 230, fill: '#7A6A52' },
  { id: 'kjeans', name: 'جينز أطفال', gender: 'kids', type: 'jeans', price: 300, fill: '#3D5C7E' },
  { id: 'ktee', name: 'تيشيرت أطفال', gender: 'kids', type: 'tees', price: 180, fill: '#B4742A' },
  { id: 'khoodie', name: 'هودي أطفال', gender: 'kids', type: 'hoodies', price: 390, oldPrice: 450, fill: '#2F6B68' },
]
