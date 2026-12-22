import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import L from 'leaflet'
import type { Lugar, ModoTestamento } from '../types/lugar'
import { hitSize, hitTarget, nearestPin, pinesJuntos, syncTabbable } from '../components/pinHit'
import { LabelLayout, textWidth } from '../components/labelLayout'
import { makeIcon, pinMetrics, LABEL_FONT } from '../components/mapIcons'
import { hasAT, hasNT } from '../components/mapFilters'
import { subtipoDe } from '../data/subtipos'

/* zoom a partir del cual aparece cada jerarquía (los primarios, siempre) */
const ZOOM_MINIMO: Record<string, number> = { secundario: 6, terciario: 8, sublugar: 10, monte: 8, agua_mayor: 7, agua_menor: 9 }

const puntoDe = (map: L.Map, l: Lugar) => {
  const p = map.latLngToContainerPoint([l.lat, l.lng])
  return { x: p.x, y: p.y }
}

export function useMarkers(opts: {
  mapRef: RefObject<L.Map | null>
  markersRef: RefObject<Map<string, L.Marker>>
  cbRef: RefObject<(lugar: Lugar) => void>
  /* clic sobre varios pines que comparten sitio */
  onVariosRef: RefObject<(lugares: Lugar[]) => void>
  setShowHint: (value: boolean) => void
  lugares: Lugar[]
  lugaresActive: boolean
  naturalezaActive: boolean
  territoriosActive: boolean
  testamento: ModoTestamento
  selectedId: string | undefined
  showHint: boolean
  periodId: string
  zoom: number
  /* subtipos de pin ocultos desde Capas y filtros (ver data/subtipos.ts) */
  subtiposOcultos: string[]
}) {
  const {
    mapRef, markersRef, cbRef, onVariosRef, setShowHint,
    lugares, lugaresActive, naturalezaActive, territoriosActive, testamento, selectedId, showHint, periodId, zoom, subtiposOcultos,
  } = opts
  const ocultosKey = subtiposOcultos.join(',')

  /* el hueco de cada nombre se mide con su letra: se recoloca cuando esa letra ha cargado */
  const [letraLista, setLetraLista] = useState(false)
  useEffect(() => {
    let vivo = true
    document.fonts.load(`500 14px ${LABEL_FONT}`).then(() => { if (vivo) setLetraLista(true) }, () => {})
    return () => { vivo = false }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !lugares.length) return

    // Todas las capas de puntos apagadas → ocultar todos los pines
    if (!lugaresActive && !naturalezaActive && !territoriosActive) {
      markersRef.current.forEach(m => map.removeLayer(m))
      markersRef.current.clear()
      return
    }

    // Filtrar por capa (según tipo) y por testamento activo.
    //   region_natural → Naturaleza · territorio → Territorio · ciudad → Lugares
    const lugaresFiltrados = lugares.filter(l => {
      const capaActiva =
        l.tipo === 'region_natural' ? naturalezaActive
        : l.tipo === 'territorio' ? territoriosActive
        : lugaresActive
      /* el lugar seleccionado se muestra siempre, aunque su capa, época o testamento estén filtrados */
      if (l.id === selectedId) return true
      if (!capaActiva) return false
      const sub = subtipoDe(l)
      if (sub && ocultosKey.split(',').includes(sub)) return false
      if (testamento === 'AT') return hasAT(l)
      if (testamento === 'NT') return hasNT(l)
      return true
    })

    // Eliminar markers de lugares que ya no son visibles
    markersRef.current.forEach((marker, id) => {
      if (!lugaresFiltrados.find(l => l.id === id)) {
        map.removeLayer(marker)
        markersRef.current.delete(id)
      }
    })

    // Collision avoidance por distancia mínima entre pins
    const ORDEN: Record<string, number> = { primario: 0, secundario: 1, terciario: 2 }
    /* T5: Jerusalén y el lugar seleccionado se pintan primero para que anclen
       su clúster — así conservan su label y los pines superpuestos ocultan el
       suyo (antes los primarios estaban exentos y se apilaban ilegibles). */
    const anchorRank = (id: string) => (id === 'jerusalen' ? 0 : id === selectedId ? 1 : 2)
    const sorted = [...lugaresFiltrados].sort((a, b) => {
      const ra = anchorRank(a.id), rb = anchorRank(b.id)
      if (ra !== rb) return ra - rb
      const ja = a.jerarquia_pin ?? 'primario'
      const jb = b.jerarquia_pin ?? 'primario'
      return (ORDEN[ja] ?? 2) - (ORDEN[jb] ?? 2)
    })

    const esAtenuado = (l: Lugar) =>
      periodId !== 'todos' && !(l.periodos_at ?? []).includes(periodId) && l.id !== selectedId
    const esOcultoPorZoom = (l: Lugar) => {
      if (l.id === selectedId) return false
      const jerarquia = l.jerarquia_pin ?? 'primario'
      return zoom < (ZOOM_MINIMO[jerarquia] ?? 0)
    }
    /* pines que se pueden pulsar ahora mismo: de ellos sale la zona de clic */
    const pulsables = sorted.filter(l => !esOcultoPorZoom(l) && !esAtenuado(l))
    const puntos = pulsables.map(l => ({ id: l.id, ...puntoDe(map, l) }))
    const objetivo = hitTarget()
    const etiquetas = new LabelLayout(pulsables.map(l => ({ id: l.id, ...puntoDe(map, l), r: pinMetrics(l, zoom, l.id === selectedId).r })))

    /* los lugares menores solo llevan nombre si tienen aire alrededor (el resto, si cabe) */
    const AIRE = 64
    const colocados: { x: number; y: number }[] = []

    sorted.forEach(lugar => {
      const isJerusalen = lugar.id === 'jerusalen'
      const showPulse = isJerusalen && showHint
      const showTooltip = isJerusalen && showHint

      const dimmed = esAtenuado(lugar)
      const jerarquia = lugar.jerarquia_pin ?? 'primario'

      if (esOcultoPorZoom(lugar)) {
        const existing = markersRef.current.get(lugar.id)
        if (existing) {
          map.removeLayer(existing)
          markersRef.current.delete(lugar.id)
        }
        return
      }

      const pt = map.latLngToContainerPoint([lugar.lat, lugar.lng])

      /* Jerusalén y el seleccionado son ancla: nunca pierden su etiqueta. */
      const isAnchor = isJerusalen || lugar.id === selectedId
      const m = pinMetrics(lugar, zoom, lugar.id === selectedId)
      const menor = !isAnchor && jerarquia !== 'primario' && jerarquia !== 'secundario'
      const sinAire = menor && colocados.some(p => Math.hypot(p.x - pt.x, p.y - pt.y) < AIRE)
      if (!dimmed) colocados.push({ x: pt.x, y: pt.y })
      const labelPos = dimmed || sinAire ? null : etiquetas.place(
        { id: lugar.id, x: pt.x, y: pt.y, r: m.r },
        textWidth(m.label, `500 ${m.labelSize}px ${LABEL_FONT}`), m.labelSize * 1.2, m.gap, m.gap + 2, isAnchor)

      const icon = makeIcon(lugar, lugar.id === selectedId, zoom, showPulse, showTooltip, dimmed, labelPos,
        hitSize({ id: lugar.id, x: pt.x, y: pt.y }, puntos, objetivo))

      const existing = markersRef.current.get(lugar.id)
      if (existing) {
        map.removeLayer(existing)
        markersRef.current.delete(lugar.id)
      }

      const isSelected = lugar.id === selectedId
      const marker = L.marker([lugar.lat, lugar.lng], {
        icon,
        keyboard: false, // el pin ya trae su propio botón (tabindex, nombre, Intro/espacio): una sola parada de Tab
        zIndexOffset: isSelected ? 2000 : jerarquia === 'primario' ? 1000 : jerarquia === 'secundario' ? 500 : 100,
      })

      if (!dimmed) {
        marker.on('click', e => {
          const id = nearestPin(map, e.originalEvent, lugar.id, pulsables)
          const elegido = pulsables.find(l => l.id === id) ?? lugar
          if (elegido.id === 'jerusalen' && showHint) setShowHint(false)
          /* con teclado cada pin tiene su propia parada: se abre directamente */
          const conPuntero = e.originalEvent.clientX || e.originalEvent.clientY
          const juntos = conPuntero ? pinesJuntos(map, elegido, pulsables) : [elegido]
          if (juntos.length > 1) onVariosRef.current(juntos)
          else cbRef.current(elegido)
        })
      }

      marker.addTo(map)
      if (!dimmed) {
        marker.bindTooltip(lugar.nombre, {
          direction: "top",
          offset: [0, -12],
          className: "pin-tooltip",
        })
      }
      markersRef.current.set(lugar.id, marker)
    })

    const sync = () => syncTabbable(map)
    sync()
    map.on('moveend', sync)
    return () => { map.off('moveend', sync) }
  }, [lugares, selectedId, zoom, showHint, periodId, testamento, lugaresActive, naturalezaActive, territoriosActive, ocultosKey, letraLista])
}
