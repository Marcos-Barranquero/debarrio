/*
 * Lo que se pone la medusa en fechas señaladas. Los dibujos están en marca/disfraces.
 * Para verla cualquier día: /?disfraz=halloween
 */
export interface Disfraz {
  id: string
  /** Si toca ese día. `n` es mes × 100 + día: 1224 es Nochebuena. */
  toca: (n: number, dia: Date) => boolean
  /** Ancho y sitio de su borde inferior, en píxeles, desde lo más alto de la medusa. */
  ancho: number
  x: number
  y: number
  /** Inclinación, en radianes. */
  giro: number
  /** Cuánto se balancea la punta, en píxeles. */
  vuelo: number
}

const DIA = 86_400_000

/** Domingo de Resurrección (algoritmo de Meeus, Jones y Butcher). */
export function pascua(anio: number) {
  const a = anio % 19
  const b = Math.floor(anio / 100)
  const c = anio % 100
  const d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - (c % 4)) % 7
  const n = d + e - 7 * Math.floor((a + 11 * d + 22 * e) / 451) + 114
  return new Date(anio, Math.floor(n / 31) - 1, (n % 31) + 1)
}

/** El primero que toca es el que se pone: los Reyes van antes que la Navidad. */
export const DISFRACES: Disfraz[] = [
  { id: 'reyes', toca: (n) => n === 105 || n === 106, ancho: 62, x: -2, y: 13, giro: -0.05, vuelo: 0 },
  { id: 'navidad', toca: (n) => n >= 1201 || n <= 109, ancho: 74, x: -10, y: 17, giro: -0.12, vuelo: 5 },
  {
    id: 'pascua',
    // De Domingo de Ramos a Lunes de Pascua. Se redondea por si cambia la hora entre medias.
    toca: (_, dia) => {
      const dias = Math.round((dia.getTime() - pascua(dia.getFullYear()).getTime()) / DIA)
      return dias >= -7 && dias <= 1
    },
    ancho: 62,
    x: -4,
    y: 14,
    giro: -0.04,
    vuelo: 4,
  },
  { id: 'san-isidro', toca: (n) => n >= 508 && n <= 517, ancho: 72, x: -8, y: 17, giro: -0.1, vuelo: 0 },
  { id: 'halloween', toca: (n) => n >= 1024 && n <= 1101, ancho: 72, x: -9, y: 17, giro: -0.12, vuelo: 5 },
]

/** El disfraz de ese día, o el que se pida en la dirección. */
export function disfrazDe(ahora: Date, consulta = '') {
  const pedido = new URLSearchParams(consulta).get('disfraz')
  const dia = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate())
  const n = (dia.getMonth() + 1) * 100 + dia.getDate()
  return DISFRACES.find((d) => d.id === pedido) ?? DISFRACES.find((d) => d.toca(n, dia))
}
