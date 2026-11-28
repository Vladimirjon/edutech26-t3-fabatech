import test from "node:test";
import assert from "node:assert/strict";
import { crearControladorTablero, normalizarFilas, obtenerEstadoConexion } from "../src/tablero-core.js";
import { crearAdaptadorDemo } from "../src/tablero-demo.js";

const fila = (conteos = {}) => ({
  curso: "8vo EGB",
  paralelo: "A",
  presentes: 0,
  ausentes: 0,
  pendientes: 0,
  justificadas: 0,
  ...conteos
});

test("normaliza el orden de cursos y conserva conteos cero", () => {
  const filas = normalizarFilas([
    fila({ curso: "1ro BGU", paralelo: "A", presentes: 0 }),
    fila({ curso: "9no EGB", paralelo: "B", ausentes: 0 }),
    fila({ curso: "8vo EGB", paralelo: "B" }),
    fila({ curso: "8vo EGB", paralelo: "A" })
  ]);
  assert.deepEqual(filas.map(({ curso, paralelo }) => `${curso} ${paralelo}`), [
    "8vo EGB A",
    "8vo EGB B",
    "9no EGB B",
    "1ro BGU A"
  ]);
  assert.equal(filas[0].presentes, 0);
});

test("rechaza respuestas con conteos inválidos en vez de mostrarlas como válidas", () => {
  assert.throws(() => normalizarFilas([fila({ pendientes: -1 })]), /conteo inválido/);
  assert.throws(() => normalizarFilas(null), /lista de cursos/);
});

test("no anuncia En vivo hasta completar una lectura y suscribir el canal", async () => {
  let notificarEstado;
  const controlador = crearControladorTablero({
    leer: async () => [fila({ presentes: 12 })],
    suscribir: (_evento, estado) => { notificarEstado = estado; return () => {}; }
  });
  await controlador.iniciar();
  assert.notEqual(obtenerEstadoConexion(controlador.obtenerEstado()).texto, "En vivo");
  await notificarEstado("SUBSCRIBED");
  assert.equal(obtenerEstadoConexion(controlador.obtenerEstado()).texto, "En vivo");
  controlador.detener();
});

test("un error inicial se recupera con Actualizar y el cierre quita el canal", async () => {
  let fallar = true;
  let eliminaciones = 0;
  let lecturas = 0;
  const controlador = crearControladorTablero({
    leer: async () => {
      lecturas += 1;
      if (fallar) throw new Error("lectura fallida");
      return [fila({ presentes: 4 })];
    },
    suscribir: () => () => { eliminaciones += 1; }
  });
  await controlador.iniciar();
  assert.equal(controlador.obtenerEstado().lectura, "error");
  fallar = false;
  await controlador.actualizar();
  assert.equal(controlador.obtenerEstado().filas[0].presentes, 4);
  assert.equal(controlador.obtenerEstado().lectura, "success");
  assert.equal(lecturas, 2);
  controlador.detener();
  assert.equal(eliminaciones, 1);
});

test("configuración ausente presenta el estado sin abrir canal ni consultar", async () => {
  let lecturas = 0;
  let suscripciones = 0;
  const controlador = crearControladorTablero({
    leer: async () => { lecturas += 1; return []; },
    suscribir: () => { suscripciones += 1; },
    errorConfiguracion: "Falta configuración."
  });
  await controlador.iniciar();
  assert.equal(controlador.obtenerEstado().lectura, "configuracion");
  assert.equal(lecturas, 0);
  assert.equal(suscripciones, 0);
});

test("los eventos simulados vuelven a leer y reflejan ingreso y aprobación", async () => {
  const adaptador = crearAdaptadorDemo();
  const controlador = crearControladorTablero({
    leer: adaptador.leer,
    suscribir: adaptador.suscribir
  });
  await controlador.iniciar();
  const antes = controlador.obtenerEstado().filas[0];
  await adaptador.simularIngreso();
  const despuesIngreso = controlador.obtenerEstado().filas[0];
  assert.equal(despuesIngreso.presentes, antes.presentes + 1);
  await adaptador.simularAprobacion();
  const despuesAprobacion = controlador.obtenerEstado().filas[0];
  assert.equal(despuesAprobacion.pendientes, antes.pendientes - 1);
  assert.equal(despuesAprobacion.justificadas, antes.justificadas + 1);
  controlador.detener();
});

test("preserva la última lectura si falla una actualización posterior", async () => {
  let fallar = false;
  const controlador = crearControladorTablero({
    leer: async () => {
      if (fallar) throw new Error("sin conexión");
      return [fila({ presentes: 7 })];
    }
  });
  await controlador.iniciar();
  const lecturaAnterior = controlador.obtenerEstado().ultimaLectura;
  fallar = true;
  await controlador.actualizar();
  const estado = controlador.obtenerEstado();
  assert.equal(estado.lectura, "stale");
  assert.equal(estado.filas[0].presentes, 7);
  assert.equal(estado.ultimaLectura, lecturaAnterior);
  assert.match(obtenerEstadoConexion(estado).texto, /desactualizada/);
});

test("la reconexión vuelve a consultar la vista", async () => {
  let notificarEstado;
  let lecturas = 0;
  const controlador = crearControladorTablero({
    leer: async () => [fila({ presentes: ++lecturas })],
    suscribir: (_evento, estado) => { notificarEstado = estado; return () => {}; }
  });
  await controlador.iniciar();
  await notificarEstado("SUBSCRIBED");
  await notificarEstado("TIMED_OUT");
  assert.match(obtenerEstadoConexion(controlador.obtenerEstado()).texto, /Reconectando/);
  await notificarEstado("SUBSCRIBED");
  assert.equal(lecturas, 3);
  assert.equal(controlador.obtenerEstado().filas[0].presentes, 3);
  assert.equal(obtenerEstadoConexion(controlador.obtenerEstado()).texto, "En vivo");
  controlador.detener();
});

test("agrupa avisos durante la lectura y descarta la respuesta anterior al evento", async () => {
  let lecturas = 0;
  let notificarEvento;
  let datoActual = fila({ presentes: 3 });
  let liberarLectura;
  let lecturaEnCurso;
  const estados = [];
  const controlador = crearControladorTablero({
    leer: async () => {
      lecturas += 1;
      if (lecturas === 2) {
        lecturaEnCurso();
        return new Promise((resolve) => { liberarLectura = resolve; });
      }
      return [{ ...datoActual }];
    },
    suscribir: (evento) => { notificarEvento = evento; return () => {}; },
    alCambiar: (estado) => estados.push(estado)
  });
  await controlador.iniciar();
  const esperandoLectura = new Promise((resolve) => { lecturaEnCurso = resolve; });
  const actualizacion = controlador.actualizar();
  await esperandoLectura;
  datoActual = fila({ presentes: 5 });
  const eventoUno = notificarEvento();
  const eventoDos = notificarEvento();
  liberarLectura([fila({ presentes: 4 })]);
  await Promise.all([actualizacion, eventoUno, eventoDos]);
  assert.equal(lecturas, 3);
  assert.equal(controlador.obtenerEstado().filas[0].presentes, 5);
  assert.equal(estados.some((estado) => estado.filas[0]?.presentes === 4), false);
  controlador.detener();
});
