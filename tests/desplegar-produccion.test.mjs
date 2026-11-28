import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crearDespliegue, leerWorkflows } from '../scripts/desplegar-produccion.mjs';

const workflows = await leerWorkflows();
const entorno = {
  N8N_BASE_URL: 'https://n8n.example.test',
  N8N_API_KEY: 'credencial-n8n-sintetica',
  PORTIKA_CLAVE_DISPOSITIVO: 'clave-del-equipo-de-prueba',
  SUPABASE_ACCESS_TOKEN: 'credencial-de-gestion-sintetica',
  SUPABASE_DB_PASSWORD: 'clave-db-sintetica',
  SUPABASE_PROJECT_ID: 'abcdefghijklmnopqrst',
};
const json = (datos, status = 200) => new Response(JSON.stringify(datos), { status });

function simularProduccion({ estados = ['registrado', 'duplicado'], filas = [[{ id: 24 }], [{ id: 24 }]] } = {}) {
  const solicitudes = [];
  const claveSupabase = ['sb', 'secret', 'fixture'].join('_');
  const remotos = new Map(workflows.map(({ id, datos }) => [id, {
    ...datos,
    id,
    name: 'Versión anterior',
    versionId: 'anterior',
    activeVersionId: 'anterior',
  }]));

  const enviar = async (url, opciones) => {
    const { method, headers } = opciones;
    const datos = opciones.body && JSON.parse(opciones.body);
    solicitudes.push({ method, url, datos });
    assert.equal(opciones.redirect, 'error');
    if (url.hostname === 'api.supabase.com') {
      assert.equal(headers.Authorization, `Bearer ${entorno.SUPABASE_ACCESS_TOKEN}`);
      assert.equal(url.searchParams.get('reveal'), 'true');
      return json([{ name: 'default', type: 'secret', api_key: claveSupabase }]);
    }
    if (url.hostname.endsWith('.supabase.co')) {
      assert.equal(headers.apikey, claveSupabase);
      if (url.pathname.endsWith('/configuracion')) return json([{ valor: '2026-01-12' }]);
      if (url.pathname.endsWith('/carnes')) return json([{ estudiante_codigo: 'EST-999' }]);
      assert.equal(url.pathname, '/rest/v1/ingresos');
      assert.equal(url.searchParams.get('estudiante_codigo'), 'eq.EST-999');
      assert.equal(url.searchParams.get('fecha'), 'eq.2026-01-12');
      return json(filas.shift());
    }
    if (url.pathname === '/webhook/portika/ingreso') {
      assert.equal(method, 'POST');
      assert.equal(headers['X-Portika-Clave'], entorno.PORTIKA_CLAVE_DISPOSITIVO);
      assert.equal(datos.carne_token, 'HUMO-0000000000000');
      assert.equal(datos.origen, 'totem');
      assert.equal(datos.dispositivo, 'puerta-principal');
      assert.match(datos.escaneado_en, /-05:00$/);
      return json({ estado: estados.shift(), estudiante: { codigo: 'EST-999' } });
    }

    const [, , , , id, accion] = url.pathname.split('/');
    assert.equal(headers['X-N8N-API-KEY'], entorno.N8N_API_KEY);
    const remoto = remotos.get(id);
    if (method === 'PUT') {
      assert.equal(url.searchParams.get('publishIfActive'), 'false');
      assert.deepEqual(Object.keys(datos), ['name', 'nodes', 'connections', 'settings']);
      Object.assign(remoto, datos, { versionId: 'nueva' });
    } else if (accion === 'publish') {
      assert.equal(method, 'POST');
      assert.deepEqual(datos, { versionId: 'nueva' });
      remoto.activeVersionId = datos.versionId;
    }
    return json(remoto);
  };

  const cd = crearDespliegue({ entorno, enviar, registrar: () => {} });
  return { cd, remotos, solicitudes };
}

test('publica WF0 primero y WF4 antes de su llamador WF3, sin repetir un deploy idéntico', async () => {
  const { cd, solicitudes } = simularProduccion();
  await cd.publicar(workflows);
  const publicaciones = solicitudes.filter(({ url }) => url.pathname.endsWith('/publish'));
  const idDe = (archivo) => workflows.find((item) => item.archivo === archivo).id;
  assert.deepEqual(publicaciones.map(({ url }) => url.pathname.split('/')[4]), [
    idDe('00-errores.json'), idDe('01-ingreso.json'), idDe('02-ausencias.json'),
    idDe('04-aprobacion.json'), idDe('03-justificativo.json'),
  ]);
  solicitudes.length = 0;
  await cd.publicar(workflows);
  assert.ok(solicitudes.every(({ method }) => method === 'GET'));
});

test('se detiene antes de publicar si encuentra un borrador de producción distinto', async () => {
  const { cd, remotos, solicitudes } = simularProduccion();
  remotos.get(workflows.at(-1).id).versionId = 'edicion-no-exportada';
  await assert.rejects(cd.publicar(workflows), /03-justificativo.json.*borrador distinto/);
  assert.ok(solicitudes.every(({ method }) => method === 'GET'));
});

test('la comprobación previa lee los destinos y el carné técnico sin escribir', async () => {
  const { cd, solicitudes } = simularProduccion();
  await cd.comprobar(workflows);
  assert.ok(solicitudes.every(({ method }) => method === 'GET'));
  assert.ok(solicitudes.some(({ url }) => url.pathname === '/rest/v1/ingresos'));
});

test('el humo acepta un registro inicial o duplicado y comprueba dos veces la misma fila', async () => {
  for (const inicial of ['registrado', 'duplicado']) {
    const { cd, solicitudes } = simularProduccion({ estados: [inicial, 'duplicado'] });
    await cd.humo();
    assert.equal(solicitudes.filter(({ method }) => method === 'POST').length, 2);
    assert.equal(solicitudes.filter(({ url }) => url.pathname === '/rest/v1/ingresos').length, 2);
  }
});

test('el humo falla si la fila falta, cambia o WF1 vuelve a registrar al repetir', async () => {
  const sinFila = simularProduccion({ filas: [[]] });
  await assert.rejects(sinFila.cd.humo(), /no confirmó una sola fila/);
  const filaDistinta = simularProduccion({ filas: [[{ id: 24 }], [{ id: 25 }]] });
  await assert.rejects(filaDistinta.cd.humo(), /no conservó la fila original/);
  const repetido = simularProduccion({ estados: ['registrado', 'registrado'] });
  await assert.rejects(repetido.cd.humo(), /estado esperado/);
});
