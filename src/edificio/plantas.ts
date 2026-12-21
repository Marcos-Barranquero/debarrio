import { TECNICAS_TEXTO } from '../datos/contenido.ts'
import { OBRAS, obra, type Tecnica } from '../datos/obras.ts'

/** Qué obras se asoman a la calle en cada planta. El resto se ve al abrir el visor. */
const VENTANAS: Partial<Record<Tecnica, string[]>> = {
  acuarela: ['pargo', 'pez-luna-azul', 'medusa-rosa', 'pez-de-nacar'],
  acrilico: ['orilla-turquesa', 'bocadillo', 'hoja-de-monstera', 'bosque-en-espiral'],
  oleo: ['sierra-granate', 'cafetera-de-cobre', 'botella-verde', 'manzanas-y-vaso'],
  grabado: ['formas-en-fuga', 'rama', 'risa', 'olivo'],
  dibujo: ['pez-de-linea-rosa', 'mano', 'vidriera', 'vasija'],
  bajorrelieve: ['pez-esmaltado', 'coral', 'libelula', 'pez-blanco'],
  escultura: ['estanque', 'pez-de-piedra'],
}

export const PLANTAS = TECNICAS_TEXTO.map((t, i) => {
  const ventanas = (VENTANAS[t.id] ?? []).map(obra)
  const resto = OBRAS.filter((o) => o.tecnica === t.id && !ventanas.includes(o))
  return { ...t, numero: TECNICAS_TEXTO.length - i, ventanas, obras: [...ventanas, ...resto] }
})

export const PARADAS = [
  { id: 'azotea', tecla: 'A', nombre: 'Azotea' },
  { id: 'pablo', tecla: '8', nombre: 'Pablo' },
  ...PLANTAS.map((p) => ({ id: p.id, tecla: String(p.numero), nombre: p.nombre })),
  { id: 'encargos', tecla: 'B', nombre: 'Encargos' },
  { id: 'contacto', tecla: 'P', nombre: 'Contacto' },
]
