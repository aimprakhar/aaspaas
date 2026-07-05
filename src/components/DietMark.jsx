export default function DietMark({ diet, showLabel = true }) {
  if (!diet) return null
  const isVeg = diet === 'Veg'
  const isBoth = diet === 'Both'
  const color = isBoth ? '#C7842A' : isVeg ? '#2E7D46' : '#8C3B2E'
  const label = isBoth ? 'Veg & Non-Veg' : isVeg ? 'Vegetarian' : 'Non-Vegetarian'

  return (
    <span className="inline-flex items-center gap-1.5" style={{ color }}>
      <span className="diet-mark" aria-hidden="true" />
      {showLabel && <span className="text-xs font-medium">{label}</span>}
    </span>
  )
}
