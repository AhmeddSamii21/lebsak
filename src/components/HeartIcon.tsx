interface HeartIconProps {
  filled: boolean
  size?: number
  stroke?: string
}

export default function HeartIcon({ filled, size = 20, stroke }: HeartIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? '#8A3B22' : 'none'} aria-hidden="true">
      <path
        d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
        stroke={stroke ?? (filled ? '#8A3B22' : '#141414')}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}
