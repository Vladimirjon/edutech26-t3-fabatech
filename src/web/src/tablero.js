import { createClient } from "@supabase/supabase-js";
import "./tablero.css";
import { crearControladorTablero, obtenerEstadoConexion } from "./tablero-core.js";

const columnas = ["curso", "paralelo", "presentes", "ausentes", "pendientes", "justificadas"];
const labels = {
  curso: "Curso",
  paralelo: "Paralelo",
  presentes: "Presentes",
  ausentes: "Ausentes",
  pendientes: "Pendientes",
  justificadas: "Justificadas"
};
const cuerpoTabla = document.querySelector("#attendance-rows");
const connection = document.querySelector("#connection");
const connectionLabel = document.querySelector("#connection-label");
const lastRead = document.querySelector("#last-read");
const readState = document.querySelector("#read-state");
const staleMessage = document.querySelector("#stale-message");
const refreshButton = document.querySelector("#refresh-button");
const demoLabel = document.querySelector("#demo-label");
const demoActions = document.querySelector("#demo-actions");
const entryButton = document.querySelector("#simulate-entry");
const approvalButton = document.querySelector("#simulate-approval");

let controlador = null;
let demo = null;

function formatearLectura(value) {
  if (!value) return "Última lectura: —";
  return `Última lectura: ${new Intl.DateTimeFormat("es-EC", {
    timeZone: "America/Guayaquil",
    dateStyle: "medium",
    timeStyle: "short"
  }).format(value)}`;
}

function insertarFilaMensaje(mensaje) {
  const fila = document.createElement("tr");
  const celda = document.createElement("td");
  celda.className = "table-message";
  celda.colSpan = columnas.length;
  celda.textContent = mensaje;
  fila.append(celda);
  cuerpoTabla.replaceChildren(fila);
}

function renderizarFilas(estado) {
  if (!estado.tieneLectura) {
    if (estado.lectura === "configuracion") {
      insertarFilaMensaje("Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY y vuelve a compilar la app.");
    } else if (estado.lectura === "error") {
      insertarFilaMensaje("No se pudo cargar la asistencia. Comprueba la conexión y pulsa «Actualizar» para reintentar.");
    } else {
      insertarFilaMensaje("Cargando la vista de asistencia…");
    }
    return;
  }
  if (estado.filas.length === 0) {
    insertarFilaMensaje("La lectura se completó correctamente; no hay cursos para mostrar.");
    return;
  }
  const filas = estado.filas.map((registro) => {
    const tr = document.createElement("tr");
    for (const columna of columnas) {
      const td = document.createElement("td");
      td.textContent = registro[columna];
      td.dataset.label = labels[columna];
      if (columna === "curso") td.className = "course-cell";
      if (columnas.slice(2).includes(columna)) td.classList.add("numeric-cell");
      tr.append(td);
    }
    return tr;
  });
  cuerpoTabla.replaceChildren(...filas);
}

function renderizar(estado) {
  const conexion = obtenerEstadoConexion(estado);
  connection.dataset.state = conexion.tipo;
  connectionLabel.textContent = conexion.texto;
  lastRead.textContent = formatearLectura(estado.ultimaLectura);
  readState.textContent = ({
    configuration: "Falta configuración",
    loading: "Cargando",
    refreshing: "Actualizando",
    success: `${estado.filas.length} cursos`,
    empty: "Sin cursos",
    error: "Lectura fallida",
    stale: "Datos potencialmente desactualizados"
  })[estado.lectura] ?? "Esperando lectura";
  staleMessage.hidden = !(estado.lectura === "stale" || estado.errorRealtime);
  staleMessage.textContent = estado.lectura === "stale"
    ? "No se pudo actualizar la vista. Se conserva la última lectura; puede estar desactualizada. Pulsa «Actualizar» para reintentar."
    : estado.errorRealtime
      ? "Realtime no está conectado. Se conserva la última lectura; «Actualizar» vuelve a consultar la vista."
      : "";
  refreshButton.setAttribute("aria-busy", String(["loading", "refreshing"].includes(estado.lectura)));
  renderizarFilas(estado);
  if (demo) approvalButton.disabled = estado.filas[0]?.pendientes === 0;
}

function crearLecturaSupabase(cliente) {
  return async () => {
    const { data, error } = await cliente
      .from("v_tablero_hoy")
      .select("curso, paralelo, presentes, ausentes, pendientes, justificadas")
      .order("curso", { ascending: true })
      .order("paralelo", { ascending: true });
    if (error) throw error;
    return data;
  };
}

function crearSuscripcionSupabase(cliente) {
  return (alEvento, alEstado) => {
    const canal = cliente
      .channel("tablero-asistencia")
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "eventos_tablero"
      }, () => {
        void alEvento();
      })
      .subscribe(alEstado);
    return () => {
      void cliente.removeChannel(canal).catch((error) => console.error("No se pudo cerrar el canal de asistencia.", error));
    };
  };
}

async function iniciar() {
  const parametros = new URLSearchParams(window.location.search);
  const modoDemo = import.meta.env.DEV && parametros.get("demo") === "1";
  if (modoDemo) {
    const { crearAdaptadorDemo } = await import("./tablero-demo.js");
    demo = crearAdaptadorDemo();
    demoLabel.hidden = false;
    demoActions.hidden = false;
    controlador = crearControladorTablero({
      leer: demo.leer,
      suscribir: demo.suscribir,
      alCambiar: renderizar
    });
  } else {
    const url = import.meta.env.VITE_SUPABASE_URL?.trim();
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
    if (!url || !anonKey) {
      controlador = crearControladorTablero({
        alCambiar: renderizar,
        errorConfiguracion: "Falta configurar VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY."
      });
    } else {
      const cliente = createClient(url, anonKey, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
      });
      controlador = crearControladorTablero({
        leer: crearLecturaSupabase(cliente),
        suscribir: crearSuscripcionSupabase(cliente),
        alCambiar: renderizar
      });
    }
  }
  refreshButton.disabled = false;
  await controlador.iniciar();
}

refreshButton.addEventListener("click", () => {
  if (controlador) void controlador.actualizar();
});
entryButton.addEventListener("click", () => {
  if (demo) void demo.simularIngreso();
});
approvalButton.addEventListener("click", () => {
  if (demo) void demo.simularAprobacion();
});
window.addEventListener("pagehide", ({ persisted }) => {
  // Realtime recupera el canal cuando el navegador restaura la página.
  if (!persisted) controlador?.detener();
});
window.addEventListener("pageshow", ({ persisted }) => {
  if (persisted) void controlador?.actualizar();
});

refreshButton.disabled = true;
void iniciar().catch((error) => {
  console.error("No se pudo iniciar el tablero.", error);
  insertarFilaMensaje("No se pudo iniciar el tablero. Recarga la página para volver a intentarlo.");
  connection.dataset.state = "error";
  connectionLabel.textContent = "Error al iniciar el tablero";
  refreshButton.disabled = false;
});
