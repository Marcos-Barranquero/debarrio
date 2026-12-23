import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { OBRAS } from '../datos/obras.ts'
import { Obras } from './Obras.tsx'

const cuantas = (tecnica: string) => OBRAS.filter((o) => o.tecnica === tecnica).length
const visibles = () => within(screen.getByRole('list')).getAllByRole('listitem').length

describe('Mis obras', () => {
  it('enseña todas las obras menos los encargos', () => {
    render(<Obras />)
    expect(visibles()).toBe(OBRAS.length - cuantas('encargo'))
  })

  it('alterna las técnicas en vez de agruparlas', () => {
    render(<Obras />)
    const primeras = within(screen.getByRole('list')).getAllByRole('listitem').slice(0, 7)
    const tecnicas = primeras.map((li) => li.querySelector('strong')?.nextSibling?.textContent)
    expect(new Set(tecnicas).size).toBe(7)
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

  it('ignora una técnica que no existe', () => {
    history.replaceState(null, '', '/?tecnica=ceramica')
    render(<Obras />)
    expect(screen.getByRole('button', { name: 'Todas' }).getAttribute('aria-pressed')).toBe('true')
  })
})
