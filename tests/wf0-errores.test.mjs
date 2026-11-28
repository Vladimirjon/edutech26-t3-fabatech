import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const leer = (ruta) => readFileSync(new URL(ruta, import.meta.url), 'utf8');
const codigo = leer('../n8n/codigo/wf0-mensaje.js');
const preparar = new Function('$json', codigo);
const construirAlerta = (item) => preparar(item).json;

test('construirAlerta con error de ejecución incluye workflow, nodo y URL', () => {
  const { texto } = construirAlerta({
    workflow: { id: 'GhRiOqysx7IGKjK4', name: 'WF3 · Justificativo' },
    execution: {
      id: '42',
      url: 'https://n8n.ejemplo.org/workflow/GhRiOqysx7IGKjK4/executions/42',
      lastNodeExecuted: 'Guardar',
      mode: 'webhook',
      error: { message: 'boom' },
    },
  });
  assert.match(texto, /⚠️ Pórtika · Falló WF3 · Justificativo/);
  assert.match(texto, /Nodo: Guardar/);
  assert.match(texto, /Ejecución: https:\/\/n8n\.ejemplo\.org\/workflow\/GhRiOqysx7IGKjK4\/executions\/42/);
});

test('construirAlerta prioriza execution.error.node.name sobre lastNodeExecuted', () => {
  const { texto } = construirAlerta({
    workflow: { id: 'w1', name: 'WF1 · Ingreso' },
    execution: {
      url: 'https://n8n.ejemplo.org/workflow/w1/executions/1',
      lastNodeExecuted: 'Padre',
      error: { message: 'boom', node: { name: 'Subnodo' } },
    },
  });
  assert.match(texto, /Nodo: Subnodo/);
});

test('construirAlerta con error de disparador indica sin ejecución y nunca undefined', () => {
  const { texto } = construirAlerta({
    workflow: { id: '2n7b6lYPCNvRyc7e', name: 'WF1 · Ingreso' },
    trigger: {
      mode: 'trigger',
      error: { message: 'fallo', node: { name: 'Telegram Trigger' } },
    },
  });
  assert.match(texto, /WF1 · Ingreso/);
  assert.match(texto, /Nodo: Telegram Trigger/);
  assert.match(texto, /sin ejecución/);
  assert.doesNotMatch(texto, /undefined|null/);
});

test('construirAlerta tolera item vacío y tipos raros sin lanzar ni imprimir undefined o null', () => {
  for (const entrada of [undefined, null, {}, 123, 'raro', { workflow: 7, execution: { lastNodeExecuted: 99, url: {}, error: 'x' } }]) {
    const { texto } = construirAlerta(entrada);
    assert.equal(typeof texto, 'string');
    assert.doesNotMatch(texto, /undefined|null/);
  }
});

test('construirAlerta no filtra datos de error.message ni otros campos del caso', () => {
  const { texto } = construirAlerta({
    workflow: { id: 'w1', name: 'WF3 · Justificativo' },
    execution: {
      id: '99',
      url: 'https://n8n.ejemplo.org/workflow/w1/executions/99',
      lastNodeExecuted: 'Extraer texto',
      error: {
        message: 'clave secreta 123 EST-001',
        description: 'secreta 123 EST-001',
        stack: 'Error: secreta 123 EST-001',
      },
    },
  });
  assert.doesNotMatch(texto, /secreta|123|EST-001/);
});

test('construirAlerta respeta el máximo de 500 caracteres', () => {
  const { texto } = construirAlerta({
    workflow: { name: 'W'.repeat(400) },
    execution: {
      lastNodeExecuted: 'N'.repeat(400),
      url: 'https://n8n.ejemplo.org/' + 'a'.repeat(400),
    },
  });
  assert.ok(texto.length <= 500);
});

test('el export 00-errores.json cumple C8 y coincide con wf0-mensaje.js', () => {
  const exportado = JSON.parse(leer('../n8n/00-errores.json'));
  assert.equal(exportado.name, 'WF0 · Errores');
  assert.ok(!Object.hasOwn(exportado, 'pinData'));
  assert.equal(exportado.settings.saveDataSuccessExecution, 'none');
  assert.ok(!Object.hasOwn(exportado.settings, 'errorWorkflow'));

  const nodoCode = exportado.nodes.find(({ name }) => name === 'Preparar alerta');
  assert.equal(nodoCode.type, 'n8n-nodes-base.code');
  assert.equal(nodoCode.parameters.mode, 'runOnceForEachItem');
  assert.equal(nodoCode.parameters.jsCode.replace(/\r\n/g, '\n'), codigo.replace(/\r\n/g, '\n'));

  const nodoTg = exportado.nodes.find(({ name }) => name === 'Avisar al equipo');
  assert.equal(nodoTg.type, 'n8n-nodes-base.telegram');
  assert.equal(nodoTg.parameters.chatId, '1114306866');
  assert.equal(nodoTg.parameters.text, '={{ $json.texto }}');
  assert.deepEqual(nodoTg.credentials, { telegramApi: { id: 'uCJxcnNOFfvYnRgN', name: 'Telegram Portika' } });
  assert.ok(!Object.hasOwn(nodoTg, 'onError'));
  assert.ok(!Object.hasOwn(nodoTg, 'retryOnFail'));

  assert.equal(exportado.connections['Error Trigger']?.main?.[0]?.[0]?.node, 'Preparar alerta');
  assert.equal(exportado.connections['Preparar alerta']?.main?.[0]?.[0]?.node, 'Avisar al equipo');
});

test('WF1 a WF4 apuntan su errorWorkflow al ID de 00-errores.json en ids.json', () => {
  const ids = JSON.parse(leer('../n8n/ids.json'));
  assert.ok(ids['00-errores.json']);
  for (const archivo of ['01-ingreso.json', '02-ausencias.json', '03-justificativo.json', '04-aprobacion.json']) {
    const wf = JSON.parse(leer(`../n8n/${archivo}`));
    assert.equal(wf.settings.errorWorkflow, ids['00-errores.json'], `${archivo} debe apuntar a WF0`);
  }
});
