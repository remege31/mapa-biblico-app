// Varios lugares comparten sitio en el mapa y un clic no los distingue:
// este panel los ofrece como botones para elegir cuál abrir.
import type { Lugar } from '../types/lugar'
import type { Lang } from '../data/lang'
import { t } from '../data/ui'
import { DrawerHeader } from './InfoCards'

export function PanelElegir({ lugares, onClose, onBack, onSelectLugar, lang }: {
  lugares: Lugar[]
  onClose: () => void
  onBack: () => void
  onSelectLugar: (lugar: Lugar) => void
  lang: Lang
}) {
  const tipo = (l: Lugar) => t(lang, l.tipo === 'ciudad' ? 'tipo_ciudad' : l.tipo === 'territorio' ? 'tipo_territorio' : 'tipo_natural')
  return (
    <>
      <DrawerHeader title={t(lang, 'elegir_t')} onClose={onClose} onBack={onBack} />
      <div id="panel-body" className="panel-body-scroll">
        <p className="elegir-desc">{t(lang, 'elegir_d')}</p>
        <ul className="elegir-list">
          {lugares.map(l => (
            <li key={l.id}>
              <button type="button" className="elegir-btn" onClick={() => onSelectLugar(l)}>
                <span className="elegir-nombre">{l.nombre}</span>
                <span className="elegir-tipo">{tipo(l)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
