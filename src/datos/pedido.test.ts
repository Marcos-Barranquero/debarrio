import { describe, expect, it } from 'vitest'
import { obra } from './obras.ts'
import { pedido } from './pedido.ts'

const texto = (href: string) => new URL(href).searchParams.get('text')

describe('pedido', () => {
  it('manda el título y el enlace de la obra', () => {
    const p = pedido(obra('pez-de-nacar'))
    expect(p.boton).toBe('Pedir esta obra')
    expect(texto(p.href)).toMatch(/«Pez de nácar»: https:.*\/obra\/pez-de-nacar\/$/)
  })

  it('enseña medidas y precio propios si los hay', () => {
    const p = pedido({ ...obra('pez-de-nacar'), medidas: '20 × 30 cm', precio: 90 })
    expect(p.tecnica).toBe('Acuarela, 20 × 30 cm')
    expect(p.precio).toBe('90 €')
  })

  it('en mascotas encarga un retrato en vez de comprar ese', () => {
    const p = pedido(obra('perro-a-lapiz'))
    expect(p.boton).toBe('Encargar un retrato')
    expect(texto(p.href)).toContain('retrato de mi mascota')
  })
})
