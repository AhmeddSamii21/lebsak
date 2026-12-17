export type Gender = 'men' | 'women' | 'kids'
export type ProductType = 'jackets' | 'hoodies' | 'tees' | 'jeans' | 'dress'

export interface ProductColor {
  name: string
  hex: string
}

export interface Product {
  id: string
  name: string
  gender: Gender
  type: ProductType
  price: number
  oldPrice?: number
  fill: string
  colors: ProductColor[]
}

const BLACK: ProductColor = { name: 'أسود', hex: '#1F1F1F' }
const WHITE: ProductColor = { name: 'أبيض', hex: '#FFFFFF' }
const BEIGE: ProductColor = { name: 'بيج', hex: '#C9B79C' }

export const products: Product[] = [
  {
    id: 'jacket',
    name: 'جاكيت شتوي',
    gender: 'men',
    type: 'jackets',
    price: 950,
    oldPrice: 1200,
    fill: '#5A4632',
    colors: [{ name: 'بني', hex: '#5A4632' }, BLACK, WHITE],
  },
  {
    id: 'mjeans',
    name: 'بنطلون جينز',
    gender: 'men',
    type: 'jeans',
    price: 550,
    fill: '#2E3F57',
    colors: [{ name: 'كحلي', hex: '#2E3F57' }, BLACK, WHITE],
  },
  {
    id: 'mhoodie',
    name: 'هودي تقيل',
    gender: 'men',
    type: 'hoodies',
    price: 650,
    fill: '#3F4A3A',
    colors: [{ name: 'زيتي', hex: '#3F4A3A' }, BLACK, WHITE],
  },
  {
    id: 'mtee',
    name: 'تيشيرت قطن',
    gender: 'men',
    type: 'tees',
    price: 250,
    oldPrice: 320,
    fill: '#1F1F1F',
    colors: [{ name: 'أسود', hex: '#1F1F1F' }, BEIGE, WHITE],
  },
  {
    id: 'dress',
    name: 'فستان شتوي',
    gender: 'women',
    type: 'dress',
    price: 780,
    fill: '#8A3B22',
    colors: [{ name: 'طوبي', hex: '#8A3B22' }, BLACK, WHITE],
  },
  {
    id: 'whoodie',
    name: 'هودي أوفر سايز',
    gender: 'women',
    type: 'hoodies',
    price: 620,
    oldPrice: 750,
    fill: '#9C6B73',
    colors: [{ name: 'وردي غامق', hex: '#9C6B73' }, BLACK, WHITE],
  },
  {
    id: 'wjeans',
    name: 'جينز واسع',
    gender: 'women',
    type: 'jeans',
    price: 590,
    fill: '#4F6785',
    colors: [{ name: 'أزرق', hex: '#4F6785' }, BLACK, WHITE],
  },
  {
    id: 'wtee',
    name: 'تيشيرت حريمي',
    gender: 'women',
    type: 'tees',
    price: 230,
    fill: '#7A6A52',
    colors: [{ name: 'بيج غامق', hex: '#7A6A52' }, BLACK, WHITE],
  },
  {
    id: 'kjeans',
    name: 'جينز أطفال',
    gender: 'kids',
    type: 'jeans',
    price: 300,
    fill: '#3D5C7E',
    colors: [{ name: 'أزرق', hex: '#3D5C7E' }, BLACK, WHITE],
  },
  {
    id: 'ktee',
    name: 'تيشيرت أطفال',
    gender: 'kids',
    type: 'tees',
    price: 180,
    fill: '#B4742A',
    colors: [{ name: 'جملي', hex: '#B4742A' }, BLACK, WHITE],
  },
  {
    id: 'khoodie',
    name: 'هودي أطفال',
    gender: 'kids',
    type: 'hoodies',
    price: 390,
    oldPrice: 450,
    fill: '#2F6B68',
    colors: [{ name: 'أخضر مزرق', hex: '#2F6B68' }, BLACK, WHITE],
  },
]
