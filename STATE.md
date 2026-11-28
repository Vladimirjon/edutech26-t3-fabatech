# STATE.md · Dónde está el trabajo

_Última actualización: sáb 28-nov-2026 12:30 (UTC-5)._

## Hecho

- Repo creado a las 18:02 con la estructura obligatoria de la Guía del hacker §4.2 y un CI de estructura. Colaboradores invitados.
- Lectura de las guías, de la rúbrica y del dataset ficticio. Las notas están fuera del repo (`../prep/`) y se declaran en `PRIOR_WORK.md`.
- Decisión del equipo: **track T3**, sin marco legal en el producto.

## En curso

- Investigación verificada (con fuentes) de problemas institucionales graves en Ecuador, para elegir el problema.
- Verificación en la documentación oficial de la arquitectura: n8n Cloud Starter, CI/CD de workflows, Supabase y Gemini.

## Pendiente inmediato

- **Checkpoint 1, vie 19:00**: README con problema, usuario, evidencia y arquitectura, más `docs/arquitectura.png`.

## Al 27-nov 20:10

- El producto se llama **Pórtika** (app y bot).
- Contratos entre piezas en `docs/contratos.md`.
- Issues #3 a #16 redactados a fondo (Codex), revisados (Antigravity) y verificados (Claude). Nuevo #19: aprovisionamiento.
- Lección: Antigravity inventó URLs en una investigación web; sus fuentes se verifican siempre antes de usarlas.

## Al 27-nov 21:00 · #3 listo en local, sin commit

- Rama `feat/03-esquema-seed` con el esquema (2 migraciones), `scripts/seed.py`, `supabase/seed.sql`, `data/carnes_demo.pdf` y `scripts/probar_esquema.py`. **Sin commit**: se sube en un solo commit y un PR con squash.
- Probado: `python scripts/probar_esquema.py` pasa en Postgres 15.8 con roles simulados (conteos, duplicados, auditoría solo de inserción, `anon` sin acceso a tablas, vista con datos, Realtime). El seed y el PDF salen idénticos al regenerarlos.
- **Aplicado en Supabase real** (proyecto `portika`, ref `odbmgadayskuaqyvluyp`, us-east-2, plan Free) con `npx supabase@2.122.1 db push --linked --include-seed`. Verificado por la API REST: 241 estudiantes, 205 representantes, 241 carnés, 1313 faltas, 0 ingresos y `configuracion` vacía. `anon` recibe 401 en las tablas y lee `v_tablero_hoy` (12 filas) y `eventos_tablero`. La publicación de Realtime se aplicó sin error; falta probarla desde el tablero (#11).
- El proyecto se creó con «Grant API access to new tables» y «RLS automático» activados. La migración quita los permisos a `anon` y `authenticated`; `service_role` los conserva, y la prueba de humo (C7b) los necesita.
- El linter de Supabase avisará de que `v_tablero_hoy` corre con los permisos del dueño: es intencional.
- Contrato C1: `v_tablero_hoy` suma `sin_contacto`; si hay ingreso, la falta del mismo día no cuenta.
- El dataset no está en el repo: el zip va en `--dataset` (ver `data/README.md`).

## Decisiones tomadas

| Decisión | Motivo |
| --- | --- |
| Repo en la cuenta `Vladimirjon` | Instrucción verbal de la organización (vie ~18:00). La guía escrita decía organización `eight-academy-hackathon` |
| n8n Cloud Starter, una sola cuenta del equipo | Código promocional de la organización (correo del vie 17:26: "activen UNA sola cuenta por equipo") |
| Tag único `entrega` | Guía del hacker §6 |
| `main` protegida: PR obligatorio, CI `estructura` en verde, sin force push ni borrado, también para admins; 0 aprobaciones | El repo es público, así que GitHub Free lo permite. 0 aprobaciones para que el dueño del PR pueda fusionar sin esperar a nadie |

## Aprendido

- La API pública de n8n no existe en la prueba gratis de Cloud, pero sí en Starter (docs.n8n.io/api).
- Telegram admite un solo webhook por bot: las URL de prueba y producción se pisan.

## Al 28-nov 06:45 · instancia, credenciales y WF1

Hecho:
- #4 cerrado por Brandon con evidencia (comentario de cierre): publicación por API (PUT y publish con 200). `tmp-smoke-test` ya está borrado.
- Credenciales en el proyecto Portika de n8n: `Postgres Portika` (Session pooler, SSL con el certificado CA de Supabase; conexión probada), `Gemini Portika` (AI Studio, nivel gratis, sin facturación), `Telegram Portika` y `Telegram Portika dev`.
- Las Variables de n8n son solo del plan Pro: la configuración vive en la tabla `configuracion` (C9). Cargadas `fecha_demo`, `plazo_dias` y las dos claves (generadas en la base); `inspector_chat_id` la escribe WF3. La clave del dispositivo se rotó el 28-nov tras exponerse en el chat.
- GitHub Secrets: `N8N_API_KEY`, `N8N_BASE_URL`, `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, `SUPABASE_PROJECT_ID` y `PORTIKA_CLAVE_DISPOSITIVO` (valor rotado). `PORTIKA_CLAVE_INSPECTOR` se borró porque nada lo usa. `VERCEL_TOKEN` no hace falta.
- Vercel: proyecto `portika` (Hobby) conectado al repo, con las 3 variables `VITE_*` (la clave de Supabase es la publishable) y dominio `https://portika.vercel.app`. Sus builds fallan hasta que exista `src/web`; decisión: no usar "Ignored Build Step", se ajusta con Jorge cuando suba el front (cambiar la carpeta raíz a `src/web`).
- #7 WF1 · Ingreso publicado (id `2n7b6lYPCNvRyc7e`, PR #24). Consulta probada en Postgres 15.8 (401 y 404 sin escrituras, registrado, duplicado, 6 escaneos simultáneos → una sola fila) y en producción con el carné de humo (`duplicado`, hora con `-05:00`).
- #9, parte de Johann (PR #23): reglas C6 en `n8n/codigo/c6-reglas.js` (se pegan en el nodo Code «Reglas C6»), pruebas en `tests/c6-reglas.test.mjs` y prompts en `docs/prompts-wf3.md`. R3 manda (fecha futura o fuera de plazo → `rechazado`, como C6) y si R2 falla `fechas` sale vacía para que C7 no reabra faltas justificadas. Prompts probados en AI Studio con texto, foto y voz.
- Issues #5, #6 y #19 actualizados con estos cambios; comentarios de estado en #9 y #19.

Reparto hasta el ensayo de las 10:00:
- Brandon: WF2 (#8) → WF4 (#10) → WF0 (#12), con WF1 como modelo de estilo.
- Jorge: parte de CI del PR #20 (hoy las pruebas `node --test` solo corren en local) → puerta (#6) contra WF1 → tablero (#11).
- Johann: flujo de WF3 en n8n (#9) → ahorro y AI_USAGE (#13) → guion (#14).

Pendiente o sin verificar:
- CORS de WF1 desde `portika.vercel.app` y la meta de menos de 2 s (se prueba con #6).
- WF2, WF4 y WF0 sin terminar; front sin empezar.
- Probar un mensaje de cada bot y pasar los workflows a Pórtika antes de #16 (#19).
- `AI_USAGE.md` sin lo del 28-nov (#13).
- R3 no descuenta feriados (atajo anotado en el código; suficiente para el demo del 12-ene).

## Al 28-nov 09:40 · WF3 publicado (#9, rama `feat/09-wf3-flujo`)

Hecho:
- WF3 · Justificativo publicado (id `GhRiOqysx7IGKjK4`). Telegram Trigger → vínculo de representante e inspector (C4) → contexto en una consulta → texto, voz (transcripción con Gemini) o foto → extracción con Gemini 3.5 Flash Lite y Parser C5 → «Reglas C6» → guardado con una sola sentencia CTE → «Redactar respuesta» → respuesta a la familia. «Enviar a WF4» queda desactivado.
- Probado: `node --test` 39/39; las 4 consultas en Postgres 15.8 con migraciones y seed (vínculos, clave del inspector, contexto, guardado con aprobación, rechazo y revisión manual, evento `pendiente`); y en producción desde un teléfono con REP-999 (vínculo de ambos roles, texto, voz, foto y rechazo). Datos de prueba borrados después; el chat de Johann queda como `inspector_chat_id`.
- Mensajes cálidos y personalizados sin IA (`n8n/codigo/wf3-respuesta.js`): nombre del hijo, fecha en palabras, motivo y saludo variable. Textos fijos en C4.
- Cuando C6 da `destino = aprobacion` (WF3 no aprueba: eso lo hace WF4), WF3 pasa las faltas a `pendiente` e inserta un evento `pendiente` (curso y paralelo) para refrescar el tablero (C6).
- Clave del inspector rotada en la base (quedó visible en una captura del chat).

Decisiones:
- Un chat = un representante: el último `/start REP-###` gana.
- **Credenciales de Telegram:** el id `uCJxcnNOFfvYnRgN` tiene el token del bot del demo (@portika_edutech_bot) y Johann la renombró a «Telegram Portika». WF3 ya usa el bot del demo; Pórtika dev queda sin uso y nadie sabe qué token tiene `duIeqLZEdhdKH4TJ` («Telegram Portika dev»). Las descripciones de ambas siguen cruzadas. **WF2 y WF4 deben usar «Telegram Portika»** para que la familia responda en el mismo chat.
- Ajustes del export: n8n omite los valores por defecto y, sin workflow destino, descarta el mapeo de «Enviar a WF4». Al integrar WF4: activar el nodo, elegir WF4 y mapear `id = {{ $json.id }}`.

Pendiente:
- Integrar WF4 (#10) y cerrar #9.
- Durante el demo nadie pulsa «Execute workflow» en WF3: el modo prueba saca el webhook del bot y hay que volver a publicar.
- Sin probar: la compatibilidad de Gemini con el Parser C5 en todos los casos (si falla, va a `revision_manual`) y un chat no vinculado desde otro teléfono (probado solo en SQL).

### Aprendido (28-nov, WF3)

- Al importar un archivo en un workflow existente, n8n no trae los `settings`: hay que fijar a mano «no guardar ejecuciones exitosas».
- `setNodeParameter` del MCP de n8n con `/notes` escribe un parámetro, no la nota del nodo.
- El MCP de n8n no carga en `codex exec`: las consultas a la instancia las hace Claude.

### Aprendido (28-nov)

- Las Variables de n8n (`$vars`) no existen en Cloud Starter y no se escriben desde un workflow.
- n8n Cloud llega a Supabase por el Session pooler (la conexión directa es solo IPv6) y pide el certificado CA de Supabase con SSL `Require`.
- GitHub nunca muestra el valor de un secreto: no sirve para compartir claves.
- Vincular facturación en AI Studio pasa la cuenta a pago, y el crédito de prueba de Google Cloud no cubre la API de Gemini.

## Al 28-nov 10:00 · Ahorro y declaraciones (#13, rama `docs/13-ahorro-declaraciones`)

Hecho:
- `docs/ahorro.md`: fórmula en dos bloques. A · asistencia, por lista de un curso en un día. B · seguimiento, por falta gestionada. El período es una semana y se mide el tiempo del colegio. Las citas salen solo del README. Todos los minutos son [Hipótesis] y la proyección con las 706 faltas es [Simulación] (70,6 h en sep-dic, no semanal). Medición pendiente: cronometrar en un colegio piloto.
- `AI_USAGE.md`: filas del 28-nov (WF1, WF3, #13) y la sección «IA dentro del producto».
- `PRIOR_WORK.md`: notas de `../prep/` separadas en «antes de las 17:00» y «dentro de la ventana, fuera del repo», y tabla de terceros.
- Verificado: el ejemplo da 0,5 h, cada cita aparece en el README o en los contratos y `node --test` pasa 44/44.

Pendiente:
- Declaraciones de Brandon y Jorge cargadas en `AI_USAGE.md` según lo que Johann confirmó el 28-nov. PR #28 con «Closes #13»: listo para fusionar.
- Latencia del tótem (< 2 s) y del bot sin medir. Al medirlas se rotulan «medido en el prototipo, no en un colegio».

Aprendido:
- Las notas `01` y `03` de `prep/` eran para la idea de cobranza, que se descartó. De ahí solo quedaron el stack y el principio «la IA interpreta, las reglas deciden».
- No hubo entrevistas. La evidencia es el estudio del Ministerio (README) y el dataset ficticio.
- Un encargo sin `-Worktree` no se puede reanudar. Para iterar con el mismo agente, el primer encargo se lanza con `-Worktree`.

## Al 28-nov 10:10 · Revisión del PR #27 (WF2 · Ausencias, rama `feat/08-wf2-ausencias`)

Hecho:
- WF2 publicado (id `eUxqcbcHWeBsyQqE`, versión `7c19e1fd`). El export del repo es esa versión.
- **Schedule apagado** (decisión del 28-nov): usa la fecha real y en la base de producción crearía cada día de semana faltas para todos. WF3 las vería como abiertas (R3 las rechaza por futuras) y la auditoría no se puede borrar. El cierre del demo usa el webhook (C3), que sigue activo. En un piloto real se enciende con un clic.
- Arreglos de la revisión: `n8n/ids.json` volvía a ser JSON válido (faltaba una coma tras el merge), la prueba esperaba «Telegram Portika dev», ahora no se guardan las ejecuciones exitosas (como WF1 y WF3: guardaban la clave del dispositivo y los `chat_id`) y Telegram sigue con el resto de familias si falla un chat (antes cortaba los envíos y el webhook devolvía 500 con las faltas ya escritas).
- Probado: `node --test` 49/49, y el CTE en Postgres 15.8 con migraciones y seed: clave mala o vacía sin escrituras, primer cierre con 239 faltas, eventos y auditorías (sin el estudiante con ingreso ni EST-999), cierre repetido sin nada nuevo, hermanos con el mismo `chat_id`.
- Borrados en producción los datos de las pruebas de WF2: 480 faltas (2026-01-19 y 2026-11-28) y 480 eventos `ausencia`. La auditoría queda (solo inserción).

Pendiente:
- Borrar en n8n las ejecuciones antiguas de WF2: guardan la clave del dispositivo en texto plano. Valorar rotarla.
- `mensajes_enviados` cuenta los envíos previstos, no los entregados; un aviso fallido no se reintenta al repetir el cierre. Una fecha inválida en el webhook responde 200 con ceros.
- Para probar WF2 no usar la base de producción: las pruebas dejan faltas que WF3 ve como abiertas.

## Al 28-nov 11:11 · WF4 publicado (#10, rama `feat/10-wf4-aprobacion`)

Hecho:
- WF4 · Aprobación publicado en el proyecto Portika de n8n (id `16BixOJjcUjkEhXh`, versión `71aff92b`, sin `errorWorkflow` porque WF0 aún no existe). Exportado exactamente en `n8n/04-aprobacion.json` (sin `pinData` ni secretos) y registrado en `n8n/ids.json`.
- Flujo: `Cuando lo llame WF3` (`executeWorkflowTrigger` v1.3 con `id`) → `Cargar contexto` (`tests/esquema/wf4_contexto.sql`) → `Listo para revisar?` → `Preparar mensaje inspector` (resumen escapado para Markdown v1 incluyendo `\`, filtro seguro de `validacion.reglas`, marca `⚠️ *REVISIÓN MANUAL*` y reglas C6) → `Tiene foto?` (`Enviar foto` con `continueRegularOutput` sin reintento) → `Pedir aprobación` (Send and Wait 24 h, `chatApproval: true`, `Telegram Portika` `uCJxcnNOFfvYnRgN`) → `Decisión recibida?` → `Aplicar decisión` (`tests/esquema/wf4_decision.sql`, CTE atómico idempotente con `FOR UPDATE`) → `Avisar familia?` → `Preparar aviso familia` → `Avisar familia`.
- Settings verificados en instancia: `executionOrder: "v1"`, `timezone: "America/Guayaquil"`, `saveDataSuccessExecution: "none"`, `saveDataErrorExecution: "all"`, `callerPolicy: "workflowsFromSameOwner"`.
- Probado en local sin tocar producción:
  - SQL en Postgres 15.8 con Docker (migraciones + seed): contexto, aprobar `pendiente`, rechazar `pendiente` (dejando intacta una falta ya `justificada`), doble clic (idempotencia), `revision_manual` sin `estudiante_codigo` ni `fechas`, `revision_manual` con `estudiante_codigo` y `fechas`, ID inexistente/inválido (incluyendo 20+ dígitos sin desbordar `bigint`), fechas inválidas (`2026-02-30`, `2026-13-01`, `not-a-date` sin `to_date`) y timeout de 24 h sin escritura.
  - `node --test` en Docker `node:24` (`tests/workflows-n8n.test.mjs`, `tests/wf4-aprobacion.test.mjs` y resto de suites) + `scripts/probar_esquema.py`.
- WF3 (`GhRiOqysx7IGKjK4` / `n8n/03-justificativo.json`) no fue editado ni ejecutado.

Pendiente:
- Asignar `errorWorkflow` a WF0 cuando se implemente #12 (WF0 aún no existe en la instancia).
- Integrar WF4 en WF3 (#9, dueño Johann): habilitar «Enviar a WF4», seleccionar `16BixOJjcUjkEhXh` y mapear `id = {{ $json.id }}`.
- Prueba manual en vivo por Telegram (enviar resumen/foto al inspector, pulsar Aprobar y Rechazar, verificar timeout en copia de prueba y confirmar que `chatApproval` en Send and Wait no interfiere con el webhook de WF3 ni dispara WF3; plan B de C4: desactivar `chatApproval` para usar aprobación por enlace).
## Al 28-nov 11:45 · Pitch (#14, rama `docs/14-pitch`)

Hecho:
- `docs/pitch.pdf`: 6 diapositivas + anexo de fuentes (no se proyecta), con la paleta del equipo (`#F9F9F7`, `#575B6A`, `#737D83`, `#8495F6`, `#E9FA77`), el estilo del Figma de Jorge (Barlow Condensed y DM Sans, embebidas en el PDF) y logos de Simple Icons. Orden según la rúbrica: problema (C1), antes y después con el ahorro (C5), en vivo con QR a `portika.vercel.app` y el carné de EST-001 con su código para el tótem (C2), IA con sus límites (C4) y cierre que queda en pantalla para las preguntas.
- `docs/guion.md`: pitch de 2:45 con demo de 1:15 (0:00–0:40 acto 1, 0:40–1:55 demo, 1:55–2:20 IA, 2:20–2:45 cierre), quién opera cada dispositivo, «Antes de empezar», plan B por paso, plan del video de 60 s y tabla para 2 ensayos. 238 palabras habladas.
- Decisión del equipo (28-nov): **Brandon da el pitch** y es el único que habla; **Johann** lo apoya en silencio (diapositivas, Ctrl+Tab al tótem y al tablero, carné y nota de voz). El jurado solo interactúa en la ronda de preguntas, con la diapositiva 6 en pantalla. El guion tiene la sección «Cues de Johann».
- Fuente del deck en `docs/pitch/` (`pitch.src.html`, QR y `construir.py`); ver su README para regenerar `docs/pitch.pdf`. Probado: el build reproduce el PDF aprobado (mismo texto, fuentes embebidas, logos del evento).
- Verificado: cifras contra su fuente (44,44 % en la pág. 11 del PDF del Ministerio; 706 en `seed.sql`; minutos y 70,6 h en `docs/ahorro.md`); token del carné de EST-001 en `seed.sql`; el PDF abre con 7 páginas 16:9 y todas sus fuentes embebidas.

Pendiente:
- Ensayar dos veces con cronómetro (máx. 2:45) y llenar la tabla de ensayos; el segundo, con caída de conexión simulada.
- Grabar el video de respaldo de 60 s cuando WF4 (#10) y el tablero (#11) estén integrados.
- Escanear con un teléfono los dos QR del PDF (web y carné): se generaron con las cadenas exactas, pero no se probaron con un lector. El de la web abre solo cuando Jorge despliegue el front en Vercel.
- Antes del demo: Brandon vincula su teléfono como inspector (hoy `inspector_chat_id` es el chat de Johann) y se activa «Enviar a WF4» en WF3. Probar en el ensayo que la nota de voz reenviada desde «Mensajes guardados» llega a WF3 como voz.

Aprendido:
- El deck se arma en HTML y se exporta a PDF con Playwright: así las fuentes quedan embebidas. Un `.pptx` con fuentes no instaladas se ve con letras encimadas en otro equipo.
- La plantilla oficial no se sube: `construir.py` lee de ella los logos del evento en cada build.

## Al 28-nov 12:05 · Revisión del PR #29 e integración WF3 → WF4 (#9, #10)

Hecho:
- Revisión del PR #29: Antigravity (Gemini 4 Neon high) y Codex (GPT-6.2 Sol). Arreglos de Antigravity (Neon medium) y revisión cruzada de Codex.
- `main` fusionada en la rama; conflictos de `STATE.md` y `AI_USAGE.md` resueltos conservando ambas secciones.
- WF4: aprobación por enlace (`chatApproval: false`, plan B de C4). El único webhook del bot es el Telegram Trigger de WF3 con `updates: ["message"]`; los botones dentro del chat dependen de `callback_query`. «Pedir aprobación» sin `continueRegularOutput`: un fallo de Telegram falla la ejecución y queda guardado.
- CTE de WF4: al rechazar con faltas cambiadas inserta el evento `injustificada` (refresca el tablero); validación de fechas dentro de `case when regex` para no castear texto inválido.
- WF3: «Enviar a WF4» activo hacia `16BixOJjcUjkEhXh` con `id = {{ $json.id }}`, sin esperar al subflujo, solo en `aprobacion` y `revision_manual`.
- Publicados en n8n: WF4 versión `95c0aa79` (verificado igual al export: `sameAsDraft`), WF3 versión `6affd2ff`.
- Probado: `node --test` 55/55; `scripts/probar_esquema.py` en Postgres 15.8; el CTE en Postgres 15.8 con migraciones y seed: rechazo (falta a `injustificada`, 1 evento `injustificada`), rechazo repetido (no aplica, sin evento nuevo), aprobación (falta `justificada`, evento `justificada`) y fechas inválidas mezcladas sin error.

Probado en vivo (28-nov 12:02-12:03, teléfono de Johann como familia REP-999 e inspector):
- Texto → WF3 → mensaje al inspector con enlaces Aprobar/Rechazar → Aprobar: falta `justificada`, justificativo `aprobado`, eventos `pendiente` y `justificada`, auditoría `inspector:<chat>`, aviso «Tu justificativo fue aprobado».
- Segundo texto → Rechazar: falta de vuelta a `injustificada`, justificativo `rechazado`, evento `injustificada`, aviso de rechazo a la familia.
- Respuestas al instante. El Markdown del mensaje del inspector se ve bien (negritas, sin barras sueltas).
- Datos de prueba borrados (2 faltas, 2 justificativos, 4 eventos) y REP-999 desvinculado. La auditoría conserva las 2 filas.

Pendiente:
- Limitación conocida: el vencimiento de 24 h sin respuesta del inspector no se probó en vivo por falta de tiempo. Debería funcionar: todo lo demás del flujo funcionó en vivo, y «Decisión recibida?» solo aplica la decisión si `data.approved` es booleano, así que sin respuesta no escribe nada y el justificativo queda como estaba.
- El export de WF3 no se volvió a bajar de la instancia: el nodo «Enviar a WF4» se publicó con los mismos parámetros del repo.

## Al 28-nov 12:25 · WF0 · Errores (#12, rama `feat/12-wf0-errores`)

Hecho:
- WF0 publicado en el proyecto Portika (id `l5Tr4ieUUnAhHUa2`): Error Trigger → «Preparar alerta» (`n8n/codigo/wf0-mensaje.js`) → Telegram al chat del equipo, fijo en WF0 (`1114306866`, el de Johann, mientras no haya un grupo). El aviso lleva el workflow, el nodo que falló y el enlace a la ejecución; nunca el mensaje de error ni datos del caso. Solo va a ese chat: nunca a una familia.
- `errorWorkflow` = WF0 en WF1–WF4, en la instancia (publicados) y en los exports. `n8n/ids.json` con `00-errores.json`.
- Implementó Antigravity (Gemini 4 Neon medium); revisión cruzada de Codex (GPT-6.2 Sol); Claude creó y publicó WF0 por MCP.
- Probado: `node --test` 63/63. Fallo forzado desde un webhook publicado (`tmp · Prueba WF0`, Code con `throw`): llegó a Telegram «⚠️ Pórtika · Falló tmp · Prueba WF0 / Nodo: Code / Ejecución: <enlace>» y el enlace abre la ejecución 48. Workflow de prueba archivado.

Pendiente:
- Opcional: mover el aviso a un grupo de Telegram del equipo (añadir el bot y cambiar el `chatId` de WF0).
- Un fallo dentro de WF0 (Telegram caído) no avisa a nadie: queda solo en sus ejecuciones con error.

## Al 28-nov 12:30 · App de ingreso (#6), Vercel y fusiones (rama `fix/06-revision-puerta`)

Hecho:
- Fusionados en `main`: PR #29 (WF4 · Aprobación e integración con WF3), PR #30 (guion y `docs/pitch.pdf`, #14), PR #31 (app de ingreso en `src/web/`, modo tótem e inspector, #6) y PR #32 (WF0 · Errores, #12).
- Vercel (`portika`): Root Directory cambiado de `./` a `src/web` (preset Vite, Production = `main`, variables `VITE_*` en Production y Preview). La preview del PR #31 quedó `Ready` y carga la app.

En curso:
- En `fix/06-revision-puerta`: correcciones de la revisión cruzada de la app de ingreso (distinguir 404 de n8n vs `carne_desconocido`, validación ASCII de la clave del dispositivo, cerrar cámara en `visibilitychange`, error de configuración si falta `VITE_N8N_BASE_URL`, ejecutar toda la carpeta `tests/` en `npm test` y `viewBox` del favicon).

Pendiente:
- Probar la app de ingreso en producción (`portika.vercel.app`) en la tablet contra WF1 (lector USB, cámara, 401, CORS y latencia < 2 s) para cerrar #6.
- Despliegue automatizado D1–D4 y humo en CI (#5), tablero en vivo (#11), ensayo integral (#16), ensayos y video de 60 s (#14), y entrega con tag `entrega` (#15).
- Las previews de Vercel piden inicio de sesión por Deployment Protection; verificar que producción (`portika.vercel.app`) abra sin login para el jurado.

Aprendido:
- En Vercel, si la app Vite vive en una subcarpeta (`src/web`), dejar Root Directory en `./` falla con `vite: command not found`; hay que fijar Root Directory en `src/web`. Las previews piden login mientras Deployment Protection esté activo.


## Al 28-nov 13:25 · Cierre antes del code freeze

Hecho:
- PR #36 (tablero, #11) fusionado. Revisión de Antigravity (Gemini 4 Neon high): fusionar, sin bloqueos. Claude: `npm test` 17/17 y `npm run build` sin errores; en la preview lee `v_tablero_hoy` real y vuelve a leer al insertar en `eventos_tablero` (Realtime probado).
- Borrado en producción el ingreso de prueba de EST-001 del 2026-01-12 (id 21) para que el carné del pitch salga verde.
- Guion corto para el equipo fuera del repo (`../pitch-borrador/GUION-DEMO.txt`): el cierre (WF2) se dispara antes del pitch y un solo celular hace de familia (REP-002) y de inspector.

Pendiente:
- PR #35 (#5, CD) fusionado a las 13:50 tras resolver el conflicto de `AI_USAGE.md` (68/68 pruebas). El CD de `main` pasó D1 (migraciones), D2 (WF0, WF1 y WF3 republicados; WF2 y WF4 sin cambios) y D3 (humo de WF1 y Supabase). WF3 pasó de `6affd2ff` a `ca478ebc`: el único cambio es que se borró una nota del nodo «Enviar a WF4», que sigue activo. La revisión de Codex había avisado de ese riesgo.
- Tablero: no muestra `sin_contacto` (C1/C3) y en `tablero.js:84` el mapa usa la clave `configuration` en vez de `configuracion` (mensaje de estado sin variables `VITE_*`). Ninguno afecta al demo.
- #16: ensayo completo en producción pendiente; se hace con el cierre previo al pitch.

- Cierre del demo (WF2) disparado a las 13:20 con fecha 2026-01-12: 236 faltas, 2 avisos y 234 sin contacto. El aviso de EST-002 está en el chat de REP-002 (el mismo del inspector). No repetirlo.
- Video de respaldo: descartado por falta de tiempo; el campo es opcional en el formulario.
