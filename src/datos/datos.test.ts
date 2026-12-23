import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CONTACTO, whatsapp } from './contacto.ts'
import { DESTACADAS, ENCARGOS, TECNICAS_TEXTO } from './contenido.ts'
import generadas from './obras.generado.json'
import fichas from './obras.json'
import { OBRAS, obra, TECNICAS } from './obras.ts'
import recortes from './recortes.generado.json'
import { idRecorte, RECORTES } from './recortes.ts'

describe('fichas de obras', () => {
  it('no repiten nombre de archivo', () => {
    expect(new Set(fichas.map((f) => f.slug)).size).toBe(fichas.length)
  })

  it('tienen título, técnica conocida y precio válido', () => {
    for (const f of fichas) {
      expect(f.titulo.trim(), f.slug).not.toBe('')
      expect(Object.keys(TECNICAS), f.slug).toContain(f.tecnica)
      const precio: unknown = f.precio
      expect(precio === null || (typeof precio === 'number' && precio > 0), `precio de ${f.slug}`).toBe(true)
    }
  })

  it('se corresponden una a una con las imágenes generadas', () => {
    expect(fichas.map((f) => f.slug).sort()).toEqual(Object.keys(generadas).sort())
  })

  it('tienen todos sus tamaños en public/obras', () => {
    for (const o of OBRAS) {
      for (const ancho of o.anchos) {
        for (const ext of ['avif', 'webp']) {
          const archivo = `public/obras/${o.slug}-${ancho}.${ext}`
          expect(existsSync(archivo), archivo).toBe(true)
        }
      }
    }
  })
})

describe('recortes sin marca', () => {
  it('están generados justo los que usa la web', () => {
    expect(RECORTES.map((r) => idRecorte(r.foto, r.forma)).sort()).toEqual(Object.keys(recortes).sort())
    for (const archivo of Object.values(recortes).flatMap((r) => Object.keys(r.archivos))) {
      expect(existsSync(`public/recortes/${archivo}`), archivo).toBe(true)
    }
  })
})

describe('contenido', () => {
  it('usa obras que existen en técnicas y encargos', () => {
    for (const t of TECNICAS_TEXTO) expect(obra(t.portada).tecnica).toBe(t.id)
    for (const slug of DESTACADAS) expect(obra(slug).slug).toBe(slug)
    for (const e of ENCARGOS) expect(obra(e.foto).slug).toBe(e.foto)
  })

  it('avisa si se pide una obra que no existe', () => {
    expect(() => obra('no-existe')).toThrow('no-existe')
  })

  it('prepara el enlace de WhatsApp con el mensaje codificado', () => {
    const url = new URL(whatsapp('Quiero un pez & una medusa'))
    expect(url.pathname).toBe(`/${CONTACTO.telefono.replace(/\D/g, '')}`)
    expect(url.searchParams.get('text')).toBe('Quiero un pez & una medusa')
  })
})
