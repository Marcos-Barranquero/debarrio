export const CONTACTO = {
  instagram: 'https://www.instagram.com/deb4rrio/',
  email: 'debarrio1978@gmail.com',
  telefono: '+34 696 42 19 41',
}

export const whatsapp = (mensaje: string) =>
  `https://wa.me/${CONTACTO.telefono.replace(/\D/g, '')}?text=${encodeURIComponent(mensaje)}`
