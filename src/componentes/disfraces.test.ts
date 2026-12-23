import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { DISFRACES, disfrazDe, pascua } from './disfraces.ts'

const el = (fecha: string) => disfrazDe(new Date(`${fecha}T18:00`))?.id

describe('disfraces de la medusa', () => {
  it('cambia en las fechas señaladas, incluidos el primer y el último día', () => {
    expect(['2026-11-30', '2026-12-01', '2026-12-24', '2027-01-04'].map(el)).toEqual([
      undefined,
      ...Array(3).fill('navidad'),
    ])
    expect(['2027-01-05', '2027-01-06', '2027-01-07', '2027-01-09', '2027-01-10'].map(el)).toEqual([
      'reyes',
      'reyes',
      'navidad',
      'navidad',
      undefined,
    ])
    expect(['2027-05-07', '2027-05-15', '2027-05-18'].map(el)).toEqual([undefined, 'san-isidro', undefined])
    expect(['2027-10-23', '2027-10-31', '2027-11-01', '2027-11-02'].map(el)).toEqual([
      undefined,
      'halloween',
      'halloween',
      undefined,
    ])
  })

  it('calcula la Semana Santa de cada año', () => {
    const fecha = (d: Date) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-')
    expect([2025, 2026, 2027, 2028, 2030].map((a) => fecha(pascua(a)))).toEqual([
      '2025-4-20',
      '2026-4-5',
      '2027-3-28',
      '2028-4-16',
      '2030-4-21',
    ])
    expect(['2027-03-20', '2027-03-21', '2027-03-29', '2027-03-30'].map(el)).toEqual([
      undefined,
      'pascua',
      'pascua',
      undefined,
    ])
  })

  it('se puede ver cualquiera fuera de fecha', () => {
    const verano = new Date(2027, 6, 15)
    expect(disfrazDe(verano)).toBeUndefined()
    expect(disfrazDe(verano, '?disfraz=halloween')?.id).toBe('halloween')
    expect(disfrazDe(verano, '?disfraz=nada')).toBeUndefined()
  })

  it('todos tienen su dibujo', () => {
    for (const d of DISFRACES) expect(existsSync(`public/disfraces/${d.id}.webp`), d.id).toBe(true)
  })
})
