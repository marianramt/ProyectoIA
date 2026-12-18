import { useSyncExternalStore } from 'react'

const consulta = window.matchMedia('(max-width: 767px)')
const suscribir = (avisar: () => void) => {
  consulta.addEventListener('change', avisar)
  return () => consulta.removeEventListener('change', avisar)
}

/** true por debajo de 768 px, donde Figma usa las pantallas «· móvil». */
export const useEsMovil = () => useSyncExternalStore(suscribir, () => consulta.matches)
