export function Avatar({
  name,
  photo,
  size = 46,
  className = '',
}: {
  name?: string | null
  photo?: string | null
  size?: number
  className?: string
}) {
  return (
    <span
      className={`avatar-img ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.45 }}
    >
      {photo ? <img src={photo} alt="" /> : (name ?? '?').charAt(0).toUpperCase() || '👤'}
    </span>
  )
}
