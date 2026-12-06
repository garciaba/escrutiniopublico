# Registro de decisiones

Decisiones del agente de código y propuestas que esperan al propietario. Cada entrada indica su estado: **tomada** (aplicada en el código), **decidida** (aprobada por el propietario), **propuesta** (el agente recomienda, el propietario decide) o **pendiente** (sin recomendación cerrada). Los hechos citados están documentados en [data-dictionary.md](data-dictionary.md).

| ID    | Tema                                                             | Estado    | Hito afectado |
| ----- | ---------------------------------------------------------------- | --------- | ------------- |
| D-001 | Ejecutar TypeScript con Node 22 sin paso de compilación          | Tomada    | Todos         |
| D-002 | Versiones de herramientas y librerías                            | Tomada    | Todos         |
| D-003 | `User-Agent` frente al cortafuegos del Congreso                  | Decidida  | 1, 4          |
| D-004 | Guardar los JSON de votaciones en lugar de los ZIP               | Decidida  | 1             |
| D-005 | Qué legislatura publicar tras la disolución                      | Decidida  | 1–3           |
| D-006 | Índice con cobertura del 40 %                                    | Decidida  | 2, 3          |
| D-007 | Cómo identificar a los miembros del Gobierno                     | Decidida  | 2             |
| D-008 | Identificación de los diputados por su nombre                    | Decidida  | 1             |
| D-009 | Recuento de intervenciones                                       | Decidida  | 1, 2          |
| D-010 | Voto telemático                                                  | Decidida  | 1             |
| D-011 | Enlace a la ficha oficial del Congreso                           | Decidida  | 1, 3          |
| D-012 | Exportación de órganos mediante POST                             | Tomada    | 1             |
| D-013 | Intervenciones en la Diputación Permanente                       | Decidida  | 2             |
| D-014 | Datos excluidos por la política de datos personales              | Tomada    | 1             |
| D-015 | Código oficial `codParlamentario` junto al nombre                | Decidida  | 1             |
| D-016 | Tercera dimensión con preguntas y solicitudes de informe         | Decidida  | 1, 2          |
| D-017 | Capturar las agendas antes de la XVI                             | Decidida  | 1             |
| D-018 | Tabla `firmantes` y crédito por iniciativa                       | Tomada    | 1, 2          |
| D-019 | Historial de grupo desde el voto                                 | Tomada    | 1, 2          |
| D-020 | Intervenciones que no cuentan se conservan con su motivo         | Tomada    | 1, 2          |
| D-021 | Volcados diarios no versionados y ejecución `--offline`          | Tomada    | 1, 4          |
| D-022 | Iniciativas que el buscador oficial no puede servir              | Tomada    | 1             |
| D-023 | Población de referencia en periodos cortos                       | Tomada    | 2             |
| D-024 | Miembros del Gobierno: evaluación por etapas                     | Propuesta | 2             |
| D-025 | Fecha de cálculo y periodos tras el cierre de la legislatura     | Tomada    | 2, 4          |
| D-026 | Detalles del cálculo que la especificación no fija               | Tomada    | 2             |
| D-027 | Correcciones de la ingesta detectadas en el contraste del hito 2 | Tomada    | 1, 2          |
| D-028 | Nombre y dominio del proyecto                                    | Decidida  | 3–5           |

## D-001 · Ejecutar TypeScript con Node 22 sin paso de compilación

**Tomada (2026-11-23).** Node 22.18 o superior ejecuta ficheros `.ts` eliminando los tipos, sin dependencias extra. Los scripts se lanzan con `node fichero.ts`; `tsc --noEmit` comprueba los tipos y `erasableSyntaxOnly` impide construcciones que Node no sabe ejecutar (enums, namespaces). Evita añadir `tsx` o un paso de build, que la especificación no lista.

## D-002 · Versiones de herramientas y librerías

**Tomada (2026-11-23).** Versiones fijadas con al menos dos semanas de antigüedad. TypeScript 6.0.3 en lugar de 7.x porque `typescript-eslint` 8.72 solo admite TypeScript < 6.1. Del conjunto previsto se usan ya `cheerio` (enlaces de las páginas índice) y `fflate` (ZIP). `fast-xml-parser` y `csv-parse` no hacen falta todavía porque las cinco familias tienen JSON; `zod` entra en el hito 1 con los esquemas.

## D-003 · `User-Agent` frente al cortafuegos del Congreso

**Decidida por el propietario (2026-11-23): se usa `EscrutinioPublico/<versión>`.** La especificación pedía identificarse con un `User-Agent` que incluya la URL del proyecto y un contacto. El cortafuegos del Congreso responde 403 a varios valores, entre ellos `escano-discovery/0.1 (+https://github.com/garciaba/escrutiniopublico)`, `curl/…` y `Python-urllib/…`. `EscrutinioPublico/0.1` es aceptado. No se ha seguido probando variantes para no tantear el cortafuegos.

- **Decisión:** `EscrutinioPublico/<versión>`, honesto y sin imitar a un navegador. Queda como mejora opcional escribir al Congreso (datos abiertos) para pedir que acepte un `User-Agent` con URL y contacto.
- Configurable en `config/project.ts` (`http.userAgent`).
- Riesgo: si el cortafuegos endurece el filtro, el pipeline fallará con 403 sin reintentos; el runbook debe cubrirlo.

## D-004 · Guardar los JSON de votaciones en lugar de los ZIP

**Decidida por el propietario (2026-11-23).** La especificación guardaba los ZIP en `data/raw/votaciones/`. Cada ZIP incluye, además del JSON, el XML, un PDF y un PNG por votación: la legislatura entera ocuparía de 200 a 300 MB en git. Los JSON son el 5 % de ese tamaño.

- **Decisión:** guardar solo los `sesion<n>votacion<m>.json` extraídos, sin modificar, en `data/raw/votaciones/Leg15/Sesion<n>/`, y anotar en `manifest.json` la URL y el SHA-256 del ZIP original. La trazabilidad se mantiene y el repositorio crece unos 15 MB por legislatura.

## D-005 · Qué legislatura publicar tras la disolución

**Decidida por el propietario (2026-11-23), según la recomendación del agente.** La XV Legislatura terminó el 6 de octubre de 2026 y la XVI se constituye el 23 de diciembre. Construir hoy un ranking «en directo» de la XV no tiene sentido, y la XVI no tendrá 90 días de actividad hasta finales de marzo de 2027 como pronto.

- **Objetivo del propietario (ampliado el 2026-11-23):** publicar la información de los diputados actuales y, cuando empiece la XVI, seguir su trabajo en tiempo real.
- **Decisión:** el MVP publica el **balance completo de la XV Legislatura** (datos cerrados y estables) con el aviso de «legislatura finalizada» que ya prevé la especificación, y el pipeline se prepara para cambiar a la XVI al constituirse.
- Consecuencias para los hitos 1 a 3: los periodos «último mes» y «último trimestre» quedan como «no disponible» para la XV; el control «entre 340 y 350 diputados en activo» depende del estado de la legislatura (hoy hay 137 «activos»); la XVI arrancará con métricas casi vacías varios meses.

## D-006 · Índice con cobertura del 40 %

**Decidida por el propietario (2026-11-23): se publica el índice global con cobertura del 40 %**, como permite la regla de cobertura mínima. Solo dos dimensiones tienen dato: dedicación y participación en debates. La cobertura se muestra siempre junto al índice («calculado con 2 de 5 dimensiones»).

Opciones descartadas por ahora:

1. Esperar a tener una tercera dimensión, lo que exige el adaptador del buscador de iniciativas (fase 2, scraping).
2. Indicadores que sí están en datos abiertos, que el agente no implementa porque la especificación prohíbe improvisar métricas. Quedan como ideas para una futura versión de la metodología:
   - Preguntas orales formuladas, visibles en intervenciones (`TIPOINICIATIVA` de pregunta, 6.364 filas).
   - Participación como ponente en proyectos y proposiciones de ley (campo `PONENTES`, presente en 46 iniciativas).

## D-007 · Cómo identificar a los miembros del Gobierno

**Decidida por el propietario (2026-11-23): identificarlos por su nombre, con un cruce correcto.** Ninguna familia de datos del Congreso lista al Gobierno, y el cargo que trae el fichero de intervenciones no es fiable. Por ejemplo, atribuye «Ministro de Hacienda» a un diputado raso y cargos ministeriales a personas que nunca lo fueron. La fuente es el BOE:

- Se recorrieron los sumarios diarios del BOE del 13/01/2020 al 06/10/2026 (API de datos abiertos, sin huecos) y se reconstruyeron, decreto a decreto, los periodos de cada presidente, vicepresidente y ministro, incluido el Gobierno en funciones del 17/08 al 20/11/2023.
- Los nombres del BOE («Nombre Apellidos») se cruzaron con el censo con las reglas estrictas de D-008 y cada par se revisó a mano.
- Resultado: **18 diputados de la XV fueron miembros del Gobierno durante su mandato**, listados en `governmentMembers` de `config/overrides.ts` con sus fechas y las referencias del BOE. Cinco de ellos lo fueron solo en funciones: Belarra, Miñones, Héctor Gómez, Iceta y Raquel Sánchez. Óscar López y Milagros Tolón no aparecen porque sus etapas de diputado y de ministro no coinciden.
- El pipeline cruzará esos periodos con el mandato de cada diputado para aplicar la regla de la sección 7 de la especificación.

## D-008 · Identificación de los diputados por su nombre

**Decidida por el propietario (2026-11-23): es obligatorio que cada diputado quede identificado por su nombre, con un cruce correcto entre todas las fuentes.**

- La web muestra siempre el nombre completo tal como figura en el censo del Congreso. `diputado_id` (hash estable del nombre normalizado y la legislatura) es solo una clave interna para ficheros y URL; nunca sustituye al nombre.
- Cruce estricto: un registro se asigna a un diputado si su nombre coincide exactamente con el censo o con un alias revisado a mano en `config/overrides.ts`. No hay coincidencia aproximada automática (`pipeline/normalize/names.ts`).
- Resultado sobre la XV completa: 100 % de los votos, intervenciones y pertenencias de diputados identificados, con 6 alias (diccionario, sección 4).
- En el hito 1, un nombre nuevo sin cruzar que lleve grupo del Congreso, o con cargo «Diputado/a», no se descarta en silencio: se lista en el registro del pipeline y abre una incidencia para añadir el alias. El umbral de 0,5 % sin asignar de la especificación queda solo como red de seguridad.

## D-009 · Recuento de intervenciones

**Decidida por el propietario (2026-11-23), según la recomendación del agente.** Se cuenta una intervención por `ENLACEDIFERIDO` distinto (el fichero repite la misma intervención por cada iniciativa debatida conjuntamente) y se descartan las filas `TIPOINTERVENCION = Votación` y las de la Diputación Permanente (D-013).

Precisión añadida tras el cruce completo (diccionario, sección 4), necesaria para asignar solo a diputados: la intervención cuenta si el orador, tras quitar el sufijo de grupo y aplicar los alias, es un diputado del censo **en activo en esa fecha** y habla **como diputado o con un cargo parlamentario** (presidencia o secretaría de comisión, Mesa, candidato en una investidura). No cuentan las que hace como miembro del Gobierno, secretario de Estado u otro cargo externo, ni las posteriores a su baja.

## D-010 · Voto telemático

**Decidida por el propietario (2026-11-23), según la recomendación del agente.** `asiento = -1` aparece en un número fijo de diputados por sesión y casi seguro indica voto telemático, pero no hay documentación oficial. Se guarda como `telematico` con estado `calculado` y no interviene en ninguna puntuación.

## D-011 · Enlace a la ficha oficial del Congreso

**Decidida por el propietario (2026-11-23), con D-015.** Cada ficha de Escrutinio Público enlaza a la ficha oficial: `https://www.congreso.es/es/busqueda-de-diputados?p_p_id=diputadomodule&p_p_lifecycle=0&p_p_state=normal&p_p_mode=view&_diputadomodule_mostrarFicha=true&codParlamentario={código}&idLegislatura=XV`.

## D-012 · Exportación de órganos mediante POST

**Tomada.** La composición de órganos solo se obtiene con el botón «Exportar datos composición», que hace un POST a un recurso de la web y devuelve un adjunto JSON. Se usa esa misma petición (no se lee HTML). Los parámetros están en `config/project.ts` (`organos`) y en el diccionario, sección 3.5.

## D-013 · Intervenciones en la Diputación Permanente

**Decidida por el propietario (2026-11-23): la Diputación Permanente queda fuera.** Escrutinio Público mide la actividad en periodos ordinarios. Las intervenciones con `ORGANO = Diputación Permanente` (517 filas en la XV, 79 de ellas tras la disolución) no cuentan en ninguna métrica, y sus votaciones tampoco se ingieren. La pertenencia a la Diputación Permanente puede mostrarse en la ficha como cargo, sin efecto en la puntuación.

## D-014 · Datos excluidos por la política de datos personales

**Tomada.** No se descargan las declaraciones de intereses económicos (`docacteco`) y no se ingiere el campo `BIOGRAFIA` del censo. En las muestras de `tests/fixtures/` ese campo se sustituye por «[omitido en la muestra]».

## D-015 · Código oficial `codParlamentario` junto al nombre

**Decidida por el propietario (2026-11-23), según la recomendación del agente.** En el hito 1 se ingiere el recurso `searchDiputados` del buscador de diputados (una petición por legislatura) y la tabla `diputados` guarda el par (legislatura, `codParlamentario`) junto al nombre.

- Comprobado el 23/11/2026: 412 códigos distintos, y los 412 nombres coinciden exactamente con el censo de datos abiertos ([fuentes-adicionales.md](fuentes-adicionales.md), sección 2.3).
- Usos: enlace a la ficha oficial (D-011), comprobación independiente del cruce por nombre (el pipeline falla si un nombre del censo no tiene código o al revés) y clave para las fuentes de D-016 y D-017.
- El nombre sigue siendo la identificación visible (D-008). El código cambia entre legislaturas.
- Si el recurso deja de responder, el cruce por nombre sigue funcionando y solo se pierden el enlace y la comprobación.

## D-016 · Tercera dimensión con preguntas y solicitudes de informe

**Decidida por el propietario (2026-11-23): se añade la tercera dimensión.** La cobertura pasa del 40 % al 60 % (3 de 5 dimensiones). La forma de medirla es una propuesta del agente, que entra en la metodología con el hito 2 y sube su versión:

| Elemento         | Propuesta                                                                                                                                                                         |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dimensión        | La tercera de la especificación, renombrada «Iniciativa parlamentaria» porque deja de medir solo leyes. Peso 20, sin cambios.                                                     |
| Métricas         | Preguntas con respuesta escrita (tipo 184) y solicitudes de informe (tipo 186) por cada 100 días en activo. «Iniciativas legislativas firmadas» se mantiene como `no_disponible`. |
| Cofirmas         | Crédito fraccional: una iniciativa con n firmantes suma 1/n a cada uno. La ficha muestra también el total firmado y el número como primer firmante.                               |
| Preguntas orales | No se suman aquí: se formulan en el Pleno o en comisión y ya cuentan como intervenciones.                                                                                         |
| Estado           | `calculado`, porque el crédito fraccional es un indicador derivado.                                                                                                               |
| Fuente           | Exportación del buscador de iniciativas (firmantes por expediente), cruzada por nombre con las reglas de D-008.                                                                   |
| Comprobación     | Para cada diputado, los expedientes en los que figura deben coincidir con el total del cuadro estadístico de su ficha (`datosCuadroEstadistico`).                                 |

El adaptador entra en el hito 1, adelantando lo que la especificación dejaba para la fase 2.

## D-017 · Capturar las agendas antes de la XVI

**Decidida por el propietario (2026-11-23): se capturan.** La idea del propietario es publicar la información de los diputados actuales y, cuando empiece la XVI, seguir su trabajo en tiempo real. La agenda solo es accesible mientras el diputado está en activo: ya no responde para quienes causaron baja el 06/10/2026, y puede desaparecer para todos cuando se constituya la XVI el 23/12/2026.

- Se capturan las agendas de los 137 diputados que siguen en activo, una petición por semana y diputado, a una petición por segundo.
- **Privacidad:** el repositorio guarda, por cita, la fecha, las horas y el tipo. En las institucionales guarda además el órgano; en las personales, nunca el texto, que puede nombrar a terceros. La web publicará solo recuentos (si publica agenda personal y cuántas citas declara).
- Captura: workflow [`agendas.yml`](../.github/workflows/agendas.yml), todas las semanas desde el 17/08/2023 para los 137 diputados en activo (unas 23.600 peticiones), en tres tramos secuenciales de GitHub Actions. Cada tramo guarda su avance en `data/raw/agendas/XV/` y el siguiente continúa.
- En la XVI la agenda pasa a ser una fuente diaria del pipeline.

## D-018 · Tabla `firmantes` y crédito por iniciativa

**Tomada (hito 1).** El modelo de la especificación guarda los autores de una iniciativa como texto. Para medir la tercera dimensión (D-016) se añade la tabla `firmantes`: una fila por diputado firmante, con su posición en la autoría (`orden`) y el número total de firmantes (`n_firmantes`). Así el crédito fraccional, el primer firmante y el total firmado salen de la misma tabla. Solo se llena para preguntas escritas, solicitudes de informe y proposiciones de ley «de Diputados»; las de grupo, Gobierno, Senado o comunidades autónomas guardan el autor como texto.

## D-019 · Historial de grupo desde el voto

**Tomada (hito 1).** El censo solo guarda el último grupo de cada diputado. Cada voto trae el código de grupo vigente ese día, así que `votos.grupo_id` conserva el historial (por ejemplo, diputados que pasaron de VOX al Mixto). El percentil por grupo del hito 2 usará el grupo de cada momento, no solo el último.

## D-020 · Intervenciones que no cuentan se conservan con su motivo

**Tomada (hito 1).** La tabla `intervenciones` guarda todas las intervenciones de personas del censo, también las que no cuentan como actividad de diputado. Las columnas `cuenta` y `motivo_exclusion` (`fuera_de_mandato`, `diputacion_permanente`, `cargo_gobierno`, `cargo_externo`) aplican D-009 y D-013. El cálculo del hito 2 filtra por `cuenta`, y la exclusión queda auditable en los datos publicados.

## D-021 · Volcados diarios no versionados y ejecución `--offline`

**Tomada (hito 1).** Los volcados diarios (`data/raw/daily/`) no se versionan, como dice la especificación: el de intervenciones ocupa 57 MB y el buscador de iniciativas, unos 30 MB. Se versionan los JSON de votaciones (D-004), el manifiesto y las tablas normalizadas. `pnpm pipeline --offline` rehace la normalización desde `data/raw/` si existen los volcados del día. En un clon limpio, la reproducibilidad del cálculo (hito 2) parte de `data/normalized/`, que sí está versionado.

## D-022 · Iniciativas que el buscador oficial no puede servir

**Tomada (hito 1).** La exportación del buscador de iniciativas sirve bloques de 100, ordenados por fecha de calificación. El 23/11/2026, el bloque 154 de preguntas escritas devolvía vacío en JSON, XML y CSV. El listado paginado (25 por página) responde `{"error": "Error en la consulta"}` en cualquier página donde cae un registro concreto: una pregunta del Grupo Popular registrada el 13/10/2025, calificada el 21/10/2025 y firmada por 14 diputados.

- **Recuperación automática:** se consultan en el listado los días de calificación que cubre el bloque fallido, deducidos de sus vecinos. Si una página falla, la consulta se trocea por grupo y, si hace falta, por diputado. Así se recuperan los registros que comparten página con el roto en unas consultas pero no en otras.
- **Lo que no se puede servir** se registra en `data/raw/iniciativas-incidencias.json`: total oficial, registros obtenidos, faltantes, bloques fallidos y consultas que siguieron fallando. Ese fichero está versionado y se publicará en `/cambios`.
- **Umbral:** hasta `maxUnavailable` (50) registros por tipo, la ejecución sigue y lo deja documentado. Por encima, se detiene. Si el Congreso corrige el registro, la ejecución siguiente lo recupera sin cambios en el código.
- **Campos vacíos en el listado (23/11/2026).** El listado omite los campos vacíos que la exportación escribe como `""`. Ese día el Congreso dejó sin resultado la solicitud 187/000488, que por la mañana constaba como «Caducado», y la validación del listado detuvo la primera ejecución diaria. Ahora un campo ausente en el listado se lee como vacío, igual que en la exportación, y la iniciativa queda con `resultado` vacío: el dato oficial no existe.
- **Efecto en la métrica:** las preguntas que falten quedan fuera del crédito de sus firmantes. El hito 2 contrastará los totales por diputado con el cuadro estadístico de su ficha (D-016) y mostrará la diferencia.

## D-023 · Población de referencia en periodos cortos

**Tomada (hito 2).** La especificación exige 90 días en activo dentro del periodo para entrar en la población de referencia. Aplicado tal cual, «último mes» (30 días) y «último trimestre» (91 días) no tendrían nunca ranking. Se mantienen los 90 días para la legislatura y el último año, y en los periodos de menos de 180 días el mínimo es la mitad del periodo: 46 días en el trimestre y 15 en el mes. Los dos valores están en `config/scoring.ts` (`poblacionReferencia`).

## D-024 · Miembros del Gobierno: evaluación por etapas

**Propuesta, aplicada en el cálculo.** La especificación excluye del ranking general a los miembros del Gobierno, pero no dice qué hacer con quien lo fue solo una parte del periodo. En la XV hay casos en los dos extremos: Ione Belarra fue ministra en funciones 96 días y diputada sin cargo casi tres años; Óscar Puente fue diputado sin cargo 96 días y ministro casi tres años.

- Los días en el Gobierno no se evalúan: no cuentan como días en activo, ni cuentan las votaciones, intervenciones o iniciativas de esas fechas.
- Entra en el ranking quien reúne los días mínimos fuera del Gobierno (D-023) y no ha pasado en él más días que fuera. Se le evalúa solo por esa etapa y la ficha lo indica.
- Los demás quedan fuera del ranking general, con sus métricas brutas de todo el periodo. Para que el filtro de la web pueda incluirlos, se calcula su percentil frente a la población de referencia, sin posición.
- Resultado en la XV: 16 diputados fuera del ranking por Gobierno; Belarra y Miñones, en el ranking por su etapa posterior.
- Alternativa descartada: excluir a cualquiera que haya sido miembro del Gobierno algún día del periodo. Dejaría fuera a Belarra por tres meses en funciones.

## D-025 · Fecha de cálculo y periodos tras el cierre de la legislatura

**Tomada (hito 2), siguiendo D-005.** La fecha de cálculo es la del día de la ejecución (`pnpm pipeline --date` permite fijar otra) y es el único dato de reloj: entra como parámetro a las funciones de métricas. Cada periodo se recorta a la legislatura.

- Con la XV cerrada el 06/10/2026 y fecha de cálculo 23/11/2026: «Legislatura» abarca del 17/08/2023 al 06/10/2026; «Último año», del 24/11/2025 al 06/10/2026; «Último trimestre» y «Último mes» quedan como «no disponible», como preveía D-005.
- Consecuencia: mientras la XV sea la legislatura publicada, el «último año» se acorta un día cada día y las salidas cambian a diario aunque no haya datos nuevos.
- Alternativa, de un cambio pequeño: en una legislatura cerrada, anclar los periodos a su último día («último año de la legislatura»), lo que daría cuatro periodos estables. Queda a criterio del propietario.

## D-026 · Detalles del cálculo que la especificación no fija

**Tomada (hito 2).**

| Detalle                                                     | Regla aplicada                                                                                                                                                                   |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Días en activo                                              | Del alta a la baja, ambos incluidos, dentro del periodo                                                                                                                          |
| Denominador de votaciones                                   | Votaciones nominales en cuya lista oficial figura el diputado (D-008); no se deduce de las fechas                                                                                |
| Intervenciones en sesión conjunta de las dos Cámaras        | No cuentan ni como Pleno ni como comisión (2 en la XV)                                                                                                                           |
| Grupo del diputado en un periodo                            | El que consta en su última votación del periodo (D-019); si no votó, el del censo                                                                                                |
| Percentil de quien está fuera de la población de referencia | Misma fórmula, contra los valores de la población de referencia                                                                                                                  |
| Métrica sin oportunidad para un diputado                    | Si no figura en ninguna votación del periodo, esa métrica es «no disponible» para él y su cobertura baja                                                                         |
| Periodo sin ninguna métrica con actividad                   | El periodo entero es «no disponible»                                                                                                                                             |
| Redondeo                                                    | Índice y dimensiones, a 1 decimal; las posiciones se asignan sobre el índice redondeado                                                                                          |
| Etiquetas de rol                                            | `presidencia` y `mesa` por pertenencia a la Mesa; `portavoz` por ser portavoz titular en la Junta de Portavoces; `gobierno` según el BOE (D-007). Con fechas, dentro del periodo |

## D-027 · Correcciones de la ingesta detectadas en el contraste del hito 2

**Tomada (hito 2).** El contraste de diez fichas con la web del Congreso ([verificacion-hito-2.md](verificacion-hito-2.md)) destapó tres defectos del hito 1, corregidos en este:

- **Solicitudes de informe:** D-016 hablaba del tipo 186, pero la ficha oficial suma cuatro tipos. Se ingieren también el 187 (comunidades autónomas), el 188 (entidades locales) y el 189 (otras entidades públicas): 577 solicitudes más. La métrica los suma todos.
- **Preguntas escritas:** la ficha oficial suma con las preguntas al Gobierno (tipo 184) las dirigidas a la Corporación RTVE (tipo 179). Se ingieren también: 2.569 preguntas más. La métrica «Preguntas con respuesta escrita» suma los dos tipos.
- **Firmantes sin código de grupo:** la exportación del buscador escribe a veces un firmante sin su código, solo o pegado al nombre siguiente. Se perdían en silencio 51 firmas de 29 preguntas. El análisis de autores los reconoce ahora contra el censo, y los autores que no son diputados (senadores, grupos) se listan en el registro de la ejecución.
- Nueva opción `pnpm pipeline --reuse-daily`: reutiliza los volcados ya descargados y baja solo los que faltan, para reanudar una ejecución sin repetir las descargas.

## D-028 · Nombre y dominio del proyecto

**Decidida por el propietario (2026-11-23).** El proyecto se llama **Escrutinio Público** y su dominio es `escrutiniopublico.es`, ya registrado por el propietario. Sustituye al nombre provisional de la especificación.

- El nombre y el dominio viven en `config/site.ts`; el repositorio sigue siendo `garciaba/escrutiniopublico`.
- El `User-Agent` pasa a ser `EscrutinioPublico/<versión>`. Comprobado el 23/11/2026: el servidor del Congreso lo acepta (D-003).
- El dominio está registrado fuera de Cloudflare. Para servir la web desde Cloudflare Pages bastará con apuntar el DNS (hito 5).

## D-029 · Web: tecnología y dependencias

**Tomada (hito 3).** La web es un sitio Astro en `web/`, con salida estática, que lee `data/derived/` y `config/` al compilar. `pnpm web:build` genera 418 páginas en unos dos segundos.

| Dependencia             | Versión | Para qué                                                               |
| ----------------------- | ------- | ---------------------------------------------------------------------- |
| `astro`                 | 7.4.8   | Generador estático (previsto en la especificación)                     |
| `@astrojs/preact`       | 6.1.2   | Renderiza los componentes Preact al compilar                           |
| `preact`                | 11.2.0  | Tabla interactiva de la portada (previsto en la especificación)        |
| `axe-core` (desarrollo) | 4.14.0  | Reglas de accesibilidad de `pnpm web:check` (previsto en la sección 9) |

- **Sin más dependencias.** El `sitemap.xml` y el `robots.txt` son dos rutas propias de pocas líneas, en lugar de la integración de Astro. No se añaden `@astrojs/check` ni el plugin de Prettier para `.astro`: la lógica vive en ficheros `.ts` y `.tsx` (`web/src/lib`, `web/src/components`), que sí pasan por `tsc`, ESLint, Prettier y los tests; las páginas `.astro` solo componen.
- **Playwright no es dependencia del proyecto.** `pnpm web:check` usa el que haya en el entorno. En el hito 4 se decidirá cómo ejecutarlo en CI junto a Lighthouse CI.
- **Vista previa propia.** `pnpm web:preview` sirve `web/dist` con un servidor de 90 líneas que imita a Cloudflare Pages en lo que importa: direcciones sin extensión, `404.html` y las cabeceras de `_headers`. Así la política de seguridad se prueba antes de desplegar.
- La telemetría de Astro está desactivada en los scripts.

## D-030 · Web: diseño

**Tomada (hito 3)**, dentro de lo que fija la sección 8: tono sobrio, fondo claro, una sola tipografía del sistema y un acento que no sea el color de ningún partido.

- **Color de acento:** bronce oscuro (`#7a5a12`), con contraste 6,1:1 sobre el fondo. Las barras usan un solo tono (`#8c6a1b` sobre `#efe7d3`); no hay rojo ni verde en ninguna puntuación, tampoco en el sentido del voto, que se distingue por relleno y borde.
- **Colores de grupo:** viven en `config/parties.ts` y aparecen solo como un punto junto al nombre del grupo. Nueve tonos no se distinguen entre sí con seguridad para todas las formas de daltonismo, así que el punto nunca va solo: el nombre siempre está al lado.
- **Solo tema claro.** Un tema oscuro obligaría a revalidar contrastes y colores de grupo; queda fuera del MVP.
- **Barras y puntos en SVG.** La política de seguridad prohíbe los estilos en línea, así que las anchuras y los colores viajan como atributos SVG.
- **Gráficos de evolución:** columnas finas mensuales en SVG, con el valor de cada mes en un `<title>` y un resumen en texto para lectores de pantalla. Las fichas no llevan JavaScript, así que no hay otra capa interactiva.
- **Imagen para redes:** `web/public/og.png`, generada una vez desde `web/scripts/og.html`.

## D-031 · Web: JavaScript y política de seguridad

**Tomada (hito 3).**

- **Política de seguridad completa en `_headers`,** sin excepciones: `default-src 'none'`, y scripts, estilos e imágenes solo del propio sitio. Ninguna página tiene scripts ni estilos en línea, ni carga nada de terceros. `pnpm web:audit` lo comprueba en las 418 páginas.
- **La isla de la portada se activa a mano,** no con las directivas `client:*` de Astro, que insertan scripts en línea y serializan los datos con mucho más volumen. Los datos del ranking van en un bloque JSON de 62 kB (16 kB comprimido) y un módulo de 10,4 kB comprimidos los toma cuando el navegador está libre. El límite de la especificación es 60 kB.
- **El navegador solo toma lo que cambia.** Al cargar se activan los controles y la fila de cabecera; las 396 filas del cuerpo se quedan como llegaron hasta que el visitante busca, filtra u ordena. Resultado: 10 ms de bloqueo en un móvil simulado.
- **Defecto encontrado y corregido durante la verificación:** al filtrar por primera vez, Preact dejaba en la tabla las filas del HTML estático junto a las suyas. El recuento era correcto y la tabla no. Ahora el cuerpo se vacía antes del primer render del navegador, y `pnpm web:check` compara en cada paso las filas visibles con el recuento.
- **Aviso de datos antiguos:** lo calcula el navegador con la fecha de la última ejecución (48 horas, en `config/site.ts`), porque una página estática no sabe qué día se la visita. Solo está en la portada, la única página con JavaScript.
- **Analítica:** no hay ninguna todavía. Cuando se active Cloudflare Web Analytics (hito 5) habrá que añadir sus dos orígenes a la política y decirlo en `/acerca`.

## D-032 · Web: contenido de las páginas

**Tomada (hito 3)**, salvo lo marcado como pendiente del propietario.

- **Filas de la tabla:** los diputados del ranking y, al final y sin posición, los de «periodo insuficiente». Los miembros del Gobierno se añaden con una casilla (`?gobierno=1`), con su índice de referencia y sin posición. Los nombres van como en el censo oficial («Apellidos, Nombre»); el buscador ignora tildes y el orden de las palabras.
- **Parámetros de la URL:** `periodo`, `q`, `grupo`, `partido`, `circunscripcion`, `orden`, `dir` y `gobierno`. Los valores por defecto no se escriben, y los desconocidos se ignoran.
- **Ficha de un miembro del Gobierno:** no encabeza con la cifra del índice. Dice «Fuera del ranking general», explica por qué y da el índice como referencia en el texto. Un «9,5 de 100» en grande junto al nombre de un ministro contaría lo contrario de lo que dice la metodología.
- **Cargos:** con la denominación literal del Congreso («Vocales», «Portavoces»), sin singularizar ni adaptar el género.
- **Textos oficiales largos** (asuntos de votaciones): se recortan a 240 caracteres en una palabra completa, con enlace al original.
- **`/datos`:** `ranking.json` y `meta.json` se sirven desde el sitio. Los CSV se enlazan al repositorio, porque Cloudflare Pages no admite ficheros de más de 25 MB y dos tablas los superan (`votos.csv`, 30,9 MB; `iniciativas.csv`, 26,2 MB). Los enlaces apuntan a la rama `main`, así que funcionarán cuando se fusionen los PR.
- **Licencia:** CC BY 4.0 para lo que elabora el proyecto. La página no afirma nada sobre el uso comercial de los datos de origen, que el aviso legal del Congreso no aclara (sección 12): remite a él. **Pendiente de la revisión jurídica del propietario.**
- **`/cambios`:** se genera desde `config/scoring.ts` (versiones), `config/cambios.ts` (cambios de datos y rectificaciones, a mano), `config/overrides.ts` (correcciones manuales y miembros del Gobierno) y `meta.json` (incidencias de las fuentes). El registro automático de qué cambia cada día queda para el hito 4, con la ejecución diaria; hasta entonces la página enlaza al historial de `data/` en el repositorio.
- **`/acerca`:** titular, contacto y financiación aparecen como «pendiente de publicar» hasta que el propietario los dé (`config/site.ts`). Mientras no haya dirección de contacto, la vía de rectificación es una incidencia en el repositorio público. `pnpm web:audit --strict` falla si siguen vacíos: es el control previo al lanzamiento.

## D-033 · Metodología 1.1.0: preguntas orales, ponencias y tiempo de palabra

**Decidida por el propietario (23/11/2026)**, a partir de la revisión de fuentes: «Ponencias de leyes como métrica nueva y como primera fuente de Resultados e impacto; preguntas orales dentro de Iniciativa parlamentaria, resolviendo antes el doble recuento con las intervenciones; tiempo de palabra en la ficha, sin puntuar».

**Ponencias de leyes.** Los ficheros oficiales de proyectos y proposiciones de ley, que ya se descargaban, traen el campo `PONENTES`. Se normaliza en la tabla `ponentes` (688 filas, 218 diputados, 46 leyes; todos los nombres cruzan con el censo).

- Métrica `leyes_ponente`, en «Resultados e impacto»: leyes aprobadas en cuya ponencia figura el diputado, por cada 100 días evaluados. Estado `observado`.
- Cada ley cuenta en su **fecha de conclusión**: el primer día de la fase «Concluido» de la tramitación oficial, que es la última votación del Congreso. La fecha del campo de resultado es posterior, la del cierre del expediente. En dos leyes cae ya disuelta la Cámara: votadas el 16/09/2026 y el 01/10/2026, cerradas el 20/10/2026 y el 12/11/2026. Con esa fecha habrían quedado fuera de todo periodo. Las 34 leyes aprobadas de la XV tienen fecha de conclusión, en la columna nueva `iniciativas.fecha_conclusion`.
- Sin crédito fraccional: cada grupo designa uno o dos ponentes por ley, así que todos trabajan en el mismo texto.
- La ficha lista todas las leyes de su ponencia, aprobadas o no.
- La cobertura del índice pasa del 60 % al 80 %.

**Preguntas orales.** Se ingieren con la misma exportación del buscador que las escritas: en Pleno (180, 1.205), en comisión (181, 1.976) y a la Corporación RTVE (178, 607). Los senadores que firman preguntas a RTVE se descartan, como ya se hacía con las escritas.

- Métrica `preguntas_orales`, en «Iniciativa parlamentaria», con las mismas reglas que las escritas: cuentan las presentadas, se formulen o no, con crédito 1/n entre firmantes, en su fecha de presentación.
- **Primer doble recuento, con las preguntas escritas:** 419 preguntas orales en comisión terminaron como «Convertido», porque no se formularon a tiempo y pasaron a tramitarse como escritas. 393 reaparecen con el mismo título y autor como pregunta escrita (tipo 184). Cuentan solo como escritas.
- **Segundo doble recuento, con las intervenciones:** formular en la sesión una pregunta oral propia generaba también una intervención. Esa intervención queda marcada `pregunta_oral` y no suma en «Participación en debates»: la pregunta cuenta una sola vez, como iniciativa. Son 2.590 intervenciones. Si quien formula la pregunta no la firmó, porque sustituye a un compañero, su intervención sí cuenta como debate.
- **Contraste con el cuadro de totales de la web del Congreso.** Su cifra de «preguntas orales» coincide en los diez diputados del contraste del Hito 2 y en uno más con preguntas a RTVE. Esa cifra suma los tipos 180, 181 y 178 con todos sus resultados, convertidas incluidas. La ficha de Escrutinio Público da una cifra menor cuando hay convertidas, porque esas ya están en las escritas.

**Tiempo de palabra.** Minutos en el uso de la palabra como diputado, preguntas orales incluidas, calculados con las horas oficiales de inicio y fin de cada intervención.

- Se muestra en la ficha junto a las métricas de debate, con la etiqueta «No puntúa».
- Las horas tienen precisión de un minuto: de las 24.121 intervenciones que entran en el cálculo, 1.214 empiezan y terminan en el mismo minuto y suman cero.
- Las 183 intervenciones sin hora se cuentan aparte y se indican en la ficha.

**Efecto en el ranking de la legislatura:**

- La posición mediana se mueve 42 puestos; una de cada diez, más de 117.
- La dimensión nueva favorece a los grupos pequeños, porque cada grupo pone ponentes en cada ley y los pequeños los reparten entre menos diputados. Media de «Resultados e impacto»:

| Grupo           | Diputados en el ranking | Resultados e impacto | Índice 1.1.0 | Índice 1.0.0 |
| --------------- | ----------------------- | -------------------- | ------------ | ------------ |
| Popular         | 150                     | 42,4                 | 48,0         | 51,0         |
| Socialista      | 140                     | 44,0                 | 45,6         | 45,0         |
| VOX             | 33                      | 59,0                 | 60,0         | 60,9         |
| SUMAR           | 29                      | 62,6                 | 56,6         | 56,1         |
| Mixto           | 11                      | 74,0                 | 58,6         | 56,1         |
| Republicano     | 8                       | 80,1                 | 61,1         | 51,4         |
| Junts           | 8                       | 90,5                 | 61,3         | 49,6         |
| EH Bildu        | 7                       | 89,2                 | 60,2         | 47,2         |
| Vasco (EAJ-PNV) | 6                       | 84,8                 | 57,5         | 42,6         |

Es el mismo sesgo que ya tenían los debates, documentado en las limitaciones de `/metodologia`. Se corrige en la metodología 1.2.0 (D-034).

## D-034 · Metodología 1.2.0: las ponencias se comparan dentro del grupo

**Decidida por el propietario (23/11/2026).** Con la metodología 1.1.0, «Resultados e impacto» medía sobre todo el tamaño del grupo (D-033).

- **El motivo del sesgo.** Cada grupo tiene sitio en la ponencia de cada ley, así que los grupos pequeños reparten más ponencias entre menos diputados. Ponencias de leyes aprobadas por diputado: Popular 0,58; Socialista 0,62; VOX 1,73; SUMAR 1,93; Mixto 2,91; Republicano 3,50; Junts 3,62; EH Bildu 4,14; Vasco 4,83.
- **Opción descartada: repartir cada ponencia entre los ponentes de cada grupo.** Se propuso primero y la simulación mostró que agravaba el sesgo: Junts pasaba de 90,3 a 94,2 de media, y el Popular de 42,7 a 41,8. Los grupos grandes ponen más ponentes por ley, así que repartir dentro del grupo les resta mérito justo a ellos.
- **Regla aplicada.** La métrica `leyes_ponente` puntúa con el **percentil del diputado dentro de su grupo**: compara a cada uno con sus compañeros, que son entre quienes el grupo reparte sus puestos.
  - El percentil en toda la Cámara se sigue calculando y publicando como referencia.
  - En la configuración es `comparacion: 'grupo'`. Cada métrica de las fichas indica en el campo `comparacion` qué percentil puntúa.
  - La ficha muestra primero el percentil que puntúa, con la indicación «puntúa», y después el otro, «referencia».
- **Consecuencia.** «Resultados e impacto» no distingue entre grupos: la media de cada grupo en esa dimensión es 50. Lo que mide es quién de cada grupo ha participado en más leyes aprobadas. Está en las limitaciones de `/metodologia`.
- **Efecto en la legislatura.** Media del índice por grupo:

| Grupo           | Diputados en el ranking | 1.0.0 | 1.1.0 | 1.2.0 |
| --------------- | ----------------------- | ----- | ----- | ----- |
| Popular         | 150                     | 51,0  | 48,0  | 49,9  |
| Socialista      | 140                     | 45,0  | 45,6  | 47,1  |
| VOX             | 33                      | 60,9  | 60,0  | 57,7  |
| SUMAR           | 29                      | 56,1  | 56,6  | 53,4  |
| Mixto           | 11                      | 56,1  | 58,6  | 52,6  |
| Republicano     | 8                       | 51,4  | 61,1  | 53,6  |
| Junts           | 8                       | 49,6  | 61,3  | 51,2  |
| EH Bildu        | 7                       | 47,2  | 60,2  | 50,4  |
| Vasco (EAJ-PNV) | 6                       | 42,6  | 57,5  | 48,8  |

Frente a la metodología 1.0.0, la posición mediana se mueve 45 puestos.

## D-035 · Automatización y despliegue

**Tomada (hito 4).**

**Flujos de GitHub Actions:**

| Flujo                          | Cuándo                                                   | Qué hace                                                                                                                                                                                                                                                                   |
| ------------------------------ | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `daily.yml`                    | Cada día a las 05:40 UTC, solo en `main`; también a mano | Descarga, valida, normaliza, puntúa, pasa los controles de sanidad, hace commit de `data/`, compila y audita la web, sube el commit y despliega en producción                                                                                                              |
| `ci.yml`                       | En cada push, a cualquier rama                           | Tipos, lint, formato, tests con cobertura (reproducibilidad incluida), compilación, auditoría, comprobación en navegador y Lighthouse. En `main`, además, despliegue en producción (D-039). En ramas distintas de `main`, además, una previsualización en Cloudflare Pages |
| `discovery.yml`, `agendas.yml` | Solo a mano                                              | Herramientas de los hitos 0 y de D-017                                                                                                                                                                                                                                     |
| Dependabot                     | Mensual                                                  | Actualizaciones agrupadas de npm y de las acciones, con dos semanas de espera desde la publicación de cada versión                                                                                                                                                         |

`web.yml` desaparece: `ci.yml` lo sustituye.

**La regla central de la especificación** («o se publica un conjunto completo y validado, o se mantiene el de ayer»):

- El commit de datos se hace en local y solo se sube después de compilar y auditar la web. Si algo falla antes, no se sube nada y la web sigue con los datos de ayer.
- Ante cualquier fallo, el flujo abre la incidencia «Fallo del pipeline diario», o la comenta si ya está abierta, con el enlace a la ejecución y las últimas 80 líneas del registro.
- La siguiente ejecución correcta cierra la incidencia con un comentario.
- La ejecución manual tiene la opción `simular_fallo`: rompe el esquema de un fichero descargado para probar ese camino sin publicar nada.
- Los días sin datos nuevos, el commit solo cambia `meta.json`. Su mensaje lo dice («no changes in the official data») y mantiene activo el repositorio para que GitHub no desactive el `cron`.

**Controles de sanidad** (`pnpm sanity`; umbrales en `config/project.ts`). Comparan lo calculado hoy con lo que hay en git (`HEAD`), que es lo publicado ayer:

| Control              | Regla                                                            | Excepción                                                                                                            |
| -------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Diputados en activo  | Entre 340 y 350                                                  | No se aplica con la legislatura terminada: ahora siguen en activo los 137 de la Diputación Permanente                |
| Pérdida de filas     | Ninguna tabla pierde más del 5 %                                 | —                                                                                                                    |
| Asignación           | Hasta un 0,5 % de filas sin diputado del censo, siempre listadas | La normalización ya se detiene ante cualquier nombre sin cruzar (D-008); el control vigila que nada se rompa después |
| Saltos de puntuación | Ningún índice varía más de 15 puntos                             | No se aplica si hay votaciones o intervenciones nuevas, ni con una versión nueva de la metodología                   |

El mensaje del commit de datos lo escribe el mismo script: sesiones nuevas, filas nuevas por tabla, altas, bajas y cambios de metodología. Va en inglés, como todos los commits.

**Despliegue:**

- Lo hace Wrangler 4.158.0, que `.github/scripts/pages-deploy.sh` ejecuta con `pnpm dlx` sin añadirlo a las dependencias del proyecto.
- La primera ejecución crea el proyecto de Pages `escrutiniopublico` (en `config/site.ts`), con `main` como rama de producción.
- Producción solo se despliega desde `daily.yml`. Así la web siempre corresponde a un conjunto de datos que ha pasado los controles.
- Los secretos son los dos que fija la especificación: `CLOUDFLARE_API_TOKEN`, con el único permiso «Cloudflare Pages: Edit» sobre la cuenta, y `CLOUDFLARE_ACCOUNT_ID`.
- Los PR de Dependabot no tienen previsualización: GitHub no da los secretos del repositorio a los flujos que lanza Dependabot. El resto de la CI sí se ejecuta en ellos.

**Calidad:**

- **Cobertura.** `pnpm test:coverage` exige un 90 % de sentencias, líneas y funciones en `pipeline/metrics` y `pipeline/normalize`. Hoy hay un 96 % de sentencias y un 98,6 % de líneas.
  - Queda fuera `run-normalize.ts`, que solo conecta ficheros con funciones ya cubiertas y necesita los volcados diarios, que no se versionan.
  - `run-metrics.ts` sí entra, mediante la prueba de reproducibilidad: recalcula `data/derived` desde las tablas versionadas y lo compara byte a byte (sección 9).
- **Navegador.** `pnpm web:check` comprueba además el aviso de datos antiguos: oculto una hora después de la última ejecución y visible pasadas 49, con el reloj del navegador fijado.
- **Lighthouse CI** (`web/lighthouserc.json`): tres pasadas por página en la portada, una ficha y la metodología. Falla por debajo de 95 en rendimiento o accesibilidad.
- **Dependencias nuevas.** Solo una: `@vitest/coverage-v8` 5.1.0, de desarrollo. Playwright 1.64.1 y `@lhci/cli` 0.15.1 se instalan únicamente en CI.

**Pendiente:**

- **Activar el flujo diario.** El `cron` de GitHub solo corre en la rama por defecto, así que el flujo diario empieza cuando los PR se fusionen en `main`. Los dos criterios del hito que dependen de él se comprobarán entonces: tres ejecuciones diarias seguidas y el fallo simulado.
- **Volumen de descarga.** Cada ejecución descarga de nuevo todo el buscador de iniciativas: unas 600 peticiones, a una por segundo. Con la XV cerrada casi nada cambia. Si las primeras ejecuciones lo confirman, una mejora será refrescar a diario solo los bloques recientes y el resto una vez por semana.
- **Proteger `main`.** Si se protege la rama (sección 9), hay que permitir que GitHub Actions suba el commit diario. El auto-merge de Dependabot espera a esa protección, porque sin comprobaciones obligatorias fusionaría sin esperar a la CI (hito 5).

## D-036 · `/acerca` sin titularidad ni financiación

**Decidida por el propietario (23/11/2026):** «En acerca, quita lo de la financiación y quién está detrás, no es necesario».

- `/acerca` deja de tener las secciones «Quién está detrás» y «Financiación», que pedía la sección 8 de la especificación. Desaparecen también sus campos de `config/site.ts`.
- Se mantienen las secciones sobre qué es el proyecto, independencia, contacto y rectificaciones, privacidad y licencias.
- **Contacto.** También decidido por el propietario: las incidencias del repositorio público son la única vía de contacto y de rectificación, sin dirección de correo.
  - La página lo dice sin «pendiente» y avisa de que hace falta una cuenta de GitHub y de que las incidencias son públicas.
  - Desaparece el campo `contacto` de `config/site.ts`, y con él el control `--strict` de `pnpm web:audit`: ya no queda nada pendiente en `/acerca`.

## D-037 · Página «Grupos»: cifras por grupo parlamentario y por candidatura

**Decidida por el propietario (23/11/2026)**, que pidió una pestaña con las mismas estadísticas por partido y aprobó las cuatro recomendaciones de abajo. Es un séptimo tipo de página: la sección 8 de la especificación fijaba seis.

**1. Unidad: grupo parlamentario y, en segundo lugar, candidatura electoral.**

- Los datos oficiales no recogen el partido en el que milita cada diputado. Solo traen el grupo parlamentario y la formación electoral del censo, es decir, la lista con la que fue elegido.
- Las dos no coinciden siempre: seis diputados elegidos en la lista de SUMAR están en el Grupo Mixto.
- Una tabla de partidos reales habría que hacerla a mano y dejaría de ser dato oficial. Se descarta.

**2. Sin puntuación ni posición por grupo.**

- El índice no sirve para comparar grupos. «Resultados e impacto» vale 50 de media en todos por construcción (D-034), los debates favorecen a los grupos pequeños y las preguntas al Gobierno son sobre todo tarea de la oposición.
- La página muestra cómo se reparte el índice de los diputados de cada grupo (una raya por diputado, la mitad central y la mediana) y cada métrica sumada, con toda la Cámara como referencia.
- Los grupos van ordenados por número de diputados, como los lista el Congreso, no por ninguna cifra de actividad.

**3. «Candidatura» en lugar de «Partido».**

- El filtro del ranking y las fichas llamaban «Partido» a ese dato. Pasan a decir «Candidatura».
- El parámetro de la URL es `candidatura`; el anterior, `partido`, se sigue leyendo.
- Los ficheros de datos conservan el nombre de campo `partido`, para no romper a quien ya los use. El diccionario de datos explica qué contiene.

**4. Nombre:** «Grupos», en `/grupos`.

**Cómo se calcula** (`pipeline/metrics/grupos.ts`, función pura; reglas publicadas en `/metodologia#agregados` desde `config/scoring.ts`):

- Cuentan los diputados con posición en el ranking del periodo, cada uno en el grupo que tenía al final. Los miembros del Gobierno y los de «periodo insuficiente» quedan fuera, como en el ranking, y la página dice cuántos son.
- Cada cifra es la suma de los numeradores de sus diputados entre la suma de sus denominadores: votos emitidos entre votaciones en cuya lista figuran, o actividad por cada 100 días en activo. No es la media de las tasas individuales, que daría el mismo peso a quien estuvo un mes que a quien estuvo tres años.
- En preguntas y solicitudes se suma el crédito fraccional, así que una pregunta firmada solo por diputados del mismo grupo cuenta una vez.
- Las ponencias se dan por diputado, sin percentil.
- La banda de la mitad central solo se dibuja con cinco diputados o más (`agregados.minimoDistribucion`).
- No cambia ninguna puntuación: la metodología sigue en la versión 1.2.0.

**Qué se publica:**

- `data/derived/grupos.json`, también descargable en `/datos`. Entra en la prueba de reproducibilidad.
- La página no lleva JavaScript. El cambio de periodo funciona con CSS (`:has()`); en un navegador que no lo admita se ve solo la legislatura.

**Riesgo asumido:** es la página políticamente más delicada del sitio. Por eso abre con el aviso «Cómo leer esta página», no ordena por actividad y no da una nota por grupo.

## D-038 · Interfaz: el dato primero, la explicación a un toque

**Decidida por el propietario (24/11/2026)**, que pidió una web «mucho menos verbosa» y más interactiva, y aprobó la lista de mejoras propuesta. Se entrega en tres partes: portada y ranking, ficha, y grupos con el resto de páginas.

**Punto de partida, medido en un móvil de 390 px:**

| Página      | Alto antes | Antes del primer dato                 |
| ----------- | ---------- | ------------------------------------- |
| Portada     | 79.000 px  | 2.470 px de texto y filtros           |
| Ficha       | 15.600 px  | 700 palabras repartidas por la página |
| Grupos      | 11.200 px  | 1.440 px de «cómo leer esta página»   |
| Metodología | 11.200 px  | 2.000 palabras, nada plegable         |

**Reglas que valen para las tres entregas:**

- **Ningún texto legal ni metodológico desaparece: se pliega.** Lo plegado usa `<details>`, que se abre sin JavaScript.
- **«No disponible» sigue sin contar como cero y sigue a un toque.**
- **Sin cookies, sin almacenamiento y sin terceros.** El estado de cada vista viaja en la URL.
- **Una frase por bloque, como mucho.** Lo que necesite más va plegado o a `/metodologia`.

**Primera entrega: portada y ranking.**

- **Portada.** Un titular, una línea y el ranking. El bloque «Qué mide el índice» queda plegado y las cuatro cifras de cabecera desaparecen. El primer diputado pasa de 2.470 px a unos 600 px.
- **De diez en diez** (`POR_PAGINA` en `web/src/lib/ranking.ts`), con paginador y la página en la URL (`pagina`). Cualquier cambio de búsqueda, filtro u orden vuelve a la primera. Una página que no existe se convierte en la última.
- **Siempre a la vista:** el buscador y «Tu provincia», que es el filtro de circunscripción convertido en la entrada «¿quién me representa?».
- **Tras el botón «Filtros»:** periodo, grupo, candidatura, orden y miembros del Gobierno. Lo que esté activo se ve como etiquetas que se quitan con un toque.
- **Fila desplegable en el móvil.** Cada diputado ocupa una línea (posición, nombre, grupo, provincia e índice); un toque abre sus dimensiones. En pantallas anchas las dimensiones siguen siendo columnas ordenables.
- **Comparar.** Se eligen hasta tres diputados (`MAX_COMPARAR`) y `/comparar?d=a,b,c` los pone lado a lado: índice, posición y dimensiones, por periodo. La selección viaja en la URL, así que una comparación se puede compartir.
- **Lista completa en `/diputados`.** Página sin JavaScript con todos los diputados por posición, incluidos los miembros del Gobierno. Es lo que ve quien no tiene JavaScript o quiere buscar con el navegador, ahora que la portada solo enseña diez.

**Qué cambia en las comprobaciones:**

- `pnpm web:audit` exige diez filas en la portada, todas en `/diputados`, y solo permite JavaScript en la portada y en `/comparar`, con el mismo presupuesto.
- `pnpm web:check` recorre el paginador, las etiquetas, la provincia, la comparación y la fila desplegable en el móvil.
- La portada pesa 99 kB de HTML en lugar de 576 kB.

**Riesgo asumido:** con diez por página, la búsqueda del navegador ya no encuentra a todos en la portada. Lo cubren el buscador propio y `/diputados`.

**Segunda entrega: ficha del diputado.** En un móvil pasa de 15.600 px a 1.500 px.

- **Arriba, solo el resumen:** el índice, la posición y las dimensiones, cada una en una línea. Las notas (cobertura, etapa en el Gobierno, periodo insuficiente) quedan plegadas en «Cómo leer este índice». Quien está fuera del ranking lo ve en una frase.
- **Pestañas:** Resumen, Actividad, Votaciones, Intervenciones y Cargos. La pestaña viaja en la URL (`#actividad`) y se maneja con las flechas del teclado.
- **Una línea por métrica**, agrupadas por dimensión: nombre, dato oficial y el percentil que puntúa. Un toque abre los dos percentiles, la gráfica mensual y la fuente.
- **Gráficas que responden.** Al pasar el puntero o tocar, la gráfica dice el mes y su valor; en reposo dice el máximo. En un periodo que no sea la legislatura solo muestra sus meses.
- **Cambio de periodo sin recargar**, con el mismo mecanismo de CSS que la página de grupos. Solo se ofrecen los periodos con datos; la tabla «Por periodo» desaparece.
- **Listas de cinco en cinco:** votaciones, intervenciones, cargos y ponencias enseñan cinco filas y pliegan el resto.
- **Las métricas sin dato ocupan una línea** al final, con los motivos plegados y el recordatorio de que no cuentan como cero.

**Las fichas llevan ahora un script, y siguen completas sin él.** La especificación pedía fichas sin JavaScript y el hito 3 lo cumplía. Las pestañas y la lectura de las gráficas lo necesitan, así que se cambia la regla por otra que protege lo mismo:

- El HTML contiene todas las secciones y ninguna nace oculta: sin JavaScript, la ficha es la misma página con una sección tras otra y los enlaces de las pestañas saltan a cada una.
- El script (`web/src/components/ficha-client.ts`) no usa ninguna librería y pesa 1,3 kB comprimido. `pnpm web:audit` le pone un tope de 4 kB y comprueba las dos condiciones anteriores en las 412 fichas.
- `pnpm web:check` recorre una ficha (pestañas, teclado, periodo, métrica, gráfica, «ver más»), la abre sin JavaScript y pasa axe con todas las secciones desplegadas.

**Tercera entrega: grupos y el resto de la web.**

- **Grupos** pasa de 11.200 px a 3.100 px en un móvil. La guía «Cómo leer esta página» queda plegada, las métricas se ven de una en una con un selector y la tabla por candidatura se despliega al pedirla. Al pasar el puntero o tocar una franja, la página dice qué diputado es la raya más cercana y enlaza a su ficha.
- **Metodología, Datos, Cambios y Acerca** pliegan sus secciones. Metodología pasa de 11.200 px a 1.700 px. Cada sección conserva su ancla, así que los enlaces antiguos (`/metodologia#agregados`) siguen llevando a su sitio y abren la sección.
- **Buscador de diputados en la cabecera** de todas las páginas menos la portada, que ya es un buscador. Descarga su índice (`/buscador.json`, 10 kB comprimido) la primera vez que se usa. Sin JavaScript, en su lugar hay un enlace a la lista completa.
- **Tema oscuro**, según el ajuste del sistema. No hay interruptor en la página porque habría que recordar la elección, y la web no guarda nada en el navegador.
- **Glosario emergente** para «percentil» y «cobertura» (`config/glosario.ts`): un toque sobre la palabra abre una frase que la explica. Usa el atributo `popover` de HTML, sin JavaScript; un navegador que no lo admita muestra las definiciones al final de la página.

**Dos mecanismos sin JavaScript, uno con él:**

- El selector de métrica de Grupos usa el mismo CSS por posición que el de periodo (`:has()`). Un navegador que no lo admita enseña todas las tarjetas.
- Todas las páginas cargan un script común de 1,2 kB (`sitio-client.ts`): el buscador y abrir la sección plegada a la que apunta un enlace. Grupos añade otro de 0,6 kB para las franjas. `pnpm web:audit` pone un tope a cada tipo de página: 2,5 kB a las de texto y 5 kB a las fichas y a Grupos.

**Lección de las dos primeras entregas: las pruebas no miran el aspecto.** Tres nombres de clase nuevos coincidían con otros que ya usaban Grupos y las fichas, y deformaban esas páginas sin que fallara ninguna comprobación. Se detectó revisando capturas y se corrigió en cada rama. Desde entonces:

- `pnpm web:compare <dist A> <dist B>` compara capturas de dos compilaciones, en móvil y en escritorio, y lista las páginas que cambian. Antes de dar por buena cada entrega, las páginas que no debía tocar son idénticas píxel a píxel a las de la rama anterior.
- `pnpm web:check` mide en un móvil las listas plegadas de una ficha y pasa axe con todas las secciones abiertas, también en tema oscuro.

## D-039 · Los cambios de la web se publican al fusionarse en `main`

**Tomada (24/11/2026), pendiente de que el propietario fusione el PR que la aplica.** Modifica D-035, donde solo la ejecución diaria desplegaba producción.

**Qué pasó.** El 24/11 se fusionó la nueva interfaz (D-038) y se lanzó la ejecución diaria para publicarla. Falló, y no por la web:

- El fichero oficial `IntervencionesCronologicamente` del Congreso de ese día traía 2.300 intervenciones en lugar de las 43.042 de la víspera: 3,3 MB frente a 56,8 MB. Casi la mitad eran de una sola comisión, la Mixta para las Relaciones con el Tribunal de Cuentas, que conservaba casi todas las suyas (1.120 de 1.153).
- Los controles de sanidad lo pararon: las intervenciones caían de 26.524 filas a 981 (−96 %) y, por ese hueco, dos índices del último año saltaban más de 15 puntos.
- No se publicó nada y se abrió la incidencia #18, como establece D-035.
- Reproducido en local: con el fichero de ese día fallan los dos controles; con el del día anterior pasan todos.

**El problema de fondo.** Como la web solo se desplegaba desde la ejecución diaria, una incidencia en una fuente oficial bloqueaba también la publicación de cambios de la web, que no tienen nada que ver con ella.

**Decisión.** `ci.yml` despliega producción en cada push a `main`, después de pasar todas sus comprobaciones: tipos, tests, reproducibilidad, auditoría, navegador y Lighthouse.

- Publica la web con los datos que ya están en el repositorio, que son los últimos que pasaron los controles. No descarga nada.
- La ejecución diaria sigue siendo la única que cambia los datos. Su commit no vuelve a lanzar la CI, porque GitHub no dispara flujos desde los pushes hechos con el token de Actions.
- Las fusiones seguidas cancelan la CI anterior, así que se despliega la última.
- El aviso de datos antiguos funciona igual: depende de la fecha de la última ejecución diaria correcta, no de la del despliegue.

## D-040 · Posicionamiento: primeras mejoras (días 1-30 del plan SEO)

**Pedida por el propietario (24/11/2026)** tras una auditoría de posicionamiento de la web publicada. Es la parte técnica de los primeros 30 días del plan; las páginas por provincia, por grupo y por votación quedan para después.

**Duplicados y rastreo:**

- `escrutiniopublico.pages.dev` y cada previsualización servían la web entera. Ya los marcaba la URL canónica; ahora además responden con `X-Robots-Tag: noindex`, desde `web/public/_headers`, como recomienda Cloudflare. El dominio propio no cambia.
- `/comparar` pasa a `noindex` y sale del `sitemap`: sin JavaScript es una página casi vacía y su contenido depende de la consulta. En el hito anterior se había dejado indexable para sacar 100 en el apartado SEO de Lighthouse; para posicionar era peor. Lighthouse ya no exige esa nota en esa página.
- **El `sitemap` deja de decir que todo cambió hoy.** Cada URL lleva la fecha de su último cambio real (`web/src/lib/sitemap.ts`): en una ficha, la última votación o intervención del diputado, una nueva versión de la metodología o un cambio publicado en `/cambios`. `/acerca`, sin fecha conocida, va sin ella. Antes las 420 URLs decían «modificada hoy» cada día y los buscadores acaban ignorando ese dato.

**Textos que leen los buscadores:**

- **Títulos con la búsqueda delante.** La portada pasa a «Ranking de actividad de los diputados del Congreso». Las fichas pasan a «Nombre (candidatura): actividad en el Congreso 2023-2026» y prescinden del nombre del sitio, que los buscadores muestran aparte; los años desaparecen si el título pasa de 65 caracteres.
- **Descripciones con las cifras,** no con una descripción de las cifras: «Ada Santana Aguilera (PSOE, Las Palmas) votó en 2.151 de 2.173 votaciones del Pleno e intervino 45 veces en 2023-2026. Índice: 32,4/100.» Nunca dicen «0 veces», y las del Gobierno dicen por qué no hay índice.
- **Una frase de resumen al principio de cada ficha,** la que citan los buscadores y los asistentes. No dice «diputado» ni «diputada»: el censo no recoge el género y no se deduce del nombre.
- **Encabezados con nombre:** H1 de la portada «Ranking de actividad de los diputados»; en las fichas, «Actividad de…», «Últimas votaciones de…». Los bloques de cada periodo pasan a H3 para que los H2 no se repitan.
- **Circunscripciones como se escriben:** «Las Palmas», «A Coruña», «Illes Balears», «La Rioja» en lugar de la forma invertida del censo. Es solo presentación: los ficheros de datos conservan el nombre oficial, y los enlaces antiguos con `?circunscripcion=Palmas (Las)` siguen funcionando.

**Datos estructurados (JSON-LD):**

- Portada: `WebSite` y `Organization`, que dan a los buscadores el nombre del sitio.
- Fichas: `BreadcrumbList` y una `Person` con la frase de resumen y su paso por el Congreso como `Role` con fechas.
- `/datos`: `Dataset` con licencia, cobertura temporal y los 13 ficheros descargables, para Google Dataset Search.
- No se añade marcado de preguntas frecuentes: Google ya no muestra ese resultado enriquecido.

`pnpm web:audit` comprueba todo lo anterior en cada compilación: el marcado de las tres páginas, la frase de resumen y las migas en las 412 fichas, que ninguna circunscripción salga invertida, que `/comparar` sea `noindex` y que ninguna fecha del `sitemap` sea posterior al último cálculo.

**Queda del lado del propietario:** dar de alta la web en Google Search Console y en Bing Webmaster Tools (verificación por DNS en Cloudflare), enviar el `sitemap`, activar Crawler Hints y revisar que el control de rastreadores de IA de Cloudflare no bloquee a los buscadores con IA.

## D-041 · La XV queda cerrada hasta que empiece la XVI

**Decidida por el propietario (03/12/2026).** Las elecciones fueron el 29 de noviembre y la XVI Legislatura se constituye el 23 de diciembre de 2026 (RD 806/2026). Hasta entonces la web deja de actualizarse día a día y muestra el balance final de la XV (D-005).

**Por qué no se publican ya los nuevos diputados:**

- Hasta la sesión constitutiva son diputados electos. El Congreso no publica su lista en los datos abiertos, que son la única fuente de la web: el 3 de diciembre siguen sirviendo los 412 diputados de la XV.
- No hay grupos parlamentarios, que se forman después de la constitución, ni actividad que medir.
- El índice exige 90 días en activo para entrar en los percentiles: el primer ranking de la XVI no saldrá antes de finales de marzo de 2027.

**Por qué se cierra la XV en lugar de seguir descargándola:**

- Ya casi no cambia. Desde el 27 de noviembre las ejecuciones diarias solo han traído revisiones de registros que ya existían (intervenciones y, un día, iniciativas), sin filas nuevas.
- Los ficheros de diputados e intervenciones se leen de las páginas de datos abiertos, cuya dirección no lleva el número de legislatura; el resto de las descargas se piden indicando «XV». Cuando el Congreso pase esas páginas a la XVI, la ejecución diaria de la XV fallaría cada día en los controles de sanidad. No se ha observado todavía cómo hace el Congreso ese cambio: es lo que se deduce del código.
- Con la ejecución parada, el aviso de «datos sin actualizar» saltaría a las 48 horas sin que hubiera nada que actualizar.

**Qué cambia:**

- `config/project.ts` gana `actualizacion` (`'diaria'` o `'cerrada'`) y `siguienteLegislatura` (número y fecha de la sesión constitutiva). Hoy: `'cerrada'` y la XVI, el 23 de diciembre de 2026.
- `daily.yml` pierde la programación y conserva el lanzamiento manual, por si el Congreso corrige un dato de la XV. El `schedule` queda comentado en el propio fichero.
- La portada sustituye el aviso de datos antiguos por una nota fija: «Legislatura finalizada. Datos cerrados el… La XVI empieza el 23 de diciembre de 2026 y se seguirá aquí cuando haya actividad que medir.» La frase vale antes y después de esa fecha, porque la web no se vuelve a compilar cada día.
- El pie de todas las páginas añade «(datos cerrados)» a la fecha de la última actualización y `/datos` lo explica en «Fecha de los datos».
- `tests/actualizacion.test.ts` falla si `daily.yml` tiene programación con los datos cerrados, o no la tiene con descarga diaria. `pnpm web:check` comprueba que con los datos cerrados no aparece el aviso de datos antiguos ni a los 90 días, y que la nota de cierre sí.

**Queda pendiente, en este orden:**

1. Direcciones propias para la XV antes de publicar nada de la XVI. Muchos diputados repiten y su ficha tendría la misma dirección en las dos legislaturas; los buscadores ya están indexando las de la XV.
2. El cambio del pipeline a la XVI: legislatura, grupos nuevos, lista de miembros del Gobierno y vuelta a `actualizacion: 'diaria'`.
3. Mientras la XVI no llegue a los 90 días, publicar la lista de diputados con sus cifras en bruto y sin índice.

## D-042 · Precarga de enlaces, más estado en la dirección y teclado

**Pedida por el propietario (06/12/2026)** tras repasar una lista de patrones de interfaz. De doce, tres mejoraban algo; el resto ya estaba hecho o no aplica a una web estática, sin servidor al que escribir ni peticiones en vuelo.

- **Precarga.** La página de un enlace interno se pide por adelantado cuando el puntero se detiene 80 ms sobre él, cuando un dedo lo toca o cuando el teclado llega a él (`sitio-client.ts`). Es un `<link rel="prefetch">`, que la política de seguridad permite. Cada página se pide una vez, nunca los ficheros de datos y nunca con el ahorro de datos activado. Vale también para los enlaces que el ranking dibuja después de cargar.
- **Estado en la dirección.** El periodo de una ficha (`?periodo=12m`) y el periodo y la métrica de `/grupos` (`?periodo=12m&metrica=3`) se pueden enlazar y sobreviven a recargar. La vista por defecto no añade nada a la dirección y la URL canónica no cambia. Los selectores siguen funcionando solo con CSS; el script (`radios-url.ts`) únicamente los anota y los restaura.
- **Teclado.** Escape pliega el panel de filtros y devuelve el foco a su botón. Salir del buscador de la cabecera con el tabulador cierra las sugerencias, que antes se quedaban abiertas.

Ya estaban: el estado derivado del ranking, la URL del ranking, del comparador y de las pestañas, el JavaScript repartido y cargado en reposo, la petición única del índice del buscador y el control del desplazamiento de la maquetación en Lighthouse. `pnpm web:check` comprueba lo nuevo en el navegador.
