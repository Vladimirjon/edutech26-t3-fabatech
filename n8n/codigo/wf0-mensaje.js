// WF0 · Nodo «Preparar alerta», modo «Run Once for Each Item».
function textoLimpio(valor, maximo) {
  if (typeof valor !== 'string') return '';
  const limpio = valor.replace(/\s+/g, ' ').trim();
  return maximo ? limpio.slice(0, maximo) : limpio;
}

function construirAlerta(item) {
  const entrada = item && typeof item === 'object' ? item : {};
  const workflow = entrada.workflow && typeof entrada.workflow === 'object' ? entrada.workflow : {};
  const execution = entrada.execution && typeof entrada.execution === 'object' ? entrada.execution : null;
  const trigger = entrada.trigger && typeof entrada.trigger === 'object' ? entrada.trigger : null;

  const nombreWorkflow = textoLimpio(workflow.name, 120) || 'workflow desconocido';
  const nodo = textoLimpio(execution?.error?.node?.name, 120)
    || textoLimpio(execution?.lastNodeExecuted, 120)
    || textoLimpio(trigger?.error?.node?.name, 120)
    || 'desconocido';
  const url = textoLimpio(execution?.url, 220);

  const lineaEjecucion = url
    ? `Ejecución: ${url}`
    : (execution ? 'Ejecución: sin enlace' : 'Falló el disparador (sin ejecución)');

  const texto = [
    `⚠️ Pórtika · Falló ${nombreWorkflow}`,
    `Nodo: ${nodo}`,
    lineaEjecucion,
  ].join('\n').slice(0, 500);

  return { texto };
}

return { json: construirAlerta($json) };
