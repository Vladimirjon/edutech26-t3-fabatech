const CAMPOS_CONTEO = ["presentes", "ausentes", "pendientes", "justificadas"];
const CURSOS_EN_ORDEN = ["8vo EGB", "9no EGB", "10mo EGB", "1ro BGU", "2do BGU", "3ro BGU"];
const comparador = new Intl.Collator("es-EC", { numeric: true, sensitivity: "base" });

function compararCurso(a, b) {
  const indiceA = CURSOS_EN_ORDEN.indexOf(a);
  const indiceB = CURSOS_EN_ORDEN.indexOf(b);
  if (indiceA !== -1 || indiceB !== -1) {
    if (indiceA === -1) return 1;
    if (indiceB === -1) return -1;
    if (indiceA !== indiceB) return indiceA - indiceB;
  }
  return comparador.compare(a, b);
}

export function normalizarFilas(filas) {
  if (!Array.isArray(filas)) throw new TypeError("La vista no devolvió una lista de cursos.");

  return filas.map((fila) => {
    if (!fila || typeof fila.curso !== "string" || typeof fila.paralelo !== "string") {
      throw new TypeError("La vista devolvió un curso o paralelo inválido.");
    }
    const normalizada = { curso: fila.curso, paralelo: fila.paralelo };
    for (const campo of CAMPOS_CONTEO) {
      if (!Number.isSafeInteger(fila[campo]) || fila[campo] < 0) {
        throw new TypeError(`La vista devolvió un conteo inválido para ${campo}.`);
      }
      normalizada[campo] = fila[campo];
    }
    return normalizada;
  }).sort((a, b) => compararCurso(a.curso, b.curso) || comparador.compare(a.paralelo, b.paralelo));
}

export function obtenerEstadoConexion(estado) {
  if (estado.lectura === "configuracion") {
    return { texto: "Configuración pendiente", tipo: "configuration" };
  }
  if (estado.lectura === "loading") {
    return { texto: "Conectando al tablero…", tipo: "connecting" };
  }
  if (estado.lectura === "refreshing") {
    return { texto: "Actualizando lectura…", tipo: "updating" };
  }
  if (estado.conexion === "subscribed" && ["success", "empty"].includes(estado.lectura)) {
    return { texto: "En vivo", tipo: "live" };
  }
  if (estado.lectura === "stale") {
    return { texto: "Lectura desactualizada", tipo: "stale" };
  }
  if (estado.conexion === "reconnecting") {
    return { texto: estado.tieneLectura ? "Reconectando · datos de la última lectura" : "Reconectando a Realtime…", tipo: "reconnecting" };
  }
  if (estado.conexion === "disconnected") {
    return { texto: estado.tieneLectura ? "Desconectado · se muestra la última lectura" : "Sin conexión al tablero", tipo: "disconnected" };
  }
  if (estado.lectura === "error") {
    return { texto: "No se pudo leer el tablero", tipo: "error" };
  }
  return { texto: estado.tieneLectura ? "Lectura actualizada · conectando a Realtime" : "Conectando a Realtime…", tipo: "connecting" };
}

export function crearControladorTablero({ leer, suscribir, alCambiar = () => {}, ahora = () => new Date(), errorConfiguracion = "" }) {
  if (!errorConfiguracion && typeof leer !== "function") {
    throw new TypeError("Se necesita una función para leer la vista del tablero.");
  }

  const estado = {
    filas: [],
    tieneLectura: false,
    lectura: errorConfiguracion ? "configuracion" : "idle",
    conexion: "connecting",
    ultimaLectura: null,
    error: errorConfiguracion || null,
    errorRealtime: false
  };
  let versionSolicitada = 0;
  let trabajoLectura = null;
  let eliminarCanal = null;
  let detenido = false;
  let iniciado = false;
  let iniciandoCanal = false;

  function obtenerEstado() {
    return { ...estado, filas: estado.filas.map((fila) => ({ ...fila })) };
  }

  function publicar() {
    if (!detenido) alCambiar(obtenerEstado());
  }

  function recibirEvento() {
    return actualizar();
  }

  function recibirEstadoCanal(status) {
    if (detenido) return Promise.resolve();
    if (status === "SUBSCRIBED") {
      estado.conexion = "subscribed";
      estado.errorRealtime = false;
      publicar();
      return iniciandoCanal ? Promise.resolve() : actualizar();
    }
    if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
      estado.conexion = "reconnecting";
      estado.errorRealtime = true;
      publicar();
    } else if (status === "CLOSED") {
      estado.conexion = "disconnected";
      estado.errorRealtime = true;
      publicar();
    }
    return Promise.resolve();
  }

  async function ejecutarLecturas() {
    while (!detenido) {
      const version = versionSolicitada;
      estado.lectura = estado.tieneLectura ? "refreshing" : "loading";
      estado.error = null;
      publicar();

      try {
        const filas = normalizarFilas(await leer());
        if (detenido) break;
        if (version !== versionSolicitada) continue;
        estado.filas = filas;
        estado.tieneLectura = true;
        estado.ultimaLectura = ahora();
        estado.lectura = filas.length ? "success" : "empty";
        estado.error = null;
      } catch (error) {
        if (detenido) break;
        if (version !== versionSolicitada) continue;
        estado.lectura = estado.tieneLectura ? "stale" : "error";
        estado.error = error instanceof Error ? error.message : "Error de lectura desconocido.";
      }

      publicar();
      if (version === versionSolicitada) break;
    }
    return obtenerEstado();
  }

  function actualizar() {
    if (detenido || errorConfiguracion) return Promise.resolve(obtenerEstado());
    versionSolicitada += 1;
    if (!trabajoLectura) {
      trabajoLectura = ejecutarLecturas().finally(() => {
        trabajoLectura = null;
      });
    }
    return trabajoLectura;
  }

  function iniciar() {
    if (iniciado || detenido || errorConfiguracion) {
      if (errorConfiguracion) publicar();
      return trabajoLectura ?? Promise.resolve(obtenerEstado());
    }
    iniciado = true;
    if (typeof suscribir === "function") {
      iniciandoCanal = true;
      try {
        eliminarCanal = suscribir(recibirEvento, recibirEstadoCanal);
      } catch (error) {
        estado.conexion = "disconnected";
        estado.errorRealtime = true;
        estado.error = error instanceof Error ? error.message : "No se pudo iniciar Realtime.";
        publicar();
      } finally {
        iniciandoCanal = false;
      }
    }
    return actualizar();
  }

  function detener() {
    if (detenido) return;
    detenido = true;
    if (typeof eliminarCanal === "function") eliminarCanal();
    eliminarCanal = null;
  }

  return { iniciar, actualizar, detener, obtenerEstado };
}
