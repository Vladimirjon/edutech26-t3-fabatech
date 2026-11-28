# Pórtika · Guion del pitch

**FABATECH · Hackathon EduTech, track T3 · Pitch de 2:45, demo en vivo de 1:15 · Fecha del demo: lunes 12 de enero de 2026 (C0)**

| Dispositivo | Quién lo opera |
| --- | --- |
| Teléfono para abrir la web | Jorge escanea el QR de la diapositiva 4 y muestra que se abre `portika.vercel.app`. |
| Tótem | Jorge registra el carné ficticio de Diego Guerrero Delgado (EST-001, 8vo EGB A). |
| Teléfono de la familia | Johann actúa como REP-002, representante ficticio de Diego Torres Torres (EST-002, 8vo EGB A). |
| Teléfono del inspector | Brandon dispara el cierre del ingreso y aprueba el justificativo. |
| Equipo de proyección | Jorge controla las diapositivas, el tótem y el tablero. |

Los dos estudiantes son distintos y los datos son sintéticos ([seed del demo](../data/README.md)). El deck tiene seis diapositivas. El anexo de fuentes queda fuera de la proyección. El pitch termina a las **2:45**, con **15 s de margen** sobre el límite de 3:00.

## 0:00–0:40 · Acto 1 · Johann

**Diapositiva 1** · «Somos Pórtika. Cada falta en un colegio abre un trabajo que no termina al pasar lista.»

**Diapositiva 2** · «El Ministerio sitúa el registro de asistencia entre las tareas que más tiempo demandan fuera de clase. En nuestro colegio de prueba quedaron 706 faltas sin justificar en un trimestre.»[^evidencia]

**Diapositiva 3** · «El carné registra la entrada. Si el estudiante falta, su familia recibe el aviso por Telegram. Según nuestra estimación, el seguimiento de esas faltas ahorraría 70,6 horas en un trimestre.»

Para el equipo: los minutos de las barras son hipótesis. Las 70,6 h simuladas salen de aplicar 6 minutos de ahorro por caso a las 706 faltas. El cálculo suma el aviso y el justificativo (10 → 4 min). Pasar lista se muestra aparte.

[^evidencia]: Ministerio de Educación, [estrategia «Tiempo para Ser Docente» (2025)](https://educacion.gob.ec/wp-content/uploads/downloads/2025/08/estrategia-tiempo-para-ser-docente.pdf). El PDF cita una «encuesta a 9.957 docentes» (pág. 8). Entre las tareas fuera de clase dentro del plantel, el registro de asistencia es una de las dos que más tiempo demandan, «con el 44,44% cada una» (pág. 11). Las 706 faltas injustificadas corresponden al trimestre de septiembre a diciembre de 2025 del **dataset ficticio de la mesa técnica**, documentado en [Evidencia del README](../README.md#evidencia).

## 0:40–1:55 · Demo en vivo · 1:15

| Tiempo | Duración | Pantalla | Quién | Parlamento | Acción y resultado esperado |
| --- | ---: | --- | --- | --- | --- |
| 0:40–0:48 | 8 s | Diapositiva 4 | Jorge | «Escaneo este QR con mi celular para abrir la aplicación.» | **a.** Señala el QR de la web, lo escanea con su celular y muestra que se abre `portika.vercel.app`. |
| 0:48–1:00 | 12 s | Tótem | Jorge | «Este carné registra la entrada de Diego.» | **b.** Pulsa **Ctrl+Tab** para abrir el tótem. Escanea el QR del carné de EST-001 con la cámara preparada o escribe `dNnnWw4nJeiK7nJQ` y pulsa Enter. Muestra la confirmación verde. |
| 1:00–1:10 | 10 s | Tablero | Brandon | «Cierro el ingreso. La familia recibe el aviso en Telegram.» | **c.** Jorge abre el tablero. Brandon dispara WF2 con la fecha del demo. Se crea la falta `injustificada` de EST-002 y llega el aviso al chat de REP-002. |
| 1:10–1:20 | 10 s | Tablero | Johann | «Hola, Diego Torres Torres faltó hoy, 12 de enero, porque se dañó el bus escolar.» | **d.** Graba y envía el parlamento como nota de voz en el mismo chat. |
| 1:20–1:37 | 17 s | Tablero | Jorge | «La falta queda pendiente mientras el inspector revisa el motivo.» | **e.** Espera el contador antes de decir la frase. Con las reglas superadas, la falta pasa a `pendiente`. Señala el aumento de pendientes en 8vo EGB A. Si el caso sigue en espera a 1:37, usa el respaldo. |
| 1:37–1:47 | 10 s | Tablero | Brandon | «Reviso el caso y apruebo el justificativo.» | **f.** Abre el resumen en el chat del inspector y pulsa **Aprobar**. La falta pasa a `justificada`. |
| 1:47–1:55 | 8 s | Tablero | Jorge | «En 8vo EGB A baja el contador de pendientes y sube el de justificadas.» | **g.** Señala los contadores por curso y paralelo de 8vo EGB A. Se espera pendientes −1 y justificadas +1. A 1:55 pasa a la diapositiva 5. |

### Antes de empezar

- Brandon vincula su teléfono como inspector con `/start INSPECTOR-<clave>` y comprueba que recibe el caso. Johann vincula el suyo con `/start REP-002`.
- Confirmar la integración de WF2 (#8), WF4 (#10) y el tablero (#11). Confirmar que el nodo «Enviar a WF4» esté activo y mapeado según [STATE.md](../STATE.md).
- Abrir la diapositiva 4 y el tótem (#6) en pestañas contiguas. Probar **Ctrl+Tab**, abrir el tablero y dejar listo el video local en sus marcas. Probar el QR de la web desde el celular. Elegir cámara si ya funciona en ese equipo o dejar el campo listo para escribir el código.
- Confirmar que EST-001 y EST-002 están sin ingreso ni falta en la fecha del demo. Durante el pitch, evitar «Execute workflow» en WF3 (C4).
- Ocultar perfiles y notificaciones en los teléfonos. Tener a mano el carné sintético de [`data/carnes_demo.pdf`](../data/carnes_demo.pdf).

## 1:55–2:20 · IA · Johann

**Diapositiva 5** · «Gemini transcribe la nota de voz y extrae estudiante, fecha y motivo. Las reglas R1 a R4 comprueban el vínculo familiar, la falta, el plazo y la confianza de la extracción. Si Gemini falla o la confianza es baja, el caso pasa a revisión manual.»

## 2:20–2:45 · Cierre · Jorge

**Diapositiva 6** · «El inspector usa Pórtika y conserva la decisión. La familia puede responder desde Telegram. El siguiente paso es un piloto en un colegio para medir los tiempos reales. Pórtika: la asistencia se registra en la puerta y la familia responde en el mismo chat.»

La diapositiva 6 queda en pantalla para las preguntas, con el QR y el código del carné visibles.

## Plan B por paso

Tomar el respaldo al detectar el fallo o al alcanzar el fin de su fila. Si un fallo bloquea el resto del flujo, pasar al tramo correspondiente del video. Si falta la grabación, mostrar el resultado previsto en el recorrido anotado con el rótulo **Simulación**. A las **1:55**, cortar cualquier respaldo y pasar a la diapositiva 5.

| Paso | Qué falla | Qué se hace |
| --- | --- | --- |
| a · QR de la web | El celular no abre la página a tiempo. | Pasar al tótem a las 0:48. La apertura desde el celular queda en la toma a. |
| b · Carné | La cámara falla o el tótem ya muestra un ingreso previo. | Escribir el código si aún cabe en la fila. Si falta la confirmación verde, mostrar la toma b. Seguir con WF2 solo si el ingreso de EST-001 quedó registrado. El escaneo duplicado queda para las preguntas. |
| c · Cierre y aviso | WF2 falla o el aviso no llega antes de 1:10. | Mostrar la toma c. Continuar en vivo si EST-002 ya tiene la falta y se puede enviar la voz desde el chat de REP-002. |
| d · Nota de voz | Telegram no envía el audio. | Mostrar la toma d. La respuesta por texto queda como respaldo para las preguntas. |
| e · Extracción | La falta sigue sin pasar a `pendiente` a las 1:37 o el justificativo queda en `revision_manual`. | Mostrar el estado real y saltar al antes y después de los contadores en la toma g (0:52 del video). |
| f · Aprobación | El botón falla o se agota el tramo. | Si queda tiempo en la fila, mostrar el toque en **Aprobar** de la toma f. A 1:47, saltar a la toma g. Tener preparado el enlace de aprobación de C4 para las preguntas. |
| g · Tablero | El contador sigue igual a las 1:51. | Mostrar el fotograma final de la toma g hasta las 1:55. |
| Cualquier paso | Se cae la conexión. | Si el video puede empezar a más tardar a las 0:55, reproducir los 60 s completos. Después de esa marca, saltar a la toma del paso afectado y cortar a las 1:55. |

## Video de respaldo de 60 s

Grabar cuando WF2, WF4 y el tablero estén integrados y el recorrido completo funcione. Usar solo el seed. Encuadrar los chats sin exponer perfiles, notificaciones, números ni identificadores de Telegram. Guardar el video localmente y dejarlo abierto. Las marcas son del montaje.

1. **0:00–0:06 · Toma a.** Escanear el QR de la diapositiva 4 y mostrar la web abierta en el celular.
2. **0:06–0:14 · Toma b.** Registrar el carné de EST-001 en el tótem y mostrar la confirmación verde.
3. **0:14–0:23 · Toma c.** Mostrar el cierre del ingreso y el aviso de Telegram a REP-002 por la falta `injustificada`.
4. **0:23–0:32 · Toma d.** Mostrar el envío de la nota de voz en el chat de REP-002.
5. **0:32–0:42 · Toma e.** Mostrar el resultado de las reglas y el contador de pendientes de 8vo EGB A cuando la falta pasa a `pendiente`.
6. **0:42–0:52 · Toma f.** Mostrar el toque de Brandon en **Aprobar** y la confirmación en el chat de la familia.
7. **0:52–1:00 · Toma g.** Mostrar 8vo EGB A antes y después del cambio a `justificada`. Pendientes −1 y justificadas +1.

## Registro de ensayos

Empezar con la fecha del demo limpia para los dos estudiantes. El ensayo 1 recorre el flujo en vivo. En el ensayo 2, simular una caída de conexión durante la demo, pasar al video local y retomar el pitch a las 1:55. Anotar los tiempos reales y el primer fallo.

| Ensayo | Fecha | Fin del acto 1 (0:40) | Fin de demo (1:55) | Fin de IA (2:20) | Fin del pitch (2:45) | QR abrió la web | Primer fallo y cambio aplicado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | | | | | | | |
| 2 | | | | | | | |

## Conteo

Se cuentan solo los parlamentos entre comillas de los cuatro bloques, incluida la nota de voz. Cada cifra escrita cuenta como una palabra. La duración de voz se estima a 140 palabras por minuto. Los tiempos de escena también incluyen las acciones.

| Bloque | Palabras habladas | Duración estimada de voz |
| --- | ---: | ---: |
| Acto 1 | 76 | 0:33 |
| Demo en vivo | 73 | 0:31 |
| IA | 45 | 0:19 |
| Cierre | 44 | 0:19 |
| **Total** | **238** | **1:42** |
