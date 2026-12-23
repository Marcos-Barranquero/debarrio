import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { TECNICAS_TEXTO } from '../datos/contenido.ts'
import { OBRAS } from '../datos/obras.ts'
import { Obras } from './Obras.tsx'

const cuantas = (tecnica: string) => OBRAS.filter((o) => o.tecnica === tecnica).length
const mas = () => screen.queryByRole('button', { name: 'Ver más obras' })
const fichas = () => screen.getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('/obra/'))

describe('Mis obras', () => {
  it('enseña las obras por tandas hasta llegar a todas, menos los encargos', async () => {
    render(<Obras />)
    const total = OBRAS.length - cuantas('encargo')
    expect(fichas().length).toBeLessThan(total)
    for (let b = mas(); b; b = mas()) await userEvent.click(b)
    expect(fichas().length).toBe(total)
  })

  it('alterna las técnicas en vez de agruparlas', () => {
    render(<Obras />)
    const tecnicas = fichas()
      .slice(0, 8)
      .map((a) => a.querySelector('strong')?.nextSibling?.textContent)
    expect(new Set(tecnicas).size).toBe(8)
  })

  it('cada técnica enlaza de una vez todas sus obras y se marca en el menú', () => {
    for (const t of TECNICAS_TEXTO) {
      const { unmount } = render(<Obras tecnica={t.id} />)
      expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(t.nombre)
      expect(fichas().length, t.id).toBe(cuantas(t.id))
      expect(mas()).toBeNull()
      const filtros = within(screen.getByRole('navigation', { name: 'Técnicas' }))
      expect(filtros.getByRole('link', { current: 'page' }).textContent).toBe(t.nombre)
      unmount()
    }
  })

  it('en mascotas enseña un retrato a medias y cómo encargar el suyo', () => {
    render(<Obras tecnica="mascotas" />)
    expect(screen.getByRole('heading', { name: 'De la tinta al color' })).toBeTruthy()
    const enlace = screen.getByRole('link', { name: /Encargar un retrato/ }).getAttribute('href')
    expect(decodeURIComponent(enlace ?? '')).toContain('retrato de mi mascota')
  })

  it('en bajorrelieves se puede encargar uno', () => {
    render(<Obras tecnica="bajorrelieve" />)
    expect(screen.getByRole('link', { name: 'Pedir un bajorrelieve · Desde 30 €' })).toBeTruthy()
  })
})
