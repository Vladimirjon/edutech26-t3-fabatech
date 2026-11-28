# Pórtika · Guion del pitch

**FABATECH · Hackathon EduTech, track T3 · Pitch de 2:45, demo en vivo de 1:15 · Fecha del demo: lunes 12 de enero de 2026 (C0)**

| Función o dispositivo | Responsable |
| --- | --- |
| Habla | Brandon durante todo el pitch. |
| Teléfono para abrir la web | Johann usa el teléfono de la familia para escanear el QR de la diapositiva 4 y mostrar que se abre `portika.vercel.app`. |
| Tótem | Johann registra el carné ficticio de Diego Guerrero Delgado (EST-001, 8vo EGB A). |
| Teléfono de la familia | Johann opera el chat de REP-002, representante ficticio de Diego Torres Torres (EST-002, 8vo EGB A). |
| Teléfono del inspector | Brandon dispara el cierre del ingreso con un toque preparado y pulsa **Aprobar**. |
| Equipo de proyección | Johann controla las diapositivas, el tótem y el tablero. |

Brandon graba la nota de voz antes del pitch y Johann la envía con el teléfono silenciado para que el audio no se superponga al parlamento.

Johann es el único apoyo de Brandon y opera en silencio. Durante el pitch, Johann hace todos los escaneos y el jurado observa. Los dos estudiantes son distintos y los datos son sintéticos ([seed del demo](../data/README.md)). El deck tiene seis diapositivas. El anexo de fuentes queda fuera de la proyección. El pitch termina a las **2:45**, con **15 s de margen** sobre el límite de 3:00.

## 0:00–0:40 · Acto 1 · Brandon

**Diapositiva 1** · «Somos Pórtika. Cada falta en un colegio abre un trabajo que no termina al pasar lista.»

**Diapositiva 2** · «El Ministerio sitúa el registro de asistencia entre las tareas que más tiempo demandan fuera de clase. En nuestro colegio de prueba quedaron 706 faltas sin justificar en un trimestre.»[^evidencia]

**Diapositiva 3** · «El carné registra la entrada. Si el estudiante falta, su familia recibe el aviso por Telegram. Según nuestra estimación, el seguimiento de esas faltas ahorraría 70,6 horas en un trimestre.»

Para el equipo: los minutos de las barras son hipótesis. Las 70,6 h simuladas salen de aplicar 6 minutos de ahorro por caso a las 706 faltas. El cálculo suma el aviso y el justificativo (10 → 4 min). Pasar lista se muestra aparte.

[^evidencia]: Ministerio de Educación, [estrategia «Tiempo para Ser Docente» (2025)](https://educacion.gob.ec/wp-content/uploads/downloads/2025/08/estrategia-tiempo-para-ser-docente.pdf). El PDF cita una «encuesta a 9.957 docentes» (pág. 8). Entre las tareas fuera de clase dentro del plantel, el registro de asistencia es una de las dos que más tiempo demandan, «con el 44,44% cada una» (pág. 11). Las 706 faltas injustificadas corresponden al trimestre de septiembre a diciembre de 2025 del **dataset ficticio de la mesa técnica**, documentado en [Evidencia del README](../README.md#evidencia).

## 0:40–1:55 · Demo en vivo · 1:15

| Tiempo | Duración | Pantalla | Habla | Opera | Parlamento | Acción y resultado esperado |
| --- | ---: | --- | --- | --- | --- | --- |
| 0:40-0:48 | 8 s | Diapositiva 4 | Brandon | Johann · proyección y teléfono de la familia | «En vivo, este QR abre Pórtika.» | **a.** Johann proyecta la diapositiva 4, escanea el QR de la web y muestra que se abre `portika.vercel.app`. |
| 0:48-1:00 | 12 s | Tótem | Brandon | Johann · proyección y tótem | «En el tótem, el carné de Diego registra su entrada.» | **b.** Johann pulsa **Ctrl+Tab** para abrir el tótem. Escanea el QR del carné de EST-001 con la cámara preparada o escribe `dNnnWw4nJeiK7nJQ` y pulsa Enter. Muestra la confirmación verde. |
| 1:00-1:10 | 10 s | Tablero | Brandon | Johann · proyección y teléfono de la familia. Brandon · teléfono del inspector | «En el tablero seguimos la falta. Cierro el ingreso y la familia recibe un aviso.» | **c.** Johann abre el tablero y cambia el teléfono de la familia al chat de REP-002. Al decir «Cierro», Brandon dispara WF2 con el toque preparado. Se crea la falta `injustificada` de EST-002 y llega el aviso al chat. |
| 1:10-1:20 | 10 s | Tablero | Brandon | Johann · teléfono de la familia | «La familia responde con una nota de voz sobre el bus escolar.» | **d.** Johann envía la nota de voz pregrabada al bot desde REP-002 cuando el aviso esté visible. |
| 1:20-1:37 | 17 s | Tablero | Brandon | Johann · proyección | «El tablero muestra el caso. La falta queda pendiente mientras el inspector revisa el motivo.» | **e.** Con las reglas superadas, la falta pasa a `pendiente`. Johann señala el aumento de pendientes en 8vo EGB A. Brandon dice la segunda frase cuando sube el contador. Si el caso sigue en espera a 1:37, Johann usa el respaldo. |
| 1:37-1:47 | 10 s | Tablero | Brandon | Brandon · teléfono del inspector | «Reviso el resumen y apruebo el justificativo.» | **f.** Brandon tiene a la vista el resumen en el chat del inspector y pulsa **Aprobar** al decir «apruebo». La falta pasa a `justificada`. |
| 1:47-1:55 | 8 s | Tablero | Brandon | Johann · proyección | «En 8vo EGB A baja el contador de pendientes y sube el de justificadas.» | **g.** Johann señala los contadores por curso y paralelo de 8vo EGB A. Se espera pendientes -1 y justificadas +1. A 1:55 pasa a la diapositiva 5. |

### Antes de empezar

- Brandon vincula su teléfono como inspector con `/start INSPECTOR-<clave>`, comprueba que recibe el caso y deja WF2 listo para dispararlo con un toque. Tras el cierre, deja a la vista el chat del inspector para pulsar **Aprobar** cuando llegue el caso.
- Johann vincula el teléfono de la familia con `/start REP-002`. Antes del pitch, Brandon graba en **Mensajes guardados**: *Hola, Diego Torres Torres faltó hoy, 12 de enero, porque se dañó el bus escolar.* En el ensayo, Johann comprueba que al reenviarla al bot desde REP-002, WF3 la procesa como nota de voz. Durante el pitch, silencia el teléfono y deja el reenvío listo para el paso d.
- Confirmar la integración de WF2 (#8), WF4 (#10) y el tablero (#11). Confirmar que el nodo «Enviar a WF4» esté activo y mapeado según [STATE.md](../STATE.md).
- Johann prepara las diapositivas, el tótem (#6) y el tablero en ese orden de pestañas, prueba **Ctrl+Tab** y deja listo el video local en sus marcas. Prueba el QR de la web con el teléfono de la familia y el cambio al chat de REP-002. Prepara la cámara del tótem o deja el campo listo para escribir el código.
- Confirmar que EST-001 y EST-002 están sin ingreso ni falta en la fecha del demo. Durante el pitch, evitar «Execute workflow» en WF3 (C4).
- Ocultar perfiles y notificaciones en los teléfonos. Tener a mano el carné sintético de [`data/carnes_demo.pdf`](../data/carnes_demo.pdf).

## 1:55–2:20 · IA · Brandon

**Diapositiva 5** · «Gemini transcribe la nota de voz y extrae estudiante, fecha y motivo. Las reglas R1 a R4 comprueban el vínculo familiar, la falta, el plazo y la confianza de la extracción. Si Gemini falla o la confianza es baja, el caso pasa a revisión manual.»

## 2:20–2:45 · Cierre · Brandon

**Diapositiva 6** · «El inspector usa Pórtika y conserva la decisión. La familia puede responder desde Telegram. El siguiente paso es un piloto en un colegio para medir los tiempos reales. Pórtika: la asistencia se registra en la puerta y la familia responde en el mismo chat.»

## Ronda de preguntas

- Johann deja la diapositiva 6 en pantalla con el QR a `portika.vercel.app` y el código del carné. El jurado puede escanear el QR con su celular.
- Johann puede hacer **Ctrl+Tab** al tótem para que el jurado registre el carné con la cámara o escribiendo `dNnnWw4nJeiK7nJQ` y pulsando Enter. Si el carné ya se registró, repetir el escaneo muestra la respuesta de duplicado en ámbar.

## Cues de Johann

Los tiempos se marcan desde el inicio. Johann actúa al oír la señal de Brandon. Cuando una acción depende del sistema, se aplica el Plan B si vence su tramo.

1. **0:00 · «Somos Pórtika»** → La diapositiva 1 ya debe estar proyectada al arrancar.
2. **0:09 · «El Ministerio»** → Diapositiva 2.
3. **0:24 · «El carné»** → Diapositiva 3.
4. **0:40 · «En vivo»** → Diapositiva 4. A **0:41**, al oír «QR», escanea el de la web con el teléfono de la familia.
5. **0:48 · «En el tótem»** → **Ctrl+Tab** al tótem. A **0:49**, al oír «carné», escanea el carné de EST-001.
6. **1:00 · «En el tablero»** → **Ctrl+Tab** al tablero. Cambia el teléfono de la familia al chat de REP-002 y verifica el aviso.
7. **1:10 · «La familia responde»** → Envía la nota de voz pregrabada si el aviso está visible.
8. **1:20 · «El tablero»** → Mantén el tablero proyectado y señala el contador cuando suba. Brandon retoma con «La falta queda pendiente» cuando vea el cambio.
9. **1:37 · «Reviso el resumen»** → Mantén el tablero mientras Brandon aprueba. Si el caso sigue en espera, pasa a la toma g y Brandon narra el respaldo.
10. **1:47 · «En 8vo EGB A»** → Señala los contadores de pendientes y justificadas.
11. **1:55 · «Gemini transcribe»** → Diapositiva 5 y corte del respaldo si estaba activo.
12. **2:20 · «El inspector usa Pórtika»** → Diapositiva 6.
13. **2:45 · «mismo chat»** → Deja la diapositiva 6 en pantalla al terminar el cierre.
14. **Preguntas, desde 2:45 · «QR de la web»** → Mantén visible la diapositiva 6 mientras el jurado escanea con su celular. Cuando Brandon diga «probemos el carné», haz **Ctrl+Tab** al tótem. Si Brandon propone «repetir el escaneo», deja el tótem abierto para mostrar el duplicado en ámbar.

## Plan B por paso

Johann activa el respaldo al detectar el fallo o al alcanzar el fin de su fila. Si un fallo bloquea el resto del flujo, pasa al tramo correspondiente del video con el audio silenciado. Si falta la grabación, proyecta el resultado previsto en el recorrido anotado con el rótulo **Simulación**. Brandon narra el respaldo. A las **1:55**, Johann corta cualquier respaldo y pasa a la diapositiva 5.

| Paso | Qué falla | Qué se hace |
| --- | --- | --- |
| a · QR de la web | El celular no abre la página a tiempo. | Pasar al tótem a las 0:48. La apertura desde el celular queda en la toma a. |
| b · Carné | La cámara falla o el tótem ya muestra un ingreso previo. | Johann escribe el código si aún cabe en la fila. Si falta la confirmación verde, muestra la toma b. Brandon sigue con WF2 solo si el ingreso de EST-001 quedó registrado. El escaneo duplicado queda para las preguntas. |
| c · Cierre y aviso | WF2 falla o el aviso no llega antes de 1:10. | Johann muestra la toma c. Puede enviar la nota de voz pregrabada si se confirma que EST-002 ya tiene la falta y el bot recibe mensajes de REP-002. |
| d · Nota de voz | Telegram no envía el audio. | Johann muestra la toma d. En las preguntas puede enviar la respuesta por texto desde REP-002. |
| e · Extracción | La falta sigue sin pasar a `pendiente` a las 1:37 o el justificativo queda en `revision_manual`. | Mostrar el estado real y saltar al antes y después de los contadores en la toma g (0:52 del video). |
| f · Aprobación | El botón falla o se agota el tramo. | Si queda tiempo en la fila, Johann muestra el toque en **Aprobar** de la toma f. A 1:47, salta a la toma g. Brandon deja preparado el enlace de aprobación de C4 para las preguntas. |
| g · Tablero | El contador sigue igual a las 1:51. | Mostrar el fotograma final de la toma g hasta las 1:55. |
| Cualquier paso | Se cae la conexión. | Si el video puede empezar a más tardar a las 0:55, reproducir los 60 s completos. Después de esa marca, saltar a la toma del paso afectado y cortar a las 1:55. |

## Video de respaldo de 60 s

Grabar con el mismo reparto de la demo cuando WF2, WF4 y el tablero estén integrados y el recorrido completo funcione. Usar solo el seed. Encuadrar los chats sin exponer perfiles, notificaciones, números ni identificadores de Telegram. Guardar el video localmente y dejarlo abierto. Las marcas son del montaje.

1. **0:00–0:06 · Toma a.** Escanear el QR de la diapositiva 4 y mostrar la web abierta en el celular.
2. **0:06–0:14 · Toma b.** Registrar el carné de EST-001 en el tótem y mostrar la confirmación verde.
3. **0:14–0:23 · Toma c.** Mostrar el cierre del ingreso y el aviso de Telegram a REP-002 por la falta `injustificada`.
4. **0:23–0:32 · Toma d.** Mostrar el envío de la nota de voz en el chat de REP-002.
5. **0:32–0:42 · Toma e.** Mostrar el resultado de las reglas y el contador de pendientes de 8vo EGB A cuando la falta pasa a `pendiente`.
6. **0:42–0:52 · Toma f.** Mostrar el toque de Brandon en **Aprobar** y la confirmación en el chat de la familia.
7. **0:52–1:00 · Toma g.** Mostrar 8vo EGB A antes y después del cambio a `justificada`. Pendientes −1 y justificadas +1.

## Registro de ensayos

Empezar con la fecha del demo limpia para los dos estudiantes. El ensayo 1 recorre el flujo en vivo. En el ensayo 2, simular una caída de conexión durante la demo, pasar al video local y retomar el pitch a las 1:55. Practicar la ronda de preguntas al final de ambos ensayos. Anotar los tiempos reales y el primer fallo.

| Ensayo | Fecha | Fin del acto 1 (0:40) | Fin de demo (1:55) | Fin de IA (2:20) | Fin del pitch (2:45) | QR abrió la web | Primer fallo y cambio aplicado | Qué hizo el jurado simulado en las preguntas |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | | | | | | | | |
| 2 | | | | | | | | |

## Conteo

Se cuentan los parlamentos en vivo de Brandon. La nota de voz se graba antes y se envía sin reproducirla en sala. Cada cifra escrita cuenta como una palabra. La duración de voz se estima a 140 palabras por minuto. Los tiempos de escena también incluyen las acciones.

| Bloque | Palabras habladas | Duración estimada de voz |
| --- | ---: | ---: |
| Acto 1 | 76 | 0:33 |
| Demo en vivo | 79 | 0:34 |
| IA | 45 | 0:19 |
| Cierre | 44 | 0:19 |
| **Total** | **244** | **1:45** |
