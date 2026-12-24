/* «Reportar error»: formulario externo de Google Forms, sin servidor propio (decisión 19).
 * El campo «¿Dónde está el error?» viaja en la dirección: quien reporta no tiene que escribir de qué ficha habla. */
const FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSceqopeXUx6MoYd7YmZ4DAbgs1lKdx0HDUUnyrfRazruqt13A/viewform'
const CAMPO_FICHA = 'entry.698953854'

export function urlReporte(ficha?: string): string {
  const url = new URL(FORM_URL)
  url.searchParams.set('hl', 'es')
  if (ficha) {
    url.searchParams.set('usp', 'pp_url')
    url.searchParams.set(CAMPO_FICHA, ficha)
  }
  return url.toString()
}
