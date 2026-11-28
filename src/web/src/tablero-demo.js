const FILAS_SINTETICAS = [
  { curso: "8vo EGB", paralelo: "A", presentes: 18, ausentes: 2, pendientes: 2, justificadas: 1 },
  { curso: "9no EGB", paralelo: "B", presentes: 20, ausentes: 1, pendientes: 1, justificadas: 3 },
  { curso: "1ro BGU", paralelo: "A", presentes: 14, ausentes: 0, pendientes: 0, justificadas: 2 }
];

export function crearAdaptadorDemo() {
  const filas = FILAS_SINTETICAS.map((fila) => ({ ...fila }));
  const listeners = new Set();
  let activo = false;

  async function emitir(tipo) {
    await Promise.all([...listeners].map((listener) => listener({
      eventType: "INSERT",
      new: { tipo, curso: "8vo EGB", paralelo: "A" }
    })));
  }

  return {
    async leer() {
      return filas.map((fila) => ({ ...fila }));
    },
    suscribir(alEvento, alEstado) {
      listeners.add(alEvento);
      activo = true;
      queueMicrotask(() => {
        if (activo) void alEstado("SUBSCRIBED");
      });
      return () => {
        activo = false;
        listeners.delete(alEvento);
      };
    },
    async simularIngreso() {
      filas[0].presentes += 1;
      await emitir("ingreso");
    },
    async simularAprobacion() {
      if (filas[0].pendientes === 0) return;
      filas[0].pendientes -= 1;
      filas[0].justificadas += 1;
      await emitir("justificada");
    }
  };
}
