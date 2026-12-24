# Fuentes, licencias y procedencia de datos — Mundo Bíblico · Mapa interactivo

Última revisión: 2026-11-03 (licencias y titular; antes, 2026-10-19: añadido Theographic como fuente de contraste). Referencia de rigor: https://viz.bible/bible-data/

## Procedencia de coordenadas (campo `fuente_coordenadas`)
Comparación de `lat`/`lng` de cada JSON con la tabla maestra de lugares (valores TIPNR; la geolocalización de TIPNR se basa en OpenBible):
- `tipnr` (209): diferencia ≤ 0,01° (~1 km) respecto a TIPNR.
- `revisada` (77): diferencia > 0,01°; ajustada por el proyecto. **El método/fuente primaria de cada ajuste no está registrado.**
- `propia` (10): lugar sin fila en TIPNR.
Al cambiar lat/lng de un lugar: reclasificar con el criterio anterior y actualizar los 3 idiomas (es, en/, it/).

## Conjuntos de datos
| Dato | Fuente | Licencia | Crédito exigido |
|---|---|---|---|
| Lugares / nombres | STEPBible TIPNR | CC BY 4.0 | "STEP Bible" (www.STEPBible.org) |
| Geolocalización base | OpenBible.info Bible Geocoding | CC BY 4.0 | OpenBible.info |
| Contraste de coordenadas | Theographic Bible Metadata (R. Rouse, Viz.Bible); incluye OpenBible.info, Pelagios Recogito, Pleiades, GeoNames | CC BY-SA 4.0 (cada fuente original conserva su licencia) | Theographic Bible Metadata — Robert Rouse, Viz.Bible. Solo se usa para comparar; no se importan sus datos. |
| Fronteras históricas | aourednik/historical-basemaps | GPL-3.0 (repo; sin licencia de datos separada) | — |
| Mapa base | Natural Earth (tierra, lagos y ríos, recortados en `public/geo/base_mapa.json`) | Dominio público | «Mapa base: Natural Earth» |
| Tipografías | Inter (Rasmus Andersson) y Spectral (Production Type), autoalojadas con `@fontsource` | SIL Open Font License 1.1 | — |
| Texto bíblico | NBJ (verificación de referencias, no se muestra su texto); enlaces de lectura a Bible Gateway: RVR1960 (es) — NIV (en) y NR06 (it) solo si se reactivan EN/IT, y entonces hay que acreditarlas | © editoriales | — |
| Tradiciones | Sefaria (Midrash, Talmud); Altafsir (Ibn Kathir) | Sefaria: por obra · Altafsir: © Royal Aal al-Bayt Institute | — |

## Textos propios
Descripciones, historias, personajes y contexto religioso: redactados con asistencia de IA (Claude) y aprobados por la autora (declarado en Fuentes → "Autoría y uso de IA").

## Decisiones (2026-10-19)
- Licencia: código MIT (`LICENSE`); contenido y datos propios CC BY-SA 4.0 (`LICENSE-CONTENT.md`). Visible en Menú → Créditos.
- Citas bíblicas: 5 citas largas de `madian` y `ur` pasadas a paráfrasis con referencia (ES/EN/IT). Quedan fragmentos de 3–6 palabras (p. ej. Heb 11:8, 11:10), aceptables como cita breve.
- Sefaria/Altafsir: solo se citan por nombre (no se reproducen textos).

## Verificación de referencias de tradiciones (2026-12-23)

Revisadas las 306 entradas de judaísmo e islam de las fichas en español. Sustituye al muestreo del 19 de octubre de 2026, que queda en el historial de git.

- **Contra qué se comprobó:** exportación oficial de Sefaria (Talmud, Mishná, Midrash, Targum, Mishné Torá), texto del Corán en español, tafsir de Ibn Kathir (spa5k/tafsir_api) y hadices de Bujari y Muslim (fawazahmed0/hadith-api).
- **Resultado:** 247 entradas cambiadas y 59 sin cambios. Las citas erróneas se corrigieron o se retiraron. Las fórmulas vagas («Tanaj / Talmud», «Corán / Hadiz», «Comentario rabínico tradicional…») se cambiaron por una referencia concreta o se retiraron.

> ⚠ **Límites.** En 51 fichas no se localizó fuente rabínica para lo que se atribuía a la tradición judía: el texto se reescribió a partir del pasaje bíblico y las lecturas son interpretación del proyecto. No se comprobaron las obras de Josefo, Ben Sira, Eldad ha-Dani e Ibn Battuta. Las referencias del cristianismo se revisaron después (apartado siguiente). Las versiones en inglés e italiano (`en/`, `it/`), que no están activas, conservan las citas anteriores.

## Verificación de referencias del cristianismo (2026-12-24)

Revisadas las 210 entradas de cristianismo de las fichas en español.

- **Contra qué se comprobó:** el Nuevo Testamento (World English Bible) y traducciones en línea de los Padres de la Iglesia: New Advent para la mayoría, y otras ediciones para Orígenes, Ambrosio, Melitón de Sardes y Gregorio de Nisa.
- **Resultado:** 198 entradas cambiadas y 12 sin cambios. Las citas erróneas se corrigieron o se retiraron, y las fórmulas vagas («Nuevo Testamento / Padres de la Iglesia», «Comentarios patrísticos…») se cambiaron por una referencia concreta.

> ⚠ **Límites.** Donde no se encontró una fuente patrística, el texto cuenta lo que dice el pasaje bíblico; las lecturas marcadas con «puede leerse» son interpretación del proyecto. Los Padres se consultaron en traducción, no en griego o latín. Los campos de similitudes y diferencias solo se cambiaron en 8 fichas. Las versiones en inglés e italiano conservan las citas anteriores.
