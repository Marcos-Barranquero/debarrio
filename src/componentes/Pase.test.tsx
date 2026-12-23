import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Pase } from './Pase.tsx'

const activa = () => document.querySelector('[data-activa="true"] :is(h1, h2)')?.textContent
const pasan = (ms: number) => act(() => vi.advanceTimersByTime(ms))

describe('pase de la portada', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => void vi.useRealTimers())

  it('avanza solo y vuelve a empezar', () => {
    render(<Pase />)
    const vistas = [0, 1, 2, 3].map((i) => {
      if (i) pasan(6500)
      return activa()
    })
    expect(new Set(vistas.slice(0, 3)).size).toBe(3)
    expect(vistas[3]).toBe(vistas[0])
  })

  it('se detiene con su botón', () => {
    render(<Pase />)
    const antes = activa()
    fireEvent.click(screen.getByRole('button', { name: 'Detener el pase' }))
    pasan(20000)
    expect(activa()).toBe(antes)
  })

  it('no arranca si se ha pedido menos movimiento', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
    render(<Pase />)
    const antes = activa()
    pasan(20000)
    expect(activa()).toBe(antes)
  })

  it('cambia con las flechas, también hacia atrás', () => {
    render(<Pase />)
    const antes = activa()
    fireEvent.click(screen.getByRole('button', { name: 'Anterior' }))
    expect(activa()).not.toBe(antes)
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    expect(activa()).toBe(antes)
  })
})
