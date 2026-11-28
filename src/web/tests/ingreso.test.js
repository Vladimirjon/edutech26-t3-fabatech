import test from "node:test";
import assert from "node:assert/strict";
import { configurarIngreso, formatearEscaneo, formatearHora, presentarResultado } from "../src/ingreso.js";

test("envía el contrato C2 con clave y origen", async () => {
  const token = "carne-de-prueba";
  let captured;
  const enviar = configurarIngreso({
    baseUrl: "https://example.test/",
    clave: "clave-sintetica",
    fetchImpl: async (url, options) => {
      captured = { url, options };
      return new Response(JSON.stringify({
        estado: "registrado",
        estudiante: { codigo: "EST-014", nombre_ficticio: "Ana Sintética", curso: "9no EGB", paralelo: "A" }
      }), { status: 200, headers: { "Content-Type": "application/json" } });
    }
  });

  const body = await enviar({
    token,
    origen: "totem"
  });

  assert.equal(captured.url, "https://example.test/webhook/portika/ingreso");
  assert.equal(captured.options.headers["X-Portika-Clave"], "clave-sintetica");
  const payload = JSON.parse(captured.options.body);
  assert.equal(payload.origen, "totem");
  assert.equal(payload.carne_token, token);
  assert.equal(payload.dispositivo, "puerta-principal");
  assert.match(payload.escaneado_en, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}-05:00$/);
  assert.equal(body.estado, "registrado");
});

test("presenta registrado, duplicado y desconocido", () => {
  assert.equal(presentarResultado({ estado: "registrado", estudiante: { nombre_ficticio: "Ana" } }).tipo, "success");
  const duplicate = presentarResultado({ estado: "duplicado", hora_original: "2026-01-12T07:02:00-05:00" });
  assert.equal(duplicate.tipo, "warning");
  assert.equal(duplicate.titulo, "Ya registrado a las 07:02");
  assert.equal(presentarResultado({ estado: "carne_desconocido" }).tipo, "error");
  assert.equal(presentarResultado({ estado: "no_autorizado" }).tipo, "configuration");
});

test("401 devuelve estado de configuración", async () => {
  const enviar = configurarIngreso({
    baseUrl: "https://example.test",
    clave: "clave-sintetica",
    fetchImpl: async () => new Response(JSON.stringify({ estado: "no_autorizado" }), { status: 401 })
  });
  assert.equal((await enviar({ token: "token", origen: "app" })).estado, "no_autorizado");
});

test("404 devuelve carné desconocido", async () => {
  const enviar = configurarIngreso({
    baseUrl: "https://example.test",
    clave: "clave-sintetica",
    fetchImpl: async () => new Response(JSON.stringify({ estado: "carne_desconocido" }), { status: 404 })
  });
  assert.equal((await enviar({ token: "token-sintetico", origen: "totem" })).estado, "carne_desconocido");
});

test("formatea horas en America/Guayaquil aunque el proceso use UTC", () => {
  const previousTimezone = process.env.TZ;
  process.env.TZ = "UTC";
  try {
    assert.equal(formatearHora("2026-01-12T07:02:00-05:00"), "07:02");
  } finally {
    if (previousTimezone === undefined) delete process.env.TZ;
    else process.env.TZ = previousTimezone;
  }
});

test("formatea el escaneo en Guayaquil cuando cambia el día respecto a UTC", () => {
  assert.equal(formatearEscaneo(new Date("2026-01-13T02:14:03Z")), "2026-01-12T21:14:03-05:00");
  assert.equal(formatearEscaneo(new Date("2026-01-13T05:14:03Z")), "2026-01-13T00:14:03-05:00");
});

test("limita la espera del webhook y propaga TimeoutError", async () => {
  const timeoutDescriptor = Object.getOwnPropertyDescriptor(AbortSignal, "timeout");
  const timeoutSignal = AbortSignal.abort(new DOMException("Elapsed", "TimeoutError"));
  let timeoutMs;
  let capturedSignal;
  Object.defineProperty(AbortSignal, "timeout", {
    ...timeoutDescriptor,
    value: (milliseconds) => {
      timeoutMs = milliseconds;
      return timeoutSignal;
    }
  });

  try {
    const enviar = configurarIngreso({
      baseUrl: "https://example.test",
      clave: "clave-sintetica",
      fetchImpl: async (_url, options) => {
        capturedSignal = options.signal;
        throw options.signal.reason;
      }
    });

    await assert.rejects(enviar({ token: "token", origen: "totem" }), { name: "TimeoutError" });
    assert.equal(timeoutMs, 8000);
    assert.equal(capturedSignal, timeoutSignal);
  } finally {
    Object.defineProperty(AbortSignal, "timeout", timeoutDescriptor);
  }
});
