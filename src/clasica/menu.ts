import { TECNICAS_TEXTO } from '../datos/contenido.ts'

export type Pagina = 'inicio' | 'quien-soy' | 'obras' | 'contacto'

export const MENU: { id: Pagina; nombre: string; href: string; hijos?: { nombre: string; href: string }[] }[] = [
  { id: 'inicio', nombre: 'Inicio', href: './index.html' },
  { id: 'quien-soy', nombre: 'Quién soy', href: './quien-soy.html' },
  {
    id: 'obras',
    nombre: 'Mis obras',
    href: './obras.html',
    hijos: TECNICAS_TEXTO.map((t) => ({ nombre: t.nombre, href: `./obras.html?tecnica=${t.id}` })),
  },
  { id: 'contacto', nombre: 'Contacto', href: './contacto.html' },
]
