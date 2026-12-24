import { t, useLang } from '../data/ui'
import { urlReporte } from '../data/reporte'

/* Pie común de las fichas: nombre del mapa y «Reportar error» con la ficha ya puesta */
export function PieFicha({ ficha }: { ficha: string }) {
  const lang = useLang()
  return (
    <div id="panel-nav" className="con-reporte">
      <span className="nav-note">{`${t(lang, 'app_title')} ${t(lang, 'map_subtitle')}`}</span>
      <a className="report-link" href={urlReporte(ficha)} target="_blank" rel="noopener noreferrer"
        aria-label={`${t(lang, 'report')}: ${ficha} (${t(lang, 'new_tab')})`}>{t(lang, 'report')}</a>
    </div>
  )
}
