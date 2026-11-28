const INTERVALO_LECTURA = 120;
const LADO_MAXIMO_QR = 640;

async function crearLectorCanvas() {
  const { default: jsQR } = await import("jsqr");
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("No se pudo preparar el lector QR.");

  return (video) => {
    const escala = Math.min(1, LADO_MAXIMO_QR / Math.max(video.videoWidth, video.videoHeight));
    const ancho = Math.max(1, Math.round(video.videoWidth * escala));
    const alto = Math.max(1, Math.round(video.videoHeight * escala));
    if (canvas.width !== ancho || canvas.height !== alto) {
      canvas.width = ancho;
      canvas.height = alto;
    }
    context.drawImage(video, 0, 0, ancho, alto);
    return jsQR(context.getImageData(0, 0, ancho, alto).data, ancho, alto, {
      inversionAttempts: "dontInvert"
    })?.data ?? "";
  };
}

async function crearLector() {
  const Detector = window.BarcodeDetector;
  if (Detector) {
    try {
      const formatos = await Detector.getSupportedFormats();
      if (formatos.includes("qr_code")) {
        const detector = new Detector({ formats: ["qr_code"] });
        let respaldo;
        return async (video) => {
          if (respaldo) return respaldo(video);
          try {
            return (await detector.detect(video))[0]?.rawValue ?? "";
          } catch {
            respaldo = await crearLectorCanvas();
            return respaldo(video);
          }
        };
      }
    } catch {
      // La detección todavía puede funcionar mediante el canvas.
    }
  }
  return crearLectorCanvas();
}

export function crearCamara({ video, puedeLeer, onToken, onActiva, onError }) {
  let sesion = null;

  function cerrar() {
    if (!sesion) return;
    const anterior = sesion;
    sesion = null;
    clearTimeout(anterior.temporizador);
    anterior.stream?.getTracks().forEach((track) => track.stop());
    video.hidden = true;
    video.srcObject = null;
    onActiva(false);
  }

  async function abrir() {
    if (sesion) return;
    const actual = {};
    sesion = actual;
    let ultimoToken = "";
    let framesVacios = 0;

    function reportarError() {
      if (sesion !== actual) return;
      cerrar();
      onError();
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 960 }, height: { ideal: 720 } }
      });
      if (sesion !== actual) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      actual.stream = stream;
      const detectar = await crearLector();
      if (sesion !== actual) return;
      video.srcObject = stream;
      await video.play();
      if (sesion !== actual) return;
      video.hidden = false;
      onActiva(true);
      stream.getVideoTracks().forEach((track) => track.addEventListener("ended", reportarError, { once: true }));

      async function leer() {
        if (sesion !== actual) return;
        try {
          if (puedeLeer() && video.readyState >= 2 && video.videoWidth && video.videoHeight) {
            const token = (await detectar(video)).trim();
            if (sesion !== actual) return;
            if (puedeLeer()) {
              if (!token) {
                framesVacios += 1;
                if (framesVacios >= 2) ultimoToken = "";
              } else {
                framesVacios = 0;
                if (token !== ultimoToken) {
                  ultimoToken = token;
                  onToken(token);
                }
              }
            }
          }
          actual.temporizador = setTimeout(leer, INTERVALO_LECTURA);
        } catch {
          reportarError();
        }
      }

      void leer();
    } catch {
      reportarError();
    }
  }

  return { abrir, cerrar, get enUso() { return sesion !== null; } };
}
