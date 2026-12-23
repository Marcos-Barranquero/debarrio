import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { obra } from '../datos/obras.ts'
import { Compartir } from './Compartir.tsx'

it('sin menú de compartir, copia el enlace de la obra y lo dice', async () => {
  const usuario = userEvent.setup()
  render(<Compartir obra={obra('pargo')} />)
  await usuario.click(screen.getByRole('button', { name: 'Compartir' }))
  expect(await screen.findByText('Enlace copiado')).toBeTruthy()
  expect(await navigator.clipboard.readText()).toMatch(/\/obra\/pargo\/$/)
})
