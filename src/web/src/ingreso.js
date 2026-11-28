export function configurarIngreso({ baseUrl, clave, fetchImpl = fetch }) {
  if (!baseUrl) {
    throw new Error("Falta configurar VITE_N8N_BASE_URL.");
  }
  if (!clave) {
    throw new Error("Falta configurar PORTIKA_CLAVE_DISPOSITIVO.");
  }

  const url = `${baseUrl.replace(/\/$/, "")}/webhook/portika/ingreso`;

  return async function enviarIngreso({
    token,
    origen,
    dispositivo = "puerta-principal",
    escaneadoEn = formatearEscaneo()
  }) {
    if (!token?.trim()) {
      throw new Error("Escanea o escribe un carné.");
    }

    const response = await fetchImpl(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Portika-Clave": clave
      },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        carne_token: token.trim(),
        origen,
        dispositivo,
        escaneado_en: escaneadoEn
      })
    });

    let body;
    try {
      body = await response.json();
    } catch {
      body = { estado: "respuesta_invalida" };
    }

    if (response.status === 401) {
      return { estado: "no_autorizado" };
    }
    if (response.status === 404 || body.estado === "carne_desconocido") {
      return { estado: "carne_desconocido" };
    }
    if (!response.ok) {
      throw new Error(`El servicio respondió con el estado ${response.status}.`);
    }
    if (!["registrado", "duplicado"].includes(body.estado)) {
      throw new Error("La respuesta del servidor no corresponde a C2.");
    }
    return body;
  };
}

export function presentarResultado(body) {
  if (body.estado === "registrado") {
    return {
      tipo: "success",
      titulo: body.estudiante?.nombre_ficticio || body.estudiante?.codigo || "Ingreso registrado"
    };
  }
  if (body.estado === "duplicado") {
    return {
      tipo: "warning",
      titulo: body.hora_original
        ? `Ya registrado a las ${formatearHora(body.hora_original)}`
        : "Ya registrado"
    };
  }
  if (body.estado === "carne_desconocido") {
    return {
      tipo: "error",
      titulo: "Carné no válido, acércate a inspección"
    };
  }
  if (body.estado === "no_autorizado") {
    return {
      tipo: "configuration",
      titulo: "Error de configuración del dispositivo"
    };
  }
  return {
    tipo: "error",
    titulo: "No se pudo procesar el carné"
  };
}

export function formatearHora(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("es-EC", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "America/Guayaquil"
  }).format(date);
}

const formatoEscaneo = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Guayaquil",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
  timeZoneName: "longOffset"
});

export function formatearEscaneo(fecha = new Date()) {
  const partes = Object.fromEntries(formatoEscaneo.formatToParts(fecha).map(({ type, value }) => [type, value]));
  const { year, month, day, hour, minute, second, timeZoneName } = partes;
  return `${year}-${month}-${day}T${hour}:${minute}:${second}${timeZoneName.slice(3)}`;
}
