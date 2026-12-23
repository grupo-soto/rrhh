/* Asistente (módulo 24): la conversación de la barra y, en Ajustes, qué puede hacer cada uso. Respuestas guionizadas sobre datos.js. */
(() => {
const { esc, f, ico } = RR;
const CHECKS = [['prov', 'Proveedor'], ['priv', 'Privacidad'], ['cal', 'Calidad'], ['sup', 'Supervisión']];
/* [id función, nombre, para qué, comprobaciones hechas, encendido, ejemplo] */
const uso = (id, n, p, hechas, on, ej) => ({ id, n, p, ok: CHECKS.map((c, i) => i < hechas), on, ej });
const USOS = [
  uso('24.01', 'Asistente de RRHH', 'La conversación de la barra de arriba.', 4, true, 'chat'),
  uso('24.02', 'Consultar datos preguntando', '«¿Quién está de vacaciones hoy?»', 4, true, 'chat'),
  uso('24.11', 'Buscar documentación', 'Encuentra el documento y dice su versión.', 4, true, 'buscar'),
  uso('24.12', 'Ayudar a los mandos', 'Solo con los datos de su equipo.', 4, true, 'mando'),
  uso('24.05', 'Clasificar documentos', 'Propone tipo y persona. Tú confirmas.', 4, true, 'clasificar'),
  uso('24.06', 'Señalar anomalías de nómina', 'Avisa de lo raro antes del cierre.', 3, false, 'anomalias'),
  uso('24.10', 'Revisar gastos y marcas', 'Duplicados y horas que no cuadran.', 3, false, 'gastos'),
  uso('24.07', 'Comparar convenios', 'Qué cambia entre dos textos.', 3, false, 'convenios'),
  uso('24.08', 'Resumir requerimientos', 'Qué piden, para cuándo y quién contesta.', 4, true, 'requerimiento'),
  uso('24.04', 'Redactar borradores', 'Cartas y avisos. Nunca los envía.', 4, true, 'borrador'),
  uso('24.03', 'Preparar informes', 'Junta cifras ya autorizadas.', 3, false, 'informe'),
  uso('24.09', 'Proyectar cifras agregadas', 'Tendencias sin nombres.', 2, false, 'proyeccion'),
  uso('24.13', 'Resumir novedades con fuentes', 'Cambios laborales, con enlace a la publicación.', 1, false, 'novedades'),
  uso('24.14', 'Cruzar áreas autorizadas', 'Por ejemplo, horas con prevención.', 2, false, 'cruce'),
];
const usoDe = (id) => USOS.find((u) => u.id === id);
const FUENTES = [['plantilla', 'Ficha y contrato', true], ['jornada', 'Fichajes y ausencias', true], ['prl', 'Requisitos de prevención', true], ['docs', 'Archivo documental', true], ['convenios', 'Convenios cargados', true], ['nomina', 'Nómina y salarios', true], ['medico', 'Datos médicos', false], ['notas', 'Notas privadas de RRHH', false]];
const fuente = (k) => FUENTES.find((x) => x[0] === k)[2];
const registro = [{ h: '09:12', q: 'Tomás Herrero', t: '¿Quién de mi equipo tiene algo caducado?', r: 'Contestada' }, { h: '08:47', q: 'Pilar Sanz', t: '¿Qué incidencias quedan de Guica?', r: 'Contestada' }, { h: 'ayer', q: 'Tomás Herrero', t: '¿Cuánto cobra un gruista de mi equipo?', r: 'No autorizada' }];

/* ── el que contesta ─────────────────────────── */
const llano = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,]/g, ' ');
const SUG = ['¿Quién está de vacaciones hoy?', '¿A quién le caduca algo este mes?', '¿Cuánto gana Nerea?', '¿Qué dice el convenio sobre el permiso por mudanza?'];
const PUEDO = 'Puedo decirte quién está de vacaciones, de baja o sin fichar, qué requisitos caducan este mes, qué contratos terminan, el salario de una persona si tu papel lo permite y si algo de un convenio está en lo que tengo cargado.';
const src = (doc, fecha, v) => `<p class="asi-src">${ico('contrato')}<span>${doc}. ${fecha}, ${v}</span></p>`;
const gente = () => RR.plantilla();
const lista = (xs, seg) => `<ul class="asi-lista">${xs.slice(0, 8).map((p, i) => `<li>${RR.avatar(p)}<span><b>${esc(RR.nom(p))}</b><small>${seg(p, i)}</small></span></li>`).join('')}</ul>${xs.length > 8 ? `<p class="suave">Y ${xs.length - 8} más.</p>` : ''}`;
const busca = (q) => RR.gente.filter((p) => new RegExp(`\\b${llano(p.nombre)}\\b`).test(q)).sort((a, b) => (llano(q).includes(llano(b.ap.split(' ')[0])) - llano(q).includes(llano(a.ap.split(' ')[0]))) || a.id - b.id)[0];
const responde = (texto) => {
  const q = ` ${llano(texto)} `, mando = RR.rol === 'responsable';
  if (!usoDe('24.01').on) return { h: '<p>El asistente está apagado en Ajustes.</p>', no: 'Apagado' };
  if (mando && !usoDe('24.12').on) return { h: '<p>La ayuda a mandos está apagada en Ajustes. Pídeselo a RRHH.</p>', no: 'Apagado' };
  if (/(paga|pagale|transfiere|despide|despidelo|sanciona|contrata a|renueva el contrato)/.test(q)) return { h: '<p><b>Eso no lo hago.</b> No pago, no sanciono y no contrato ni despido. Puedo preparar un borrador o reunir los datos para que lo decidas tú.</p>', no: 'Fuera de su alcance' };
  if (/convenio|mudanza|permiso por|estatuto/.test(q)) return { h: `<p><b>No tengo una fuente suficiente para contestarte.</b> En los textos cargados no encuentro un apartado sobre ${/mudanza|traslad/.test(q) ? 'el permiso por mudanza' : 'eso'}, así que no te voy a decir un número de días.</p><p>Míralo en el texto del convenio que le aplique o pregunta a la asesoría. Si lo subes a Convenios, podré citarlo.</p>${src('Convenios cargados en la aplicación: resúmenes de ejemplo, sin articulado completo', 'Revisados el 23 dic 2026', 'sin versión oficial')}`, no: 'Sin fuente' };
  if (/gana|cobra|sueldo|salario|bruto|nomina de/.test(q)) {
    const p = busca(q);
    if (mando) return { h: `<p><b>No puedo decírtelo.</b> Como responsable de equipo no ves salarios, tampoco los de tu gente, y el asistente lee solo lo que tú puedes leer. Si lo necesitas para una propuesta, pídeselo a RRHH.</p>${src('Permisos del papel «Responsable de equipo»', 'Vigentes a 23 dic 2026', 'sin datos salariales')}`, no: 'No autorizada' };
    if (!fuente('nomina')) return { h: '<p>En Ajustes no se me permite leer la nómina, así que no puedo contestarlo.</p>', no: 'Fuente cerrada' };
    if (!p) return { h: '<p>Dime el nombre de la persona. Por ejemplo, «¿Cuánto gana Nerea?».</p>' };
    if (RR.rol === 'direccion') return { h: `<p>Con el papel de Dirección trabajas con cifras agregadas, no con el salario de cada persona. En ${esc(RR.empresa(p.emp).nombre)} el bruto medio es <b>${RR.eur(RR.gente.filter((x) => x.emp === p.emp).reduce((s, x) => s + x.bruto, 0) / RR.gente.filter((x) => x.emp === p.emp).length, 0)}</b>.</p>${src('Contratos en vigor', '23 dic 2026', 'media sin nombres')}`, no: 'Solo agregado' };
    const t = RR.trayectoria(p).slice(-3), max = Math.max(...t.map((x) => x.bruto));
    return { h: `<p><b>${esc(RR.nom(p))} gana ${RR.eur(p.bruto, 0)} brutos al año</b>, ${RR.eur(p.bruto / 14, 0)} en cada una de sus 14 pagas.</p><div class="asi-barras">${t.map((x) => `<div><i style="height:${x.bruto / max * 56}px"></i><small>${x.de.slice(0, 4)}</small></div>`).join('')}</div>${src(`${t.at(-1).contrato} de ${esc(p.nombre)}`, `Desde ${RR.fecha(t.at(-1).de)}`, `versión ${t.length}`)}` };
  }
  if (/vacaciones|fuera|no esta hoy/.test(q)) {
    const g = gente(), xs = g.filter((p) => p.estado === 'vacaciones');
    return { h: `<p><b>${xs.length === 1 ? 'Hoy hay 1 persona' : `Hoy hay ${xs.length} personas`} de vacaciones</b>${mando ? ' en tu equipo' : ''}, de ${g.length}.</p><div class="asi-puntos" aria-hidden="true">${g.map((p) => `<i class="${p.estado === 'vacaciones' ? 'si' : ''}"></i>`).join('')}</div>${xs.length ? lista(xs, (p) => `${esc(RR.empresa(p.emp).nombre)}, ${esc(p.centro)}`) : ''}${src('Calendario de ausencias', '23 dic 2026 a las 10:42', 'datos en vivo')}` };
  }
  if (/caduc|vence|vencid/.test(q) && !/contrato/.test(q)) {
    const xs = gente().flatMap((p) => p.req.filter((r) => r.vence.startsWith('2026-12')).map((r) => ({ p, r }))).sort((a, b) => (a.r.vence < b.r.vence ? -1 : 1));
    return { h: `<p><b>${xs.length === 1 ? 'Hay 1 requisito' : `Hay ${xs.length} requisitos`} que ${xs.length === 1 ? 'caduca' : 'caducan'} en diciembre.</b> ${xs.filter((x) => x.r.vence < RR.HOY).length} ya han caducado.</p><div class="asi-mes" aria-hidden="true">${Array.from({ length: 31 }, (_, i) => { const d = `2026-12-${String(i + 1).padStart(2, '0')}`, n = xs.filter((x) => x.r.vence === d).length; return `<i class="${n ? (d < RR.HOY ? 'mal' : 'ojo') : ''} ${d === RR.HOY ? 'hoy' : ''}"></i>`; }).join('')}</div><div class="fila entre suave asi-eje"><span>1 dic</span><span>hoy, 23</span><span>31</span></div>${lista(xs.map((x) => x.p), (p, i) => `${esc(xs[i].r.r)}: ${RR.fecha(xs[i].r.vence, 'dia')}`)}${src('Requisitos de prevención de cada puesto', 'Corte a 23 dic 2026', 'sin datos médicos')}` };
  }
  if (/contrato|terminan|acaban/.test(q)) { const p = RR.gente[10]; return { h: mando && p.jefe !== 2 ? '<p>En tu equipo de Guadalajara no termina ningún contrato este mes.</p>' : `<p><b>${esc(RR.nom(p))}</b> tiene un contrato temporal que termina el 31 de diciembre. Falta decidir si se prorroga, pasa a indefinido o acaba.</p>${src('Contrato temporal', `Firmado el ${RR.fecha(p.alta)}`, 'versión 1')}` }; }
  if (/baja|enfer/.test(q)) { const xs = gente().filter((p) => p.estado === 'baja'); return { h: `<p><b>${xs.length === 1 ? 'Hay 1 persona' : `Hay ${xs.length} personas`} de baja.</b> La causa médica no la leo.</p>${lista(xs, (p) => esc(p.centro))}${src('Partes de baja registrados', '23 dic 2026', 'sin diagnóstico')}` }; }
  if (/fich|salida|marca/.test(q)) { const xs = gente().filter((p) => p.estado === 'falta' || p.olvido); return { h: `<p><b>${xs.length} ${xs.length === 1 ? 'marca no cuadra' : 'marcas no cuadran'}</b> entre ayer y hoy.</p>${lista(xs, (p) => (p.olvido ? 'Ayer no fichó la salida' : 'Hoy no ha fichado'))}${src('Fichajes originales', '23 dic 2026 a las 10:42', 'sin correcciones pendientes de aplicar')}` }; }
  return { h: `<p><b>Eso todavía no sé contestarlo.</b></p><p>${PUEDO}</p>`, no: 'No entendida' };
};

/* ── la hoja ─────────────────────────────────── */
let charla = [], deQuien = '';
const burbuja = (m) => `<div class="asi-q">${esc(m.q)}</div><div class="asi-r" ${f('24.02')}>${m.r.h}<p class="asi-sug">Es una sugerencia sobre los datos de la aplicación. La decisión es tuya.</p></div>`;
const hilo = () => (charla.length ? charla.map(burbuja).join('') : `<div class="asi-hola" ${f('24.01 24.02')}><p>Pregunta por las personas, las ausencias, lo que caduca o un convenio. Contesto con el dato y de dónde sale${RR.rol === 'responsable' ? ', y solo sobre tu equipo' : ''}.</p></div>`);
const pregunta = (texto) => {
  const t = texto.trim(); if (!t) return;
  const r = responde(t), m = { q: t, r }; charla.push(m);
  registro.unshift({ h: '10:42', q: RR.papeles[RR.rol][1], t, r: r.no || 'Contestada' });
  const d = document.querySelector('dialog.hoja[data-nombre="asistente"]'); if (!d) return;
  d.querySelector('.asi-hilo').innerHTML = hilo();
  const ult = d.querySelectorAll('.asi-q'), hc = d.querySelector('.hc'); hc.scrollTop = ult[ult.length - 1].offsetTop - hc.offsetTop - 8;
  if (location.hash === '#/ajustes/asistente') RR.pinta();
};
RR.hoja('asistente', {
  titulo: 'Preguntar', texto: () => (RR.rol === 'responsable' ? 'Contesta solo con lo que tú puedes ver.' : 'Contesta con los datos de la aplicación.'),
  cuerpo: () => { if (deQuien !== RR.rol) { charla = []; deQuien = RR.rol; } return `<div class="asi-hilo" aria-live="polite">${hilo()}</div>`; },
  pie: () => `<div class="asi-pie"><div class="asi-sugs" ${f(RR.rol === 'responsable' ? '24.12' : '24.02')}>${SUG.map((s) => `<button type="button" class="chip" data-accion="asi-pregunta" data-arg="${esc(s)}">${s}</button>`).join('')}</div><form data-guardar="asi-escribe"><input type="text" name="t" aria-label="Tu pregunta" placeholder="Escribe tu pregunta" autocomplete="off" required><button class="b p">Preguntar</button></form><button type="button" class="enlace asi-doc" data-hoja="asi-ej:buscar" ${f('24.11')}>Buscar un documento</button></div>`,
  montar: (d) => d.querySelector('input')?.focus({ preventScroll: true }),
});
RR.accion('asi-pregunta', (el, a) => pregunta(a));
RR.accion('asi-escribe', (form, d) => { form.reset(); pregunta(d.t); });

/* ── ejemplos de cada uso ────────────────────── */
const revisa = (t, hecho) => RR.boton({ t, accion: 'asi-hecho', arg: hecho });
const EJ = {
  buscar: ['24.11', 'Buscar documentación', () => `<input type="search" data-asi-busca aria-label="Qué documento buscas" placeholder="Por ejemplo, EPI o contrato" value="contrato"><div class="asi-docs">${docs('contrato')}</div>`],
  mando: ['24.12', 'Ayuda a un mando', () => `<div class="asi-q">¿Puedo aprobar las vacaciones de Nerea en Navidad?</div><div class="asi-r"><p>Pide del 30 de diciembre al 4 de enero, 3 días laborables, y le quedarían 5. Esos días hay además otras dos personas de tu equipo fuera. Su tarjeta de la construcción está caducada.</p>${src('Petición del 21 dic y calendario del equipo', '23 dic 2026', 'en vivo')}</div>${RR.nota('No ve salario, causas médicas ni notas. La aprobación la das tú.', '', 'candado')}${RR.boton({ t: 'Abrir la petición', ir: '#/jornada/ausencias' })}`],
  clasificar: ['24.05', 'Clasificar un documento', () => `<div class="asi-hoja-doc"><div><small>escaneo_0412.pdf</small><b>CERTIFICADO DE FORMACIÓN</b><span>D.ª Nerea Ibáñez Soler</span><span>Trabajos en altura, 8 horas</span><span>21 de octubre de 2026</span></div></div>${RR.datos([['Tipo propuesto', 'Formación'], ['Persona', 'Nerea Ibáñez Soler'], ['Fecha del documento', '21 oct 2026'], ['Seguridad', 'Alta en nombre y fecha; no encuentra caducidad']])}<div class="bs">${revisa('Confirmar y archivar', 'Archivado en su expediente con el tipo que has confirmado.')}${revisa('No es correcto', 'Se queda sin clasificar para que lo pongas a mano.')}</div>`],
  anomalias: ['24.06', 'Anomalías de la nómina de diciembre', () => `${[['Kevin Crespo Díaz', 'Horas extra', 3, 14], ['Raúl Bravo Flores', 'Dietas', 1, 0], ['Nerea Ibáñez Soler', 'Plus de altura', 6, 6]].map(([n, c, a, b]) => `<div class="asi-dif"><b>${n}</b><span class="suave">${c}</span><div><i style="width:${a * 6}%"></i><small>Media: ${a}</small></div><div><i class="${b !== a ? 'raro' : ''}" style="width:${b * 6}%"></i><small>Diciembre: ${b}</small></div></div>`).join('')}${src('Incidencias de nómina de junio a diciembre', 'Corte a 23 dic 2026', 'sin cerrar')}${RR.nota('Solo avisa. No cambia importes ni paga nada.')}${RR.boton({ t: 'Revisarlo en el cierre', ir: '#/nomina/mes' })}`],
  gastos: ['24.10', 'Gastos y marcas que revisar', () => `${RR.lista([{ ico: 'recibo', tono: 'ojo', t: 'Dos tiques de 38,40 € el mismo día', p: 'Gasolinera de Valdemoro, 18 dic. Puede ser un duplicado.' }, { ico: 'reloj', tono: 'ojo', t: 'Entrada a las 07:00 desde dos terminales', p: 'Obra Guadalajara y Pinto Norte, 16 dic.' }])}<div class="bs">${revisa('Marcar para revisar', 'Queda en la lista de RRHH. No se ha rechazado ni descontado nada.')}</div>`],
  convenios: ['24.07', 'Comparar dos convenios', () => `<table class="asi-comp"><thead><tr><th></th><th>Construcción (Madrid)</th><th>Transporte de mercancías</th></tr></thead><tbody>${[['Jornada anual', '1.736 h', '1.782 h'], ['Vacaciones', '22 laborables', '30 naturales'], ['Pagas extra', '2', '3'], ['Permiso por mudanza', 'No consta en lo cargado', 'No consta en lo cargado']].map(([a, b, c]) => `<tr><th>${a}</th><td>${b}</td><td class="${b !== c ? 'dif' : ''}">${c}</td></tr>`).join('')}</tbody></table>${src('Resúmenes cargados de ambos convenios. Cifras de ejemplo', '1 ene 2026', 'versión 1')}`],
  requerimiento: ['24.08', 'Resumen de un requerimiento', () => `${RR.datos([['Quién lo envía', 'Inspección de Trabajo (ejemplo)'], ['Para cuándo', '<span class="urge">8 de enero de 2027</span>'], ['Qué piden', 'Registro de jornada de octubre y noviembre de la obra de Guadalajara y contratos de dos personas', '', 'ancho'], ['Quién puede prepararlo', 'RRHH, con el jefe de obra', '', 'ancho']])}${src('requerimiento_2112.pdf, páginas 1 y 2', 'Recibido el 21 dic 2026', 'original')}${RR.nota('Lee el original antes de contestar: un resumen puede dejarse algo.', 'ojo')}`],
  borrador: ['24.04', 'Borrador de un aviso', () => `<label class="campo"><span>Borrador para revisar</span><textarea rows="7">Hola, Nerea:\n\nTu tarjeta profesional de la construcción caducó el 19 de diciembre y no puedes entrar en la obra hasta renovarla. ¿Puedes mandarnos la nueva o decirnos si necesitas el curso?\n\nGracias,\nLaura</textarea></label><div class="bs">${revisa('Guardar borrador', 'Borrador guardado. No se ha enviado a nadie.')}</div>`],
  informe: ['24.03', 'Informe de diciembre', () => `<h3>Plantilla y ausencias, a 23 de diciembre</h3><div class="pila-b" style="--h:24px">${[['trabaja', 'var(--acento)'], ['vacaciones', 'var(--dato-1)'], ['baja', 'var(--dato-4)']].map(([k, c]) => `<i style="--v:${RR.gente.filter((p) => (k === 'trabaja' ? !['vacaciones', 'baja'].includes(p.estado) : p.estado === k)).length};--c:${c}"></i>`).join('')}</div><p>El grupo tiene ${RR.gente.length} personas. Hoy hay ${RR.gente.filter((p) => p.estado === 'vacaciones').length} de vacaciones y ${RR.gente.filter((p) => p.estado === 'baja').length} de baja.</p>${src('Plantilla y calendario', '23 dic 2026', 'en vivo')}<div class="bs">${revisa('Guardar el informe', 'Informe guardado como borrador.')}</div>`],
  proyeccion: ['24.09', 'Proyección agregada', () => `<p>Si se mantiene el ritmo de altas y bajas de 2026, el grupo tendría entre <b>88 y 93 personas</b> en junio de 2027.</p><div class="asi-rango"><i></i><em style="left:30%"></em></div><div class="fila entre suave"><span>80</span><span>Hoy: 86</span><span>100</span></div>${src('Altas y bajas de enero a diciembre de 2026', '23 dic 2026', 'estimación')}${RR.nota('Sin nombres: no predice quién se va a ir.')}`],
  novedades: ['24.13', 'Novedades con fuentes', () => `${RR.nota('<b>No hay fuentes oficiales conectadas.</b> Sin la publicación delante no resumo ningún cambio normativo.', 'ojo')}${RR.boton({ t: 'Ver conexiones', ir: '#/ajustes/conexiones' })}`],
  cruce: ['24.14', 'Cruce de horas y prevención', () => `${RR.lista([{ pre: RR.avatar(RR.persona(4)), t: 'Nerea Ibáñez Soler', p: 'Ha fichado hoy en obra con la tarjeta de la construcción caducada.' }])}${src('Fichajes y requisitos, dos áreas que tu papel puede ver', '23 dic 2026', 'en vivo')}${RR.boton({ t: 'Ver requisito', ir: '#/prevencion' })}`],
};
function docs(q) { if (RR.rol === 'responsable') return RR.nota('Con tu papel no se busca en el archivo documental.', '', 'candado'); if (!fuente('docs')) return RR.nota('El archivo documental está cerrado al asistente en Ajustes.', 'ojo'); const n = llano(q).trim(), xs = RR.documentos.filter((d) => llano(`${d.nombre} ${RR.nom(d.de)}`).includes(n)).slice(0, 5); return xs.length ? RR.lista(xs.map((d) => ({ ico: 'contrato', t: esc(d.nombre), p: `${esc(RR.nom(d.de))}. ${RR.fecha(d.fecha)}, versión ${d.v}` }))) : `<div class="vacio"><b>No encuentro ningún documento con «${esc(q)}»</b>No me invento uno parecido.</div>`; }
RR.hoja('asi-ej', { ej: 'buscar', titulo: (k) => (EJ[k] || EJ.buscar)[1], texto: 'Ejemplo con datos inventados. Lo que sale es una sugerencia.', cuerpo: (k) => { const e = EJ[k] || EJ.buscar; return `<div class="pila" ${f(e[0])}>${e[2]()}</div>`; }, montar: (d) => { const i = d.querySelector('[data-asi-busca]'); if (i) i.oninput = () => { d.querySelector('.asi-docs').innerHTML = docs(i.value); }; } });
RR.accion('asi-hecho', (el, t) => { RR.cierra(); RR.aviso(t); });

/* ── ajustes ─────────────────────────────────── */
const trazos = (u) => `<span class="asi-checks">${u.ok.map((v, i) => `<i class="${v ? 'si' : ''}"></i>`).join('')}</span>`;
RR.pantalla('ajustes/asistente', {
  ver: { vista: 'usos', q: '0' },
  pintar(v) {
    const cab = `${RR.cab('Asistente', 'Cada uso se enciende después de cuatro comprobaciones. Las decisiones las toma siempre una persona.', RR.boton({ t: 'Preguntar', hoja: 'asistente', c: 'p', ico: 'chispa', f: '24.01' }), { n: USOS.filter((u) => u.on).length, u: `de ${USOS.length} usos encendidos` })}<div>${RR.seg('vista', [['usos', 'Usos'], ['limites', 'Fuentes y límites'], ['registro', 'Lo preguntado']], v.vista)}</div>`;
    if (v.vista === 'limites') return `${cab}<div class="rejilla"><section class="pieza" style="--s:7" ${f('24.14')}><div class="pc"><h2>Qué puede leer</h2><p>Se filtra antes de consultar, y además por el papel de quien pregunta.</p></div><div class="asi-fuentes">${FUENTES.map(([k, t, on], i) => `<label class="marca"><input type="checkbox" data-asi-f="${i}" ${on ? 'checked' : ''} ${['medico', 'notas'].includes(k) ? 'disabled' : ''}>${t}${['medico', 'notas'].includes(k) ? RR.sello('Cerrado siempre', '', 'candado') : ''}</label>`).join('')}</div></section>
      <section class="pieza tinta" style="--s:5"><div class="pc"><h2>Lo que no puede hacer nunca</h2></div><ul class="asi-nunca">${[['Pagar', 'Ni nóminas, ni gastos, ni anticipos.'], ['Sancionar', 'Ni proponer una falta a nadie.'], ['Contratar o despedir', 'Ni puntuar candidatos para descartarlos.'], ['Enviar en tu nombre', 'Deja borradores; los mandas tú.'], ['Enseñar lo que tú no ves', 'Un mando no recibe salarios ni causas médicas.']].map(([t, p]) => `<li><b>${t}</b><small>${p}</small></li>`).join('')}</ul></section></div>`;
    if (v.vista === 'registro') return `${cab}<section class="pieza sin" ${f('24.02')}><div class="pc"><h2>Lo preguntado</h2><p>Queda quién preguntó, qué y si se le contestó. ${registro.filter((r) => r.r !== 'Contestada').length} no se contestaron.</p></div>${RR.tabla({ filas: registro, cols: [{ t: 'Pregunta', h: (r) => `<b>${esc(r.t)}</b>` }, { t: 'Quién', h: (r) => esc(r.q) }, { t: 'Cuándo', h: (r) => r.h }, { t: 'Resultado', h: (r) => RR.sello(r.r, r.r === 'Contestada' ? 'ok' : 'ojo') }] })}</section>`;
    const fila = (u) => `<div class="asi-u ${u.on ? 'on' : ''}" ${f(u.id)}><span class="li-t"><b>${u.n}</b><small>${u.p}</small></span><button type="button" class="asi-val" data-hoja="asi-val:${u.id}" aria-label="Comprobaciones de ${u.n}: ${u.ok.filter(Boolean).length} de 4">${trazos(u)}<small>${u.ok.filter(Boolean).length === 4 ? 'Validado' : `Falta ${CHECKS.filter((c, i) => !u.ok[i]).map((c) => c[1].toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' y $1')}`}</small></button>${u.ej === 'chat' ? RR.boton({ t: 'Probar', hoja: 'asistente', c: 's' }) : RR.boton({ t: 'Ver ejemplo', hoja: `asi-ej:${u.ej}`, c: 's' })}<button type="button" role="switch" class="asi-int" aria-checked="${u.on}" aria-label="${u.n}" data-accion="asi-enciende" data-arg="${u.id}"><i></i></button></div>`;
    const si = USOS.filter((u) => u.on), no = USOS.filter((u) => !u.on), q = SUG[v.q] || SUG[0];
    return `${cab}<div class="rejilla"><section class="pieza asi-prueba" style="--s:5;--m:12" ${f('24.01')}><div class="pc"><h2>Pregúntale algo</h2></div><div class="asi-sug">${SUG.map((t, i) => `<button type="button" data-ver="q:${i}" aria-pressed="${t === q}">${esc(t)}</button>`).join('')}</div><div class="asi-dice">${responde(q).h}</div></section>
      <div class="pila" style="--s:7;--m:12"><section class="pieza"><div class="pc"><h2>Encendidos</h2><b class="num">${si.length}</b></div><div class="asi-usos">${si.map(fila).join('')}</div></section>${no.length ? `<section class="pieza"><div class="pc"><h2>Todavía no se pueden usar</h2><b class="num">${no.length}</b><p>Falta alguna de las cuatro comprobaciones: proveedor, privacidad, calidad y supervisión.</p></div><div class="asi-usos">${no.map(fila).join('')}</div></section>` : ''}</div></div>`;
  },
  montar(main) { main.querySelectorAll('[data-asi-f]').forEach((c) => { c.onchange = () => { const x = FUENTES[c.dataset.asiF]; x[2] = c.checked; RR.aviso(`${x[1]}: ${c.checked ? 'puede leerlo' : 'ya no lo lee'}.`, () => { x[2] = !x[2]; RR.pinta(); }); }; }); },
});
RR.accion('asi-enciende', (el, id) => { const u = usoDe(id), falta = CHECKS.filter((c, i) => !u.ok[i]).map((c) => c[1].toLowerCase()); if (!u.on && falta.length) { RR.aviso(`No se puede encender todavía. Falta validar ${falta.join(' y ')}.`); return; } u.on = !u.on; RR.pinta(); RR.aviso(`${u.n}: ${u.on ? 'encendido' : 'apagado'}.`, () => { u.on = !u.on; RR.pinta(); }); });
RR.hoja('asi-val', { ej: '24.06', titulo: (id) => (usoDe(id) || USOS[0]).n, texto: 'Las cuatro tienen que estar hechas para poder encenderlo.', cuerpo: (id) => { const u = usoDe(id) || USOS[0]; return `<form class="pila" id="asi-fv" data-guardar="asi-valida" ${f(u.id)}><input type="hidden" name="id" value="${u.id}">${CHECKS.map(([k, t], i) => `${RR.marca(k, `${t}: ${['contrato y ubicación de los datos revisados', 'qué datos salen y con qué base legal', 'probado con casos reales anonimizados', 'una persona responsable revisa el resultado'][i]}`, u.ok[i])}`).join('')}</form>`; }, pie: () => RR.okForm('asi-fv', 'Guardar') });
RR.accion('asi-valida', (el, d) => { const u = usoDe(d.id), antes = [u.ok.slice(), u.on]; u.ok = CHECKS.map(([k]) => d[k] != null); if (!u.ok.every(Boolean)) u.on = false; RR.cierra(); RR.pinta(); RR.aviso(u.ok.every(Boolean) ? 'Validado. Ya se puede encender.' : 'Guardado. Sigue apagado hasta completar las cuatro.', () => { [u.ok, u.on] = antes; RR.pinta(); }); });
})();
