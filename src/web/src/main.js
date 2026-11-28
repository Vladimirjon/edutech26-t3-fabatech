import "./styles.css";
import { crearCamara } from "./camara.js";
import { configurarIngreso, formatearEscaneo, formatearHora, presentarResultado } from "./ingreso.js";

const app = document.querySelector("#app");
app.innerHTML = `
 <div class="shell">
   <header class="header">
     <a class="brand" href="/" aria-label="Pórtika, inicio">
       <img class="brand-mark" src="/portika-p.svg" alt="" aria-hidden="true" />
       <span>Pórtika</span>
     </a>
     <div class="location">
       <span class="location-dot" aria-hidden="true"></span>
       <span>Puerta principal</span>
       <span class="location-separator">·</span>
       <span id="mode-label">Tótem</span>
      </div>
     <button type="button" id="settings-button" class="settings-button" hidden>
       <span aria-hidden="true">⚙</span>
       <span>Ajustes</span>
     </button>
    </header>

   <main class="workspace">
     <section class="station" aria-label="Registro de asistencia">
       <div class="task-panel" id="task-panel">
         <div class="scan-content" id="scan-content">
           <div class="task-copy">
             <p class="task-label"><span class="scan-dot" aria-hidden="true"></span><span id="scan-label">Lector USB</span></p>
             <h1 id="scan-title">Escanea<br />tu carné</h1>
             <p id="scan-description">Pon el QR frente al lector.</p>
           </div>
           <div class="scan-art" aria-hidden="true">
             <svg viewBox="0 0 250 260" role="presentation">
               <path class="arch-outer" d="M25 260v-94a100 100 0 0 1 200 0v94" />
               <path class="arch-middle" d="M50 260v-94a75 75 0 0 1 150 0v94" />
               <path class="arch-inner" d="M78 260v-94a47 47 0 0 1 94 0v94" />
               <path class="scan-line" d="M60 196h130" />
               <g class="ticket" transform="rotate(-12 126 176)">
                 <rect x="88" y="156" width="76" height="42" rx="5" />
                 <path d="M98 167h31M98 174h19M144 166v20" />
               </g>
             </svg>
           </div>
           <video id="camera" playsinline muted hidden></video>
           <div class="camera-target" aria-hidden="true"><span></span></div>
         </div>

         <div class="manual-content" id="manual-content" hidden>
           <h1>Escribe el código</h1>
           <label for="manual-token">Token del carné</label>
           <form id="manual-form" autocomplete="off">
             <input id="manual-token" name="token" inputmode="text" placeholder="Pega o escribe el token del QR" />
             <button type="submit" class="manual-submit">Registrar ingreso</button>
           </form>
         </div>
       </div>

       <form id="usb-form" class="usb-form" autocomplete="off" hidden>
         <label class="sr-only" for="usb-token">Código leído por el lector USB</label>
         <input id="usb-token" name="token" inputmode="none" autocomplete="off" tabindex="-1" />
       </form>

     </section>

     <aside class="result-panel" id="result-panel" data-type="idle" aria-label="Resultado">
       <div class="result-heading">
         <span>Resultado</span>
         <span class="result-rule"></span>
       </div>
       <div class="result-body" role="status" aria-live="polite" aria-atomic="true">
         <span class="result-badge" id="result-badge" hidden></span>
         <h2 id="result-title">Listo para escanear</h2>
         <p id="result-description">El resultado aparecerá aquí.</p>
         <div class="result-meta" id="result-meta" hidden></div>
       </div>
       <button type="button" id="result-action" class="result-action" hidden></button>
     </aside>

     <nav class="control-bar" aria-label="Controles del lector">
       <div class="mode-switch" role="group" aria-label="Modo de registro">
         <button type="button" data-mode="totem" class="active" aria-pressed="true">Tótem</button>
         <button type="button" data-mode="app" aria-pressed="false">Inspector</button>
       </div>
       <div class="reader-actions">
         <button type="button" id="camera-button" class="text-action">
           <span aria-hidden="true">▣</span><span>Usar cámara</span>
         </button>
         <button type="button" id="manual-button" class="text-action" aria-pressed="false">
           <span aria-hidden="true">▤</span><span>Escribir código</span>
         </button>
       </div>
     </nav>
     <p class="helper-note" id="helper-note"><span aria-hidden="true">›</span> Si tu carné no se lee, acércate a inspección.</p>
   </main>

   <dialog id="settings-dialog" class="settings-dialog">
     <form id="settings-form" autocomplete="off">
       <p class="dialog-eyebrow">Ajustes de acceso</p>
       <h2>Configura el dispositivo</h2>
       <p class="dialog-copy">Ingresa una vez la clave que te entregó el equipo. Se guardará en este navegador.</p>
       <label for="device-key">Clave del dispositivo</label>
       <input id="device-key" name="device-key" type="password" placeholder="Clave del dispositivo" required />
       <div class="dialog-actions">
         <button type="submit" class="manual-submit">Guardar clave</button>
         <button type="button" id="cancel-settings" class="manual-cancel">Cancelar</button>
       </div>
     </form>
   </dialog>
 </div>
`;

const usbForm = document.querySelector("#usb-form");
const station = usbForm.parentElement;
const usbInput = document.querySelector("#usb-token");
const manualForm = document.querySelector("#manual-form");
const manualInput = document.querySelector("#manual-token");
const taskPanel = document.querySelector("#task-panel");
const scanContent = document.querySelector("#scan-content");
const scanLabel = document.querySelector("#scan-label");
const scanTitle = document.querySelector("#scan-title");
const scanDescription = document.querySelector("#scan-description");
const manualContent = document.querySelector("#manual-content");
const cameraButton = document.querySelector("#camera-button");
const manualButton = document.querySelector("#manual-button");
const modeButtons = document.querySelectorAll("button[data-mode]");
const settingsButton = document.querySelector("#settings-button");
const settingsDialog = document.querySelector("#settings-dialog");
const settingsForm = document.querySelector("#settings-form");
const deviceKeyInput = document.querySelector("#device-key");
const resultPanel = document.querySelector("#result-panel");
const resultTitle = document.querySelector("#result-title");
const resultDescription = document.querySelector("#result-description");
const resultBadge = document.querySelector("#result-badge");
const resultMeta = document.querySelector("#result-meta");
const resultAction = document.querySelector("#result-action");
const controles = [...modeButtons, cameraButton, manualButton, settingsButton, manualForm.querySelector("button")];
const CLAVE_EN_NAVEGADOR = "portika.clave_dispositivo";
const DURACION_RESULTADO = 3000;
const N8N_BASE_URL = import.meta.env.VITE_N8N_BASE_URL;

let modo = "totem";
let entradaManual = false;
let enviando = false;
let claveRechazada = false;
let temporizadorResultado;
let reintento = null;

settingsButton.hidden = new URLSearchParams(window.location.search).get("config") !== "1";

const camara = crearCamara({
  video: document.querySelector("#camera"),
  puedeLeer: () => !enviando && !settingsDialog.open && Boolean(leerClave()) && !claveRechazada,
  onToken: (token) => { void iniciarRegistro(token); },
  onActiva: (activa) => {
    taskPanel.classList.toggle("camera-open", activa);
    actualizarInstrucciones();
  },
  onError: () => {
    if (!enviando && N8N_BASE_URL && leerClave() && !claveRechazada) {
      mostrarResultado(
        "error",
        "No se pudo abrir la cámara",
        modo === "totem"
          ? "Revisa los permisos o usa el lector USB."
          : "Revisa los permisos de cámara o elige «Escribir código».",
        { badge: "Cámara no disponible" }
      );
    }
    enfocarEntrada();
  }
});

function leerClave() {
  try {
    return localStorage.getItem(CLAVE_EN_NAVEGADOR)?.trim();
  } catch {
    return null;
  }
}

function mostrarResultado(tipo, titulo, detalle, { badge = "", meta = null, accion, temporal = false } = {}) {
  clearTimeout(temporizadorResultado);
  resultPanel.dataset.type = tipo;
  resultTitle.textContent = titulo;
  resultDescription.textContent = detalle;
  resultBadge.textContent = badge;
  resultBadge.hidden = !badge;
  resultMeta.replaceChildren();
  resultMeta.hidden = !meta;
  if (meta) {
    const label = document.createElement("span");
    const value = document.createElement("strong");
    label.textContent = meta.label;
    value.textContent = meta.value;
    resultMeta.append(label, value);
  }
  resultAction.textContent = accion?.texto ?? "";
  resultAction.onclick = accion?.ejecutar ?? null;
  resultAction.hidden = !accion;
  if (temporal) temporizadorResultado = setTimeout(mostrarEspera, DURACION_RESULTADO);
}

function mostrarConfiguracion() {
  if (!N8N_BASE_URL) {
    mostrarResultado(
      "configuration",
      "Error de configuración del servicio",
      "Falta configurar VITE_N8N_BASE_URL en el despliegue.",
      { badge: "Configuración requerida" }
    );
    return;
  }
  mostrarResultado(
    "configuration",
    "Error de configuración del dispositivo",
    claveRechazada ? "Actualiza la clave para registrar ingresos." : "Configura la clave de este dispositivo antes de registrar.",
    { badge: "Configuración requerida", accion: { texto: "Configurar dispositivo", ejecutar: abrirAjustes } }
  );
}

function mostrarEspera() {
  if (!N8N_BASE_URL || !leerClave() || claveRechazada) {
    mostrarConfiguracion();
    return;
  }
  if (entradaManual) {
    mostrarResultado("waiting", "Esperando el código", "El resultado aparecerá al registrar el ingreso.");
    return;
  }
  mostrarResultado("idle", "Listo para escanear", "El resultado aparecerá aquí.");
}

function actualizarResultadoIngreso(body) {
  const { tipo, titulo } = presentarResultado(body);
  if (tipo === "configuration") {
    claveRechazada = true;
    mostrarConfiguracion();
    return;
  }
  if (tipo === "success") {
    const curso = [body.estudiante?.curso, body.estudiante?.paralelo].filter(Boolean).join(" ");
    const hora = body.hora ? formatearHora(body.hora) : "";
    mostrarResultado(tipo, titulo, curso || "Puede continuar.", {
      badge: "Ingreso registrado",
      meta: hora ? { label: "Hora de ingreso", value: hora } : null,
      temporal: true
    });
    return;
  }
  if (tipo === "warning") {
    mostrarResultado(tipo, titulo, "Este carné ya registró su ingreso.", { badge: "Ingreso duplicado", temporal: true });
    return;
  }
  mostrarResultado(tipo, titulo, "No se registró el ingreso.", { badge: "Carné no válido", temporal: true });
}

function actualizarInstrucciones() {
  const activa = taskPanel.classList.contains("camera-open");
  scanLabel.textContent = activa || modo === "app" ? "Cámara" : "Lector USB";
  if (activa) {
    scanTitle.innerHTML = "Centra<br />el QR";
    scanDescription.textContent = "Alinea el QR con las esquinas.";
  } else {
    scanTitle.innerHTML = "Escanea<br />tu carné";
    scanDescription.textContent = modo === "totem"
      ? "Acerca tu carné al lector."
      : "Apunta la cámara al código QR.";
  }
  cameraButton.querySelector("span:last-child").textContent = activa ? "Cerrar cámara" : "Usar cámara";
  manualButton.querySelector("span:last-child").textContent = entradaManual
    ? (modo === "app" ? "Volver a la cámara" : "Volver al lector")
    : "Escribir código";
}

function actualizarModo() {
  document.querySelector("#mode-label").textContent = modo === "totem" ? "Tótem" : "Inspector";
  for (const button of modeButtons) {
    const active = button.dataset.mode === modo;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  }
  if (modo === "totem") {
    if (!usbForm.isConnected) station.append(usbForm);
  } else {
    usbForm.remove();
  }
  usbForm.hidden = entradaManual;
  cameraButton.hidden = modo === "app";
  document.querySelector("#helper-note").hidden = modo === "app";
  resultPanel.dataset.mode = modo;
  actualizarInstrucciones();
}

function usbDisponible() {
  return modo === "totem" && !entradaManual && !settingsDialog.open;
}

function enfocarEntrada() {
  requestAnimationFrame(() => {
    if (settingsDialog.open) return;
    if (entradaManual) manualInput.focus();
    else if (usbDisponible()) usbInput.focus({ preventScroll: true });
  });
}

function abrirAjustes() {
  if (enviando || settingsDialog.open) return;
  deviceKeyInput.value = "";
  deviceKeyInput.setCustomValidity("");
  settingsDialog.showModal();
  deviceKeyInput.focus();
}

function cambiarEntradaManual(enabled) {
  entradaManual = enabled;
  reintento = null;
  usbInput.value = "";
  manualInput.value = "";
  taskPanel.classList.toggle("manual-mode", enabled);
  manualContent.hidden = !enabled;
  scanContent.hidden = enabled;
  manualButton.classList.toggle("selected", enabled);
  manualButton.setAttribute("aria-pressed", String(enabled));
  usbForm.hidden = enabled;
  if (enabled) camara.cerrar();
  actualizarInstrucciones();
  mostrarEspera();
  enfocarEntrada();
}

function cambiarEstadoEnvio(activo) {
  enviando = activo;
  taskPanel.classList.toggle("sending", activo);
  for (const control of controles) control.disabled = activo;
  usbInput.readOnly = activo;
  manualInput.readOnly = activo;
}

async function iniciarRegistro(token, manual = false) {
  if (enviando || settingsDialog.open) return;
  const carneToken = token.trim();
  if (!carneToken) {
    if (manual) {
      mostrarResultado("error", "Escribe el token del carné", "El campo está vacío.");
      enfocarEntrada();
    }
    return;
  }
  if (manual && /^EST-\d+$/i.test(carneToken)) {
    mostrarResultado("error", "Ingresa el token del QR", "Escribe el token que contiene el QR de tu carné.", {
      badge: "Token requerido"
    });
    enfocarEntrada();
    return;
  }
  await registrarIngreso({ token: carneToken, origen: modo, escaneadoEn: formatearEscaneo() });
}

async function registrarIngreso(registro) {
  if (enviando || settingsDialog.open || registro.origen !== modo) return;
  const clave = leerClave();
  if (!N8N_BASE_URL || !clave || claveRechazada) {
    mostrarConfiguracion();
    return;
  }

  reintento = null;
  cambiarEstadoEnvio(true);
  mostrarResultado("loading", "Registrando ingreso", "Consultando el registro de asistencia.");

  try {
    const enviarIngreso = configurarIngreso({ baseUrl: N8N_BASE_URL, clave });
    actualizarResultadoIngreso(await enviarIngreso(registro));
  } catch (error) {
    reintento = registro;
    mostrarResultado(
      "error",
      error?.name === "TimeoutError" ? "Sin respuesta del servicio" : "No se pudo confirmar el ingreso",
      "Revisa la conexión y reintenta el registro.",
      {
        badge: "Registro pendiente",
        accion: {
          texto: "Reintentar registro",
          ejecutar: () => { if (reintento) void registrarIngreso(reintento); }
        }
      }
    );
  } finally {
    cambiarEstadoEnvio(false);
    manualInput.value = "";
    enfocarEntrada();
  }
}

usbForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!usbDisponible()) return;
  const token = usbInput.value;
  usbInput.value = "";
  void iniciarRegistro(token);
});

manualForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (entradaManual) void iniciarRegistro(manualInput.value, true);
});

// Recupera el foco del lector sin interrumpir botones, campos o el diálogo.
function recuperarFocoUSB() {
  requestAnimationFrame(() => {
    if (usbDisponible() && document.activeElement === document.body) usbInput.focus({ preventScroll: true });
  });
}

usbInput.addEventListener("blur", recuperarFocoUSB);
document.addEventListener("click", recuperarFocoUSB);
window.addEventListener("focus", recuperarFocoUSB);

for (const button of modeButtons) {
  button.addEventListener("click", () => {
    if (enviando) return;
    const siguiente = button.dataset.mode;
    if (siguiente === modo) {
      if (modo === "app" && !entradaManual && !camara.enUso) {
        mostrarEspera();
        void camara.abrir();
      } else if (modo === "totem") {
        enfocarEntrada();
      }
      return;
    }
    camara.cerrar();
    modo = siguiente;
    actualizarModo();
    cambiarEntradaManual(false);
    if (modo === "app") void camara.abrir();
  });
}

cameraButton.addEventListener("click", () => {
  if (enviando || modo !== "totem") return;
  if (camara.enUso) {
    camara.cerrar();
    mostrarEspera();
  } else {
    cambiarEntradaManual(false);
    void camara.abrir();
  }
  enfocarEntrada();
});

manualButton.addEventListener("click", () => {
  if (enviando) return;
  cambiarEntradaManual(!entradaManual);
  if (!entradaManual && modo === "app") void camara.abrir();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !settingsDialog.open && modo === "totem" && camara.enUso) {
    camara.cerrar();
    if (!enviando) mostrarEspera();
    enfocarEntrada();
  }
});

window.addEventListener("pagehide", camara.cerrar);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) camara.cerrar();
  else if (modo === "app" && !entradaManual) void camara.abrir();
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted && modo === "app" && !entradaManual) void camara.abrir();
});
settingsButton.addEventListener("click", abrirAjustes);
deviceKeyInput.addEventListener("input", () => deviceKeyInput.setCustomValidity(""));

settingsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const clave = deviceKeyInput.value;
  if (!/^[!-~]+$/.test(clave)) {
    deviceKeyInput.setCustomValidity("Usa solo caracteres ASCII visibles, sin espacios ni tildes.");
    deviceKeyInput.reportValidity();
    return;
  }
  try {
    localStorage.setItem(CLAVE_EN_NAVEGADOR, clave);
  } catch {
    deviceKeyInput.setCustomValidity("Este navegador no permite guardar la clave.");
    deviceKeyInput.reportValidity();
    return;
  }
  claveRechazada = false;
  settingsDialog.close();
  mostrarEspera();
});

document.querySelector("#cancel-settings").addEventListener("click", () => settingsDialog.close());
settingsDialog.addEventListener("close", () => {
  deviceKeyInput.value = "";
  enfocarEntrada();
});

actualizarModo();
mostrarEspera();
enfocarEntrada();
