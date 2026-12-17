import type { CSSProperties } from 'react'
import type { ProductType } from '../data/products'

interface ClothingArtProps {
  type: ProductType
  fill: string
  className?: string
  style?: CSSProperties
}

const shapes: Record<ProductType, { body: string; details: string[] }> = {
  jackets: {
    body: 'M68 28 L36 48 L25 144 L55 154 L55 194 L145 194 L145 154 L175 144 L164 48 L132 28 C120 50 80 50 68 28 Z',
    details: ['M100 52 L100 194', 'M55 164 L80 164', 'M120 164 L145 164', 'M82 38 L100 62 L118 38'],
  },
  hoodies: {
    body: 'M68 44 L36 62 L25 146 L55 156 L55 194 L145 194 L145 156 L175 146 L164 62 L132 44 C124 66 76 66 68 44 Z',
    details: ['M92 68 L90 86', 'M108 68 L110 86', 'M74 152 L126 152 L118 194 L82 194 Z'],
  },
  tees: {
    body: 'M72 34 L36 56 L20 96 L54 106 L54 188 L146 188 L146 106 L180 96 L164 56 L128 34 C116 58 84 58 72 34 Z',
    details: ['M84 42 C94 60 106 60 116 42', 'M54 172 L146 172'],
  },
  jeans: {
    body: 'M60 20 L140 20 L148 200 L109 200 L100 108 L91 200 L52 200 Z',
    details: ['M60 36 L140 36', 'M68 36 L86 64', 'M132 36 L114 64', 'M100 36 L100 68', 'M57 184 L91 184', 'M109 184 L143 184'],
  },
  dress: {
    body: 'M78 26 C88 44 112 44 122 26 L134 60 L118 84 L152 118 L174 198 L26 198 L48 118 L82 84 L66 60 Z',
    details: ['M82 84 L118 84', 'M92 84 L76 198', 'M108 84 L124 198', 'M62 150 L138 150'],
  },
}

export default function ClothingArt({ type, fill, className, style }: ClothingArtProps) {
  const shape = shapes[type]
  return (
    <svg viewBox="0 0 200 218" className={className} style={style} aria-hidden="true" focusable="false">
      <path d={shape.body} fill={fill} />
      <g fill="none" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="square">
        {shape.details.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  )
}
