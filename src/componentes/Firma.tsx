import firma from '../../marca/firma.svg'

export function Firma({ className }: { className?: string }) {
  return (
    <span
      className={className}
      style={{
        display: 'block',
        aspectRatio: '1189 / 238',
        background: 'currentColor',
        mask: `url("${firma}") center / contain no-repeat`,
      }}
    />
  )
}
