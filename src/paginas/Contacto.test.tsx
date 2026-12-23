import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CONTACTO } from '../datos/contacto.ts'
import { Contacto, enlaceDelMensaje } from './Contacto.tsx'

const DATOS = { nombre: 'Ana', asunto: 'Bajorrelieves', mensaje: 'Un azulejo & más' }

describe('formulario de contacto', () => {
  it('abre WhatsApp con el mensaje preparado', async () => {
    const open = vi.fn()
    vi.stubGlobal('open', open)
    render(<Contacto />)
    await userEvent.type(screen.getByLabelText('Nombre'), DATOS.nombre)
    await userEvent.selectOptions(screen.getByLabelText('Asunto'), DATOS.asunto)
    await userEvent.type(screen.getByLabelText('Mensaje'), DATOS.mensaje)
    await userEvent.click(screen.getByRole('button', { name: 'Seguir en WhatsApp' }))
    expect(open).toHaveBeenCalledOnce()
    const texto = new URL(open.mock.calls[0][0]).searchParams.get('text')
    for (const dato of Object.values(DATOS)) expect(texto).toContain(dato)
  })

  it('no sigue si faltan datos', async () => {
    const open = vi.fn()
    vi.stubGlobal('open', open)
    render(<Contacto />)
    await userEvent.click(screen.getByRole('button', { name: 'Seguir en WhatsApp' }))
    expect(open).not.toHaveBeenCalled()
  })

  it('prepara el correo con asunto y mensaje', () => {
    const url = new URL(enlaceDelMensaje('correo', DATOS))
    expect(url.protocol).toBe('mailto:')
    expect(url.pathname).toBe(CONTACTO.email)
    expect(url.searchParams.get('subject')).toBe(DATOS.asunto)
    expect(url.searchParams.get('body')).toContain(DATOS.mensaje)
  })
})
