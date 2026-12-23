import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { OBRAS } from '../datos/obras.ts'
import { Obras } from './Obras.tsx'

const cuantas = (tecnica: string) => OBRAS.filter((o) => o.tecnica === tecnica).length
const mas = () => screen.queryByRole('button', { name: 'Ver más obras' })
const visibles = () => within(screen.getAllByRole('list')[0]).getAllByRole('listitem').length

describe('Mis obras', () => {
  it('enseña las obras por tandas hasta llegar a todas, menos los encargos', async () => {
    render(<Obras />)
    const total = OBRAS.length - cuantas('encargo')
    expect(visibles()).toBeLessThan(total)
    for (let b = mas(); b; b = mas()) await userEvent.click(b)
    expect(visibles()).toBe(total)
  })

  it('alterna las técnicas en vez de agruparlas', () => {
    render(<Obras />)
    const primeras = within(screen.getByRole('list')).getAllByRole('listitem').slice(0, 8)
    const tecnicas = primeras.map((li) => li.querySelector('strong')?.nextSibling?.textContent)
    expect(new Set(tecnicas).size).toBe(8)
  })

  it('filtra por técnica y lo guarda en la dirección', async () => {
    render(<Obras />)
    await userEvent.click(screen.getByRole('button', { name: 'Óleos' }))
    expect(visibles()).toBe(cuantas('oleo'))
    expect(location.search).toBe('?tecnica=oleo')
    await userEvent.click(screen.getByRole('button', { name: 'Todas' }))
    expect(location.search).toBe('')
  })

  it('abre ya filtrada si la dirección lo pide', () => {
    history.replaceState(null, '', '/?tecnica=grabado')
    render(<Obras />)
    expect(screen.getByRole('button', { name: 'Grabados' }).getAttribute('aria-pressed')).toBe('true')
    expect(visibles()).toBe(cuantas('grabado'))
  })

  it('en mascotas enseña un retrato a medias y cómo encargar el suyo', () => {
    history.replaceState(null, '', '/?tecnica=mascotas')
    render(<Obras />)
    expect(screen.getByRole('heading', { name: 'De la tinta al color' })).toBeTruthy()
    const enlace = screen.getByRole('link', { name: /Encargar un retrato/ }).getAttribute('href')
    expect(decodeURIComponent(enlace ?? '')).toContain('retrato de mi mascota')
  })

  it('ignora una técnica que no existe', () => {
    history.replaceState(null, '', '/?tecnica=ceramica')
    render(<Obras />)
    expect(screen.getByRole('button', { name: 'Todas' }).getAttribute('aria-pressed')).toBe('true')
  })
})
