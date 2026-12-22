import { useCallback, useEffect, useRef } from 'react'

const TITULO = '.drawer-header-title'

function usable(el: HTMLElement | null): el is HTMLElement {
  return !!el && el.isConnected && !el.closest('[inert]') && el.getClientRects().length > 0
}

/* Teclado y foco de la ficha y del menú (mismo comportamiento que Mundo Homérico):
 * al abrir una vista el foco pasa a su título; al cerrarla vuelve a quien la abrió;
 * Esc cierra (antes vacía el buscador, si tiene texto); y Tab no sale del menú,
 * ni de la ficha en móvil. */
export function useFocoPanel({ visible, vista, lugarId, modalId, hayBusqueda, onVaciarBusqueda, onCerrar }: {
  visible: boolean          // hay ficha o menú a la vista
  vista: string             // identifica lo que se muestra; si cambia, el foco va al título
  lugarId: string | undefined
  modalId: 'menu-drawer' | 'panel' | null
  hayBusqueda: boolean
  onVaciarBusqueda: () => void
  onCerrar: () => void
}) {
  const origen = useRef<{ el: HTMLElement | null; pin: string | undefined }>({ el: null, pin: undefined })
  const devolver = useRef(false)
  const primera = useRef(true)

  /** Se llama justo antes de cerrar: el foco volverá a donde estaba. */
  const devolverFoco = useCallback(() => { devolver.current = true }, [])

  useEffect(() => {
    /* al cargar la página el foco no se mueve */
    if (primera.current) { primera.current = false; return }
    const activo = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (devolver.current) {
      devolver.current = false
      const { el, pin } = origen.current
      /* los pines se redibujan al elegir un lugar: se busca el nuevo por su id */
      const nuevoPin = pin ? document.querySelector<HTMLElement>(`.pin-hit[data-pin="${CSS.escape(pin)}"]`) : null
      const destino = [el, nuevoPin, document.getElementById('topbar-menu-btn')].find(usable)
      destino?.focus({ preventScroll: true })
      return
    }
    if (!visible || activo?.id === 'panel-toggle') return
    if (!activo || activo === document.body) origen.current = { el: null, pin: lugarId }
    else if (!activo.closest('#panel, #menu-drawer')) origen.current = { el: activo, pin: activo.dataset.pin }
    document.querySelector<HTMLElement>(`${vista === 'menu' ? '#menu-drawer' : '#panel'} ${TITULO}`)?.focus({ preventScroll: true })
  }, [visible, vista, lugarId])

  const estado = useRef({ visible, hayBusqueda, onVaciarBusqueda, onCerrar })
  useEffect(() => { estado.current = { visible, hayBusqueda, onVaciarBusqueda, onCerrar } })
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      const s = estado.current
      if (s.hayBusqueda) s.onVaciarBusqueda()
      else if (s.visible) s.onCerrar()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!modalId) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const caja = document.getElementById(modalId)
      if (!caja) return
      const items = [...caja.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter(el => el.getClientRects().length > 0)
      if (!items.length) return
      const primero = items[0], ultimo = items[items.length - 1]
      const activo = document.activeElement
      if (!caja.contains(activo)) { e.preventDefault(); primero.focus() }
      else if (e.shiftKey && (activo === primero || activo === caja.querySelector(TITULO))) { e.preventDefault(); ultimo.focus() }
      else if (!e.shiftKey && activo === ultimo) { e.preventDefault(); primero.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [modalId])

  return devolverFoco
}
