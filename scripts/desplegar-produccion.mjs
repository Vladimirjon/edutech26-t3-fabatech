import { isDeepStrictEqual } from 'node:util';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { formatearEscaneo } from '../src/web/src/ingreso.js';

const directorioN8n = new URL('../n8n/', import.meta.url);
const codigoHumo = 'EST-999';
const carneHumo = 'HUMO-0000000000000';
const orden = [
  '00-errores.json',
  '01-ingreso.json',
  '02-ausencias.json',
  '04-aprobacion.json',
  '03-justificativo.json',
];

export async function leerWorkflows(directorio = directorioN8n) {
  const leer = async (archivo) => JSON.parse(await readFile(new URL(archivo, directorio), 'utf8'));
  const ids = await leer('ids.json');
  if (Object.keys(ids).length !== orden.length || new Set(Object.values(ids)).size !== orden.length) {
    throw new Error('n8n/ids.json debe asignar un ID único a cada workflow del despliegue.');
  }

  const workflows = [];
  for (const archivo of orden) {
    const id = ids[archivo];
    if (typeof id !== 'string' || !/^[A-Za-z0-9_-]+$/.test(id)) {
      throw new Error(`n8n/ids.json: ID inválido para ${archivo}.`);
    }
    const exportado = await leer(archivo);
    const { name, nodes, connections, settings } = exportado;
    if ((exportado.id && exportado.id !== id) || Object.hasOwn(exportado, 'pinData')) {
      throw new Error(`${archivo}: revisa su ID de instancia y elimina pinData.`);
    }
    const llamadas = nodes
      .filter((nodo) => nodo.type === 'n8n-nodes-base.executeWorkflow' && !nodo.disabled)
      .map((nodo) => {
        const destino = nodo.parameters.workflowId;
        return typeof destino === 'string' ? destino : destino?.value;
      });
    const referencias = settings.errorWorkflow ? [settings.errorWorkflow, ...llamadas] : llamadas;
    if (referencias.some((destino) => !workflows.some((workflow) => workflow.id === destino))) {
      throw new Error(`${archivo}: una dependencia de n8n no se publicó antes en el orden de despliegue.`);
    }
    workflows.push({ archivo, id, datos: { name, nodes, connections, settings } });
  }
  return workflows;
}

function requerida(entorno, nombre) {
  const valor = entorno[nombre]?.trim();
  if (!valor) throw new Error(`Falta configurar ${nombre} en GitHub Actions.`);
  return valor;
}

function coincide(actual, datos) {
  return actual.name === datos.name
    && isDeepStrictEqual(actual.nodes, datos.nodes)
    && isDeepStrictEqual(actual.connections, datos.connections)
    && Object.entries(datos.settings).every(([clave, valor]) => isDeepStrictEqual(actual.settings?.[clave], valor));
}

export function crearDespliegue({ entorno = process.env, enviar = fetch, registrar = console.log } = {}) {
  const baseN8n = new URL(requerida(entorno, 'N8N_BASE_URL'));
  if (
    baseN8n.protocol !== 'https:' || baseN8n.pathname !== '/'
    || baseN8n.username || baseN8n.password || baseN8n.search || baseN8n.hash
  ) {
    throw new Error('N8N_BASE_URL debe ser el origen HTTPS de la instancia.');
  }

  async function solicitar(etiqueta, url, { metodo = 'GET', cabeceras, datos, espera = 30_000 }) {
    let respuesta;
    try {
      respuesta = await enviar(url, {
        method: metodo,
        headers: { ...cabeceras, ...(datos === undefined ? {} : { 'Content-Type': 'application/json' }) },
        body: datos === undefined ? undefined : JSON.stringify(datos),
        signal: AbortSignal.timeout(espera),
        redirect: 'error',
      });
    } catch {
      throw new Error(`${etiqueta}: no se pudo completar la solicitud.`);
    }
    if (!respuesta.ok) throw new Error(`${etiqueta}: HTTP ${respuesta.status}.`);
    try {
      return await respuesta.json();
    } catch {
      throw new Error(`${etiqueta}: respuesta JSON inválida.`);
    }
  }

  function n8n(etiqueta, ruta, metodo, datos) {
    return solicitar(etiqueta, new URL(`/api/v1/workflows/${ruta}`, baseN8n), {
      metodo, datos, cabeceras: { 'X-N8N-API-KEY': requerida(entorno, 'N8N_API_KEY') },
    });
  }

  async function revisarWorkflows(workflows) {
    return Promise.all(workflows.map(async (workflow) => {
      const actual = await n8n(`${workflow.archivo}, consultar`, workflow.id);
      if (actual?.id !== workflow.id || actual.isArchived || !actual.versionId) {
        throw new Error(`${workflow.archivo}: revisa el ID, el estado y la versión del workflow en n8n.`);
      }
      const igual = coincide(actual, workflow.datos);
      if (actual.activeVersionId && actual.versionId !== actual.activeVersionId && !igual) {
        throw new Error(`${workflow.archivo}: hay un borrador distinto en n8n. Coordina su exportación o descarte con su dueño.`);
      }
      return { ...workflow, actual, igual };
    }));
  }

  async function publicar(workflows) {
    for (const { archivo, id, datos, actual, igual } of await revisarWorkflows(workflows)) {
      if (igual && actual.activeVersionId === actual.versionId) {
        registrar(`D2 · ${archivo} ya está publicado con el contenido del repo.`);
        continue;
      }
      const version = igual ? actual : await n8n(`${archivo}, guardar borrador`, `${id}?publishIfActive=false`, 'PUT', datos);
      if (!version?.versionId) throw new Error(`${archivo}: n8n no devolvió la versión a publicar.`);
      if (version.activeVersionId !== version.versionId) {
        await n8n(`${archivo}, publicar`, `${id}/publish`, 'POST', { versionId: version.versionId });
      }
      const publicada = await n8n(`${archivo}, verificar publicación`, id);
      if (publicada?.activeVersionId !== version.versionId) {
        throw new Error(`${archivo}: la versión solicitada no quedó publicada.`);
      }
      registrar(`D2 · ${archivo} publicado y verificado.`);
    }
  }

  async function leerSupabase() {
    const ref = requerida(entorno, 'SUPABASE_PROJECT_ID');
    if (!/^[a-z]{20}$/.test(ref)) throw new Error('SUPABASE_PROJECT_ID debe ser la referencia de proyecto.');
    const claves = await solicitar(
      'Supabase, acceso a la Data API',
      new URL(`/v1/projects/${ref}/api-keys?reveal=true`, 'https://api.supabase.com'),
      { cabeceras: { Authorization: `Bearer ${requerida(entorno, 'SUPABASE_ACCESS_TOKEN')}` } },
    );
    const secreta = claves.find(({ type, api_key }) => type === 'secret' && api_key?.startsWith('sb_secret_'));
    const antigua = claves.find(({ name, api_key }) => name === 'service_role' && api_key?.startsWith('eyJ'));
    const clave = secreta ?? antigua;
    if (!clave) throw new Error('Supabase no devolvió una credencial de servidor legible para la prueba de humo.');
    const cabeceras = { apikey: clave.api_key };
    if (clave === antigua) cabeceras.Authorization = `Bearer ${clave.api_key}`;
    return (tabla, filtros) => {
      const url = new URL(`https://${ref}.supabase.co/rest/v1/${tabla}`);
      url.search = new URLSearchParams(filtros);
      return solicitar(`Supabase, leer ${tabla}`, url, { cabeceras });
    };
  }

  async function prepararHumo() {
    const leer = await leerSupabase();
    const [configuracion] = await leer('configuracion', { clave: 'eq.fecha_demo', select: 'valor', limit: '1' });
    const fecha = configuracion?.valor;
    if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
      throw new Error('Supabase no tiene una fecha_demo válida para comprobar el ingreso.');
    }
    const carnes = await leer('carnes', {
      token: `eq.${carneHumo}`, estudiante_codigo: `eq.${codigoHumo}`, activo: 'eq.true',
      select: 'estudiante_codigo', limit: '1',
    });
    if (carnes.length !== 1) throw new Error('Falta el carné técnico activo del seed de #3.');
    return { leer, fecha };
  }

  async function comprobar(workflows) {
    requerida(entorno, 'SUPABASE_DB_PASSWORD');
    requerida(entorno, 'PORTIKA_CLAVE_DISPOSITIVO');
    for (const { archivo, actual, igual } of await revisarWorkflows(workflows)) {
      const estado = igual && actual.activeVersionId === actual.versionId ? 'publicado' : 'pendiente de publicar';
      registrar(`Previa · ${archivo}: ${estado}.`);
    }
    const { leer, fecha } = await prepararHumo();
    await leer('ingresos', { estudiante_codigo: `eq.${codigoHumo}`, fecha: `eq.${fecha}`, select: 'id', limit: '1' });
    registrar('Producción · Acceso n8n, fecha, carné técnico y lectura de ingresos verificados.');
  }

  async function humo() {
    const { leer, fecha } = await prepararHumo();
    const clave = requerida(entorno, 'PORTIKA_CLAVE_DISPOSITIVO');
    const filtros = { estudiante_codigo: `eq.${codigoHumo}`, fecha: `eq.${fecha}`, select: 'id', limit: '2' };
    const resultados = [];
    for (let intento = 0; intento < 2; intento++) {
      const respuesta = await solicitar('WF1, prueba de humo', new URL('/webhook/portika/ingreso', baseN8n), {
        metodo: 'POST',
        espera: 10_000,
        cabeceras: { 'X-Portika-Clave': clave },
        datos: {
          carne_token: carneHumo,
          origen: 'totem',
          dispositivo: 'puerta-principal',
          escaneado_en: formatearEscaneo(),
        },
      });
      if (
        !['registrado', 'duplicado'].includes(respuesta?.estado)
        || respuesta.estudiante?.codigo !== codigoHumo
        || (intento === 1 && respuesta.estado !== 'duplicado')
      ) {
        throw new Error('WF1 no confirmó el estado esperado para el carné técnico.');
      }
      const filas = await leer('ingresos', filtros);
      if (filas.length !== 1 || !filas[0]?.id) {
        throw new Error('Supabase no confirmó una sola fila de EST-999 para fecha_demo.');
      }
      resultados.push(filas[0].id);
      registrar(`D3 · ${respuesta.estado}: fila de ${codigoHumo} verificada en Supabase (${fecha}).`);
    }
    if (resultados[0] !== resultados[1]) throw new Error('El humo duplicado no conservó la fila original.');
  }

  return { comprobar, publicar, humo };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const operacion = process.argv[2];
    if (!['comprobar', 'publicar', 'humo'].includes(operacion)) {
      throw new Error('Indica comprobar, publicar o humo.');
    }
    await crearDespliegue()[operacion](operacion === 'humo' ? undefined : await leerWorkflows());
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
