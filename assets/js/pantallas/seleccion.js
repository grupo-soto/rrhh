/* Selección: cada vacante con su embudo de personas, tablero por etapas, solicitudes, bolsa, ofertas y cobertura. */
(() => {
const { esc, f, ico } = RR;
if (!document.querySelector('link[href$="fase2-a.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'assets/css/fase2-a.css'; document.head.append(l); }
/* piezas comunes de estas cinco pantallas */
RR.pestanas = (clave, op, v, etiqueta) => `<nav class="tabs" aria-label="${etiqueta}">${op.map(([k, t, n]) => `<button type="button" data-ver="${clave}:${k}" aria-selected="${k === v}">${esc(t)}${n ? ` <span class="n">${n}</span>` : ''}</button>`).join('')}</nav>`;
RR.reabre = (nombre, arg) => { const y = document.querySelector('dialog.hoja .hc')?.scrollTop || 0, d = RR.abre(nombre, arg); if (d) { d.style.animation = 'none'; d.querySelector('.hc').scrollTop = y; } return d; };

const ETAPAS = ['Recibidas', 'Vistas', 'Entrevista', 'Oferta', 'Contratada'];
const PASAR = ['Marcar como vista', 'Pasar a entrevista', 'Pasar a oferta', 'Contratar'];
const esResp = () => RR.rol === 'responsable';

/* solicitudes de vacante; las aprobadas son las vacantes */
const SOL = [
  { id: 1, puesto: 'Conductor de bañera', emp: 'soto-ecotrans', centro: 'Base de Pinto', motivo: 'Refuerzo', pide: '2026-11-13', quien: 'Jefe de tráfico', coste: 27600, para: '2027-01-11', estado: 'ok', abierta: '2026-11-15', portales: ['Portal propio', 'InfoJobs'], porque: 'Dos rutas nuevas a partir de enero.' },
  { id: 2, puesto: 'Técnica de laboratorio', emp: 'guica', centro: 'Fábrica', motivo: 'Sustitución', pide: '2026-11-26', quien: 'Dirección de Guica', coste: 30500, para: '2027-02-01', estado: 'ok', abierta: '2026-11-29', portales: ['Portal propio', 'LinkedIn'], porque: 'Cubre una excedencia de un año.' },
  { id: 3, puesto: 'Gruista', emp: 'mava2000', centro: 'Obra Guadalajara', motivo: 'Refuerzo', pide: '2026-10-21', quien: 'Tomás Herrero', coste: 27200, para: '2027-01-07', estado: 'ok', abierta: '2026-10-23', portales: ['Portal propio', 'InfoJobs'], porque: 'Segunda grúa en la obra desde enero.' },
  { id: 4, puesto: 'Mecánico de maquinaria', emp: 'stam', centro: 'Parque de maquinaria', motivo: 'Sustitución', pide: '2026-12-09', quien: 'Jefe de taller', coste: 27100, para: '2027-02-15', estado: 'ok', abierta: '2026-12-11', portales: ['Portal propio'], porque: 'Jubilación en febrero.' },
  { id: 5, puesto: 'Peón especialista', emp: 'mava2000', centro: 'Obra Pinto Norte', motivo: 'Refuerzo', pide: '2026-12-18', quien: 'Tomás Herrero', coste: 22100, para: '2027-01-18', estado: 'pide', porque: 'Empieza la estructura del bloque 2.' },
  { id: 6, puesto: 'Comercial de maquinaria', emp: 'zentromachine', centro: 'Campa de Pinto', motivo: 'Refuerzo', pide: '2026-12-01', quien: 'Dirección de Zentromachine', coste: 31200, para: '2027-03-01', estado: 'no', resuelta: '2026-12-04', porque: 'Atender subastas en línea.', razon: 'No entra en el presupuesto de 2027. Se revisa en junio.' },
];
const vacantes = () => SOL.filter((s) => s.estado === 'ok' && (!RR.emp || s.emp === RR.emp) && (!esResp() || s.quien === 'Tomás Herrero'));

/* candidaturas: cada una con su etapa y sus valoraciones, aunque sea la misma persona */
let serie = 0;
const C = (vac, nombre, ap, etapa, origen, exp, x = {}) => ({ id: ++serie, vac, nombre, ap, etapa, origen, exp, recibida: RR.mas(SOL[vac - 1].abierta || RR.HOY, 1 + (serie * 3) % 11), val: [], citas: [], enviados: [], conf: {}, ...x });
const CAND = [
  C(1, 'Iván', 'Robles Cuesta', 2, 'InfoJobs', ['Conductor de camión rígido, 2021 a 2026', 'Repartidor con furgoneta, 2018 a 2021'], { val: [['Jefe de tráfico', 4, 'Conoce las canteras de la zona. Puntual.'], ['Laura Méndez', 3, 'Le falta práctica con bañera.']], citas: ['2026-12-28 09:30'] }),
  C(1, 'Raúl', 'Peña Ortiz', 3, 'Referido', ['Conductor de bañera, 2017 a 2026'], { val: [['Jefe de tráfico', 5, 'Es el perfil que buscamos.'], ['Laura Méndez', 4, 'Pide turno de mañana.']] }),
  C(1, 'Marius', 'Ionescu', 2, 'Portal propio', ['Tráiler internacional, 2015 a 2025'], { citas: ['2026-12-29 11:00'] }),
  C(1, 'Sergio', 'Lara Gómez', 1, 'InfoJobs', ['Conductor de grúa de arrastre, 2022 a 2026']),
  C(1, 'Nuria', 'Vidal Sanz', 1, 'Portal propio', ['Conductora de autobús, 2019 a 2026']),
  C(1, 'Ahmed', 'Bennani', 0, 'InfoJobs', ['Conductor de furgón frigorífico, 2020 a 2026']),
  C(1, 'David', 'Ruano Gil', 0, 'InfoJobs', ['Mozo de almacén, 2023 a 2026']),
  C(1, 'Pablo', 'Soria Luque', -1, 'InfoJobs', ['Sin experiencia en camión'], { cerrada: 'No tiene el permiso C+E', llego: 1 }),
  C(2, 'Alba', 'Ferrer Nuño', 2, 'LinkedIn', ['Analista en laboratorio de pinturas, 2022 a 2026', 'Prácticas de control de calidad, 2021'], { val: [['Jefa de laboratorio', 4, 'Muy ordenada con los registros.']], citas: ['2027-01-04 10:00'] }),
  C(2, 'Clara', 'Ibarra Moya', 2, 'Portal propio', ['Técnica de calidad en alimentación, 2020 a 2026']),
  C(2, 'Héctor', 'Salas Pina', 1, 'LinkedIn', ['Operario de reactor, 2019 a 2026']),
  C(2, 'Paula', 'Mena Ríos', 0, 'Portal propio', ['Graduada en Química, 2026']),
  C(2, 'Jorge', 'Luna Prieto', 0, 'LinkedIn', ['Técnico de medio ambiente, 2021 a 2026']),
  C(3, 'Ramón', 'Cortés Vera', 3, 'Bolsa del grupo', ['Gruista en Mava 2000, 2018 a 2024', 'Gruista en otra constructora, 2024 a 2026'], { val: [['Tomás Herrero', 5, 'Ya trabajó con nosotros. Buen compañero.'], ['Laura Méndez', 4, 'Quiere volver.']], ex: { codigo: '0412', alta: '2018-03-05', baja: '2024-06-30', motivo: 'Baja voluntaria', dni: '•••• 7316 K' }, oferta: 28000 }),
  C(3, 'Iván', 'Robles Cuesta', 1, 'InfoJobs', ['Conductor de camión rígido, 2021 a 2026', 'Curso de operador de grúa torre, 2024'], { val: [['Tomás Herrero', 2, 'Poca experiencia con grúa torre.']] }),
  C(3, 'Cristian', 'Moldovan', 2, 'Portal propio', ['Gruista, 2020 a 2026'], { citas: ['2026-12-30 08:30'] }),
  C(3, 'Lidia', 'Campos Arias', -1, 'InfoJobs', ['Operadora de carretilla, 2021 a 2026'], { cerrada: 'Sin carné de grúa torre', llego: 2 }),
  C(4, 'Óscar', 'Nieto Vela', 2, 'Portal propio', ['Mecánico de obra pública, 2016 a 2026'], { val: [['Jefe de taller', 4, 'Buena base de hidráulica.']] }),
  C(4, 'Kevin', 'Arias Soto', 0, 'Portal propio', ['Ciclo de electromecánica, 2025']),
  C(4, 'Manuel', 'Gil Roldán', 1, 'Portal propio', ['Mecánico de camiones, 2012 a 2026']),
];
const cand = (id) => CAND.find((c) => c.id === Number(id)) || CAND[0];
const sol = (id) => SOL.find((s) => s.id === Number(id)) || SOL[0];
const nom = (c) => `${c.nombre} ${c.ap}`;
const de = (v) => CAND.filter((c) => c.vac === v);
const llego = (c) => (c.etapa < 0 ? c.llego : c.etapa);
const REQS = { 1: [['Permiso C+E', 'Permiso C+E desde 2019'], ['CAP en vigor', 'CAP renovado en 2024'], ['Dos años con bañera o volquete', 'No lo menciona']], 2: [['Grado en Química o FP de laboratorio', 'Grado en Química, 2021'], ['Manejo de cromatógrafo', 'Cita prácticas con HPLC'], ['Inglés para fichas de seguridad', 'B2 sin certificado']], 3: [['Carné de operador de grúa torre', 'Carné vigente hasta 2028'], ['Formación PRL 20 h', 'Curso de 2023'], ['Reconocimiento en altura', 'No lo menciona']], 4: [['Ciclo de electromecánica o equivalente', 'Ciclo superior'], ['Hidráulica de maquinaria', '10 años en taller'], ['Permiso B', 'Permiso B']] };
const reqDe = (c) => REQS[c.vac].map(([r, dice], i) => { const no = dice === 'No lo menciona'; const d = c.ap.startsWith('Cortés') && i === 2 ? 'Apto en altura en 2023' : dice; return { r, dice: d, ia: d === 'No lo menciona' ? 'duda' : 'si', conf: c.conf[i] }; });
const media = (c) => (c.val.length ? c.val.reduce((s, v) => s + v[1], 0) / c.val.length : null);
const marcas = (n) => `<span class="sel-nota" aria-label="${n} de 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= Math.round(n) ? 'si' : ''}"></i>`).join('')}</span>`;

/* ── embudo de una vacante ─────────────────────────────── */
function embudo(v) {
  const cs = de(v.id), pasan = ETAPAS.map((_, i) => cs.filter((c) => llego(c) >= i).length), max = Math.max(1, ...pasan), H = 64;
  const x = (i) => 50 + i * 100, al = (n) => Math.max(n ? 5 : 1, (n / max) * H), arriba = pasan.map((n, i) => `${x(i)},${40 - al(n) / 2}`), abajo = pasan.map((n, i) => `${x(i)},${40 + al(n) / 2}`).reverse();
  return `<span class="sel-emb"><svg viewBox="0 0 500 80" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,${40 - al(pasan[0]) / 2} ${arriba.join(' ')} 500,${40 - al(pasan[4]) / 2} 500,${40 + al(pasan[4]) / 2} ${abajo.join(' ')} 0,${40 + al(pasan[0]) / 2}"/></svg>
    ${ETAPAS.map((e, i) => { const aqui = cs.filter((c) => c.etapa === i); return `<span class="sel-ec" data-t="${e}: ${aqui.length ? aqui.map(nom).map(esc).join(', ') : 'nadie ahora'}. Han llegado ${pasan[i]}.">${aqui.slice(0, 4).map((c) => `<i class="sel-p ${i >= 3 ? 'fuerte' : ''}">${RR.iniciales(c)}</i>`).join('')}${aqui.length > 4 ? `<i class="sel-p mas">+${aqui.length - 4}</i>` : ''}<b class="sel-lleg"><span class="sel-mov">${e.slice(0, 5)}. </span>${pasan[i]}</b></span>`; }).join('')}</span>`;
}
const VER = {
  vac() {
    const vs = vacantes(), otras = SOL.filter((s) => s.estado === 'pide').length;
    return `<section class="pieza sin" ${f('3.04 3.06')}><div class="pc"><h2>Vacantes abiertas</h2><span class="t2">${RR.plural(vs.length, 'vacante', 'vacantes')}, ${CAND.filter((c) => c.etapa >= 0 && vs.some((v) => v.id === c.vac)).length} personas en proceso</span><p>En cada columna, quién está ahora en esa etapa. El trazo se estrecha según cuántas han ido pasando.</p></div>
      <div class="sel-lista"><div class="sel-v eje"><span></span><span class="sel-emb">${ETAPAS.map((e) => `<span>${e}</span>`).join('')}</span></div>
      ${vs.map((v) => `<a class="sel-v" style="${RR.tinte(v.emp)}" href="#/personas/seleccion/${v.id}"><span class="sel-vn">${RR.marcaEmp(v.emp)}<span><b>${esc(v.puesto)}</b><small>${esc(RR.empresa(v.emp).nombre)}, ${esc(v.centro)}</small><small><strong class="num">${RR.dif(v.abierta, RR.HOY)}</strong> días abierta. Para el ${RR.fecha(v.para, 'dia')}</small></span></span>${embudo(v)}</a>`).join('') || '<div class="vacio" style="margin:0"><b>No hay vacantes abiertas</b>Cambia de sociedad o pide una nueva.</div>'}</div></section>
      ${otras ? RR.nota(`Hay ${RR.plural(otras, 'solicitud esperando', 'solicitudes esperando')} respuesta. <button type="button" class="enlace" data-ver="tab:sol">Ver solicitudes</button>`, '', 'info') : ''}`;
  },
  sol() {
    const xs = SOL.filter((s) => (!RR.emp || s.emp === RR.emp) && (!esResp() || s.quien === 'Tomás Herrero')).slice().sort((a, b) => ['pide', 'no', 'ok'].indexOf(a.estado) - ['pide', 'no', 'ok'].indexOf(b.estado));
    return `<section class="pieza sin" ${f('3.01')}><div class="pc"><h2>Solicitudes de vacante</h2><p>Sin autorización no se puede publicar la oferta.</p></div>
      <ul class="sel-sols">${xs.map((s) => `<li class="${s.estado}" data-item="s${s.id}"><div class="sel-sh">${RR.marcaEmp(s.emp)}<span class="li-t"><b>${esc(s.puesto)}</b><small>${s.motivo} en ${esc(s.centro)}. Lo pide ${esc(s.quien)} el ${RR.fecha(s.pide, 'dia')}.</small></span>${RR.sello(...{ pide: ['Por autorizar', 'ojo'], ok: ['Autorizada', 'ok'], no: ['Rechazada', 'mal'] }[s.estado])}</div>
        <p class="t2">${esc(s.porque)} ${esResp() ? '' : `Coste previsto: <b class="num">${RR.num(s.coste)} €</b> brutos al año.`} Fecha necesaria: ${RR.fecha(s.para)}.</p>
        ${s.estado === 'no' ? RR.nota(`Rechazada el ${RR.fecha(s.resuelta)}. ${esc(s.razon)}`, 'mal') : ''}
        <div class="bs" ${f('3.02')}>${s.estado === 'pide' ? (esResp() ? '<span class="t2">Esperando a RRHH</span>' : `${RR.boton({ t: 'Autorizar', accion: 'sel-resuelve', arg: `${s.id}|ok`, c: 's' })}${RR.boton({ t: 'Rechazar', hoja: `sel-rechazar:${s.id}`, c: 's r' })}`) : ''}
        ${s.estado === 'no' ? `${RR.boton({ t: 'Publicar oferta', accion: 'sel-nada', c: 's', extra: 'disabled' })}<span class="t2 sel-porque">No se puede publicar una solicitud rechazada.</span>` : ''}${s.estado === 'ok' && !esResp() ? RR.boton({ t: 'Ver la oferta', accion: 'sel-oferta-de', arg: s.id, c: 's' }) : ''}${s.estado === 'pide' && !esResp() ? RR.boton({ t: 'Publicar oferta', accion: 'sel-nada', c: 's t', extra: 'disabled' }) : ''}</div></li>`).join('')}</ul></section>`;
  },
  bolsa() {
    return `<section class="pieza sin" ${f('3.16 3.17')}><div class="pc"><h2>Bolsa del grupo</h2><p>Personas de procesos anteriores que dieron permiso para guardar sus datos y compartirlos entre las empresas.</p></div>
      <div class="sel-busca"><input type="search" id="sel-q" placeholder="Busca por nombre, oficio o carné" aria-label="Buscar en la bolsa"></div><div id="sel-bolsa">${bolsa('')}</div></section>`;
  },
  oferta(v) {
    const s = sol(v.of), aprob = s.estado === 'ok', texto = OFERTA[s.id] ?? `Buscamos ${s.puesto.toLowerCase()} para ${RR.empresa(s.emp).nombre} en ${s.centro}. Contrato indefinido, jornada completa e incorporación prevista el ${RR.fecha(s.para, 'dia')}.`;
    return `<div class="rejilla"><section class="pieza" style="--s:7"><div class="pc"><h2>Oferta</h2><label class="sel-elige"><span class="lector">Vacante</span><select data-verde="of">${SOL.map((x) => `<option value="${x.id}" ${x.id === s.id ? 'selected' : ''}>${esc(x.puesto)}, ${esc(RR.empresa(x.emp).nombre)}${x.estado === 'no' ? ' (rechazada)' : x.estado === 'pide' ? ' (sin autorizar)' : ''}</option>`).join('')}</select></label></div>
        <form class="pila" id="sel-fo" data-guardar="sel-publica"><input type="hidden" name="id" value="${s.id}">
        <div class="pila" ${f('3.03')}>${RR.campo({ t: 'Título', n: 'titulo', v: s.puesto })}${RR.campo({ t: 'Texto de la oferta', n: 'texto', tipo: 'area', v: texto, extra: 'rows="4"' })}</div>
        <fieldset class="sel-portales" ${f('3.11')}><legend>Dónde se publica</legend>${['InfoJobs', 'LinkedIn', 'Portal de empleo de la Comunidad'].map((p) => RR.marca(`p:${p}`, p, (s.portales || []).includes(p))).join('')}</fieldset>
        <fieldset class="sel-portales" ${f('3.18')}><legend>Portal propio</legend>${RR.marca('p:Portal propio', 'Publicar en el portal de empleo de Grupo Soto', (s.portales || []).includes('Portal propio') || aprob)}</fieldset></form>
        ${aprob ? '' : RR.nota(s.estado === 'no' ? `La solicitud se rechazó: ${esc(s.razon)} La oferta no se puede publicar.` : 'La solicitud todavía no está autorizada. Puedes dejar el texto preparado.', s.estado === 'no' ? 'mal' : 'ojo')}
        <div class="bs"><button class="b" form="sel-fo" ${aprob ? '' : 'disabled'}>Publicar oferta</button>${s.publicada ? RR.sello(`Publicada el ${RR.fecha(s.publicada, 'dia')}`, 'ok', 'bien') : ''}</div></section>
      <section class="pieza sel-prev" style="--s:5" ${f('3.18')}><div class="pc"><h2>Así se ve en el portal propio</h2></div>
        <div class="sel-web"><div class="sel-url">${ico('candado')}empleo.gruposoto.ejemplo</div><div class="sel-cuerpo"><span class="fila">${RR.marcaEmp(s.emp)}<small>${esc(RR.empresa(s.emp).nombre)}</small></span><h3 id="sel-pt">${esc(s.puesto)}</h3><p class="t2">${esc(s.centro)}. Jornada completa.</p><p id="sel-px">${esc(texto)}</p><h4>Qué pedimos</h4><ul>${(REQS[s.id] || [['Experiencia en un puesto parecido']]).map(([r]) => `<li>${esc(r)}</li>`).join('')}</ul><span class="sel-falso">Enviar mi candidatura</span></div></div></section></div>`;
  },
  coste() {
    const X = [['Conductor de portacontenedores', 'soto-ecotrans', [3, 14, 9, 12], 940, 'Cubierta en octubre'], ['Operario de envasado', 'guica', [2, 9, 6, 7], 310, 'Cubierta en septiembre'], ['Encofrador', 'mava2000', [5, 21, 15, 17], 1280, 'Cubierta en noviembre'], ['Gruista', 'mava2000', [2, 24, 35, 0], 620, 'Abierta, en oferta'], ['Conductor de bañera', 'soto-ecotrans', [2, 36, 0, 0], 390, 'Abierta, en entrevistas'], ['Técnica de laboratorio', 'guica', [3, 24, 0, 0], 250, 'Abierta, en entrevistas']].filter((x) => !RR.emp || x[1] === RR.emp);
    const F = [['Autorizar', 'var(--dato-gris)'], ['Recibir candidaturas', 'var(--dato-1)'], ['Entrevistar', 'var(--dato-2)'], ['Hasta que se incorpora', 'var(--dato-3)']], max = 70;
    return `<section class="pieza" ${f('3.15')}><div class="pc"><h2>Cuánto se tarda y cuánto cuesta cubrir un puesto</h2><p>Días desde que se pide la vacante. El coste suma anuncios y horas de entrevista, con valores de ejemplo.</p></div>
      <div class="sel-cob">${X.map(([t, e, d, c, est]) => `<div class="sel-cf"><span class="sel-vn">${RR.marcaEmp(e)}<span><b>${t}</b><small>${est}</small></span></span><span class="sel-barra">${d.map((n, i) => (n ? `<i style="width:${n / max * 100}%;--c:${F[i][1]}" data-t="${F[i][0]}: ${n} días"></i>` : '')).join('')}<b class="num">${d.reduce((a, b) => a + b)} días</b></span><span class="num der sel-eur">${RR.num(c)} €</span></div>`).join('')}</div>
      ${RR.leyenda(F)}<p class="t2">De las tres cubiertas, la media es de <b>40 días</b> y <b class="num">843 €</b>.</p></section>`;
  },
};
const OFERTA = {};
const BOLSA = [
  ['Ramón Cortés Vera', 'Gruista', 'mava2000', 'Grúa torre', '2027-10-20'], ['Sonia Marín Toro', 'Administrativa', 'zentromachine', 'Nóminas, A3', '2027-05-14'], ['Víctor Lozano Gil', 'Conductor', 'soto-ecotrans', 'C+E, ADR', '2027-02-02'], ['Elena Crespo Luna', 'Laborante', 'reciclados-soto', 'Ensayos de hormigón', '2027-08-30'], ['Samuel Duran Ríos', 'Maquinista', 'reverso', 'Retroexcavadora', '2027-01-09'], ['Fátima Amrani', 'Operaria de envasado', 'guica', 'Carretilla', '2027-11-18'],
];
function bolsa(q) {
  const n = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); const xs = BOLSA.filter((b) => n(b.slice(0, 4).join(' ')).includes(n(q)));
  return RR.tabla({ vacio: 'Nadie coincide con esa búsqueda', filas: xs, cols: [{ t: 'Persona', h: (b) => `<span class="fila">${RR.avatar({ nombre: b[0], ap: b[0].split(' ')[1] })}<span class="li-t"><b>${esc(b[0])}</b><small>${esc(b[1])}. ${esc(b[3])}</small></span></span>` }, { t: 'Vino por', h: (b) => `<span class="fila">${RR.marcaEmp(b[2])}${esc(RR.empresa(b[2]).nombre)}</span>` }, { t: 'Se guarda hasta', h: (b) => `<span class="sel-hasta"><span class="num">${RR.fecha(b[4])}</span>${RR.med(RR.dif(RR.HOY, b[4]) / 3.65, RR.dif(RR.HOY, b[4]) < 45 ? 'var(--dato-4)' : '')}</span>` }, { t: '', d: 1, h: (b) => RR.boton({ t: 'Proponer', hoja: `sel-proponer:${BOLSA.indexOf(b)}`, c: 's' }) }] });
}

/* ── tablero de una vacante ────────────────────────────── */
function tablero(s, v) {
  const cs = de(s.id), cerr = cs.filter((c) => c.etapa < 0), eta = Number(v.etapa);
  const tarjeta = (c) => { const m = media(c), rq = reqDe(c); return `<li class="sel-c" draggable="true" data-c="${c.id}"><button type="button" class="sel-ct" data-hoja="sel-cand:${c.id}">${RR.avatar(c)}<span><b>${esc(nom(c))}</b><small>${esc(c.origen)}, ${RR.fecha(c.recibida, 'dia')}</small></span></button>
      <p>${esc(c.exp[0])}</p><div class="sel-cm"><span data-t="Requisitos: lo que la IA encuentra en el CV. Relleno si una persona ya lo ha confirmado.">${rq.map((r) => `<i class="sel-rq ${r.conf === 'no' ? 'no' : r.conf ? 'si' : r.ia === 'si' ? 'ia' : ''}"></i>`).join('')}</span>${m ? marcas(m) : '<span class="suave">Sin valorar</span>'}</div>
      ${c.etapa < 4 ? RR.boton({ t: PASAR[c.etapa], accion: 'sel-pasa', arg: c.id, c: 's' }) : RR.sello('Con ficha', 'ok', 'bien')}</li>`; };
  return `${RR.cab(esc(s.puesto), `${esc(RR.empresa(s.emp).nombre)}, ${esc(s.centro)}. Abierta hace ${RR.dif(s.abierta, RR.HOY)} días y pedida para el ${RR.fecha(s.para)}.`, `${RR.boton({ t: 'Todas las vacantes', ir: '#/personas/seleccion', ico: 'atras', c: 't' })}${esResp() ? '' : RR.boton({ t: 'Ver la oferta', accion: 'sel-oferta-de', arg: s.id })}${RR.boton({ t: 'Registrar candidatura', hoja: `sel-nueva:${s.id}`, ico: 'mas', c: 'p', f: '3.04' })}`)}
    <div class="sel-mseg">${RR.seg('etapa', ETAPAS.map((e, i) => [String(i), `${e} ${cs.filter((c) => c.etapa === i).length}`]), String(eta))}</div>
    <div class="desliza"><div class="sel-tab" ${f('3.06')}>${ETAPAS.map((e, i) => { const xs = cs.filter((c) => c.etapa === i); return `<section class="sel-col ${i === eta ? 'on' : ''}" data-etapa="${i}" aria-label="${e}"><h2>${e} <span class="n">${xs.length}</span></h2><ul>${xs.map(tarjeta).join('') || '<li class="sel-hueco">Nadie en esta etapa</li>'}</ul></section>`; }).join('')}</div></div>
    ${cerr.length ? `<section class="pieza"><div class="pc"><h2>Fuera del proceso</h2></div>${RR.lista(cerr.map((c) => ({ pre: RR.avatar(c), t: esc(nom(c)), p: `${esc(c.cerrada)}. Llegó a «${ETAPAS[c.llego].toLowerCase()}».`, lado: RR.boton({ t: 'Ver', hoja: `sel-cand:${c.id}`, c: 's' }) })))}</section>` : ''}`;
}
RR.pantalla('personas/seleccion', {
  ver: { tab: 'vac', etapa: '2', of: '1' },
  pruebas: ['', '/1', '/3'],
  pintar(v, arg) {
    if (arg && SOL[arg - 1]?.estado === 'ok') return tablero(sol(arg), v);
    const tabs = [['vac', 'Vacantes'], ['sol', 'Solicitudes', SOL.filter((s) => s.estado === 'pide').length], ...(esResp() ? [] : [['bolsa', 'Bolsa del grupo'], ['oferta', 'Ofertas y portal'], ['coste', 'Tiempo y coste']])];
    const t = tabs.some(([k]) => k === v.tab) ? v.tab : 'vac';
    return `${RR.cab('Selección', 'Las candidaturas que proponga un sistema las confirma siempre una persona.', RR.boton({ t: 'Pedir una vacante', hoja: 'sel-pedir', ico: 'mas', c: 'p', f: '3.01' }), { n: CAND.filter((c) => c.etapa >= 0 && SOL.some((s) => s.id === c.vac && (!RR.emp || s.emp === RR.emp))).length, u: 'personas en proceso' })}${RR.pestanas('tab', tabs, t, 'Selección')}${VER[t](v)}`;
  },
  montar(main) {
    const q = main.querySelector('#sel-q'); if (q) q.oninput = () => { main.querySelector('#sel-bolsa').innerHTML = bolsa(q.value); };
    const fo = main.querySelector('#sel-fo'); if (fo) fo.oninput = () => { OFERTA[fo.id.value || fo.elements.id.value] = fo.texto.value; main.querySelector('#sel-pt').textContent = fo.titulo.value; main.querySelector('#sel-px').textContent = fo.texto.value; };
    const tab = main.querySelector('.sel-tab'); if (!tab) return; let cual = null;
    tab.addEventListener('dragstart', (e) => { const li = e.target.closest('.sel-c'); if (!li) return; cual = li.dataset.c; e.dataTransfer.setData('text/plain', cual); li.classList.add('lleva'); });
    tab.addEventListener('dragend', (e) => { e.target.classList?.remove('lleva'); tab.querySelectorAll('.encima').forEach((x) => x.classList.remove('encima')); });
    tab.addEventListener('dragover', (e) => { const col = e.target.closest('.sel-col'); if (!col || !cual) return; e.preventDefault(); tab.querySelectorAll('.encima').forEach((x) => x !== col && x.classList.remove('encima')); col.classList.add('encima'); });
    tab.addEventListener('drop', (e) => { const col = e.target.closest('.sel-col'); if (!col || !cual) return; e.preventDefault(); mueve(cand(cual), Number(col.dataset.etapa)); cual = null; });
  },
});

function mueve(c, a) {
  if (a === c.etapa) return;
  if (a === 4) { RR.abre('sel-convertir', c.id); return; }
  const antes = c.etapa; c.etapa = a; RR.pinta(); RR.aviso(`${nom(c)} pasa a «${ETAPAS[a].toLowerCase()}».`, () => { c.etapa = antes; RR.pinta(); });
}
RR.accion('sel-nada', () => {});
RR.accion('sel-pasa', (el, id) => { const c = cand(id), enHoja = el.closest('dialog'); mueve(c, c.etapa + 1); if (enHoja && c.etapa < 4) { RR.reabre('sel-cand', id); } });
RR.accion('sel-oferta-de', (el, id) => { const p = RR.pantallas['personas/seleccion']; p.ver.tab = 'oferta'; p.ver.of = String(id); RR.ir('#/personas/seleccion'); });
RR.accion('sel-publica', (el, d) => { const s = sol(d.id); if (s.estado !== 'ok') return; const antes = { p: s.publicada, l: s.portales }; s.publicada = RR.HOY; s.portales = Object.keys(d).filter((k) => k.startsWith('p:')).map((k) => k.slice(2)); RR.pinta(); RR.aviso(s.portales.length ? `Publicada en ${s.portales.join(', ')}.` : 'No has marcado ningún sitio: la oferta queda guardada.', () => { s.publicada = antes.p; s.portales = antes.l; RR.pinta(); }); });
RR.accion('sel-resuelve', (el, a) => { const [id, r] = a.split('|'), s = sol(id); s.estado = r; s.abierta = RR.HOY; s.portales = []; RR.pinta(); RR.aviso('Vacante autorizada. Ya se puede publicar.', () => { s.estado = 'pide'; delete s.abierta; RR.pinta(); }); });
RR.hoja('sel-rechazar', { ej: '5', titulo: 'Rechazar la solicitud', texto: (id) => esc(sol(id).puesto), cuerpo: (id) => `<form class="form" id="sel-fr" data-guardar="sel-rechaza" ${f('3.02')}><input type="hidden" name="id" value="${id}">${RR.campo({ t: 'Motivo del rechazo', n: 'm', tipo: 'area', todo: 1, ej: 'Lo verá quien la pidió' })}</form>`, pie: () => RR.okForm('sel-fr', 'Rechazar') });
RR.accion('sel-rechaza', (el, d) => { const s = sol(d.id); s.estado = 'no'; s.razon = d.m; s.resuelta = RR.HOY; RR.cierra(); RR.pinta(); RR.aviso('Solicitud rechazada. No se puede publicar.', () => { s.estado = 'pide'; RR.pinta(); }); });
RR.hoja('sel-pedir', { titulo: 'Pedir una vacante', texto: 'La autoriza RRHH antes de publicar nada.', cuerpo: () => `<form class="form" id="sel-fp" data-guardar="sel-pide" ${f('3.01')}>${RR.campo({ t: 'Para qué', n: 'motivo', op: ['Refuerzo', 'Sustitución'] })}${RR.campo({ t: 'Empresa', n: 'emp', v: esResp() ? 'mava2000' : RR.emp || 'mava2000', op: RR.empresas.filter((e) => !esResp() || e.k === 'mava2000').map((e) => [e.k, e.nombre]) })}${RR.campo({ t: 'Puesto', n: 'puesto', ej: 'Oficial de obra', todo: 1 })}${esResp() ? '' : RR.campo({ t: 'Coste previsto, bruto al año', n: 'coste', tipo: 'number', v: 24000 })}${RR.campo({ t: 'Se necesita el', n: 'para', tipo: 'date', v: '2027-02-01' })}${RR.campo({ t: 'Por qué hace falta', n: 'porque', tipo: 'area', todo: 1 })}</form>`, pie: () => RR.okForm('sel-fp', 'Enviar solicitud') });
RR.accion('sel-pide', (el, d) => { const s = { id: SOL.length + 1, puesto: d.puesto, emp: d.emp, centro: RR.empresa(d.emp).centros[0], motivo: d.motivo, pide: RR.HOY, quien: RR.papeles[RR.rol][1].split(' ').slice(0, 2).join(' '), coste: Number(d.coste || 0), para: d.para, estado: 'pide', porque: d.porque }; SOL.push(s); RR.pantallas['personas/seleccion'].ver.tab = 'sol'; RR.cierra(); RR.ir('#/personas/seleccion'); RR.aviso('Solicitud enviada.', () => { SOL.splice(SOL.indexOf(s), 1); RR.pinta(); }); });

/* ── ficha del candidato ───────────────────────────────── */
const PLANTILLAS = { gracias: ['Hemos recibido tu candidatura', 'Gracias por apuntarte. La revisaremos y te diremos algo antes de dos semanas.'], cita: ['Te citamos para una entrevista', 'Nos gustaría conocerte. Te proponemos día y hora; respóndenos si no te viene bien.'], no: ['No seguimos adelante', 'Gracias por tu tiempo. En esta ocasión hemos elegido otra candidatura. Guardamos tus datos hasta la fecha que aceptaste.'] };
RR.hoja('sel-cand', { ancha: true, ej: '1', titulo: (id) => esc(nom(cand(id))), texto: (id) => { const c = cand(id), s = sol(c.vac); return `${esc(s.puesto)} en ${esc(RR.empresa(s.emp).nombre)}. ${c.etapa < 0 ? 'Fuera del proceso' : `Etapa: ${ETAPAS[c.etapa].toLowerCase()}`}`; },
  cuerpo: (id) => {
    const c = cand(id), otras = CAND.filter((x) => x.id !== c.id && nom(x) === nom(c)), hasta = RR.mas(c.recibida, 365);
    return `${otras.map((o) => RR.nota(`También opta a <b>${esc(sol(o.vac).puesto)}</b>. Cada candidatura tiene sus propias valoraciones y aquí solo ves las de este puesto. <button type="button" class="enlace" data-hoja="sel-cand:${o.id}">Ver la otra</button>`, '', 'copiar')).join('')}
    <div class="sel-dos"><div class="sel-cv" ${f('3.05')}><div class="fila entre"><h3>Currículum</h3>${RR.boton({ t: 'Abrir PDF', hoja: `sel-cv:${c.id}`, c: 's', ico: 'bajar' })}</div><b>${esc(nom(c))}</b><small>Recibido el ${RR.fecha(c.recibida)} desde ${esc(c.origen)}</small><ul>${c.exp.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>
      <div class="sel-ia" ${f('3.12')}><h3>Leído del CV con IA</h3>${RR.datos([['Último puesto', esc(c.exp[0].split(',')[0])], ['Vive en', 'Sur de Madrid'], ['Puede empezar', 'En 15 días'], ['Teléfono', '600 000 000']])}${c.leido ? RR.sello('Comprobado por Laura Méndez', 'ok', 'bien') : `<p class="t2">Sin comprobar. Míralo contra el CV antes de darlo por bueno.</p>${RR.boton({ t: 'Los datos son correctos', accion: 'sel-leido', arg: c.id, c: 's' })}`}</div></div>
    <div ${f('3.13')}><h3>Requisitos del puesto</h3><p class="t2">La comparación la propone la IA. La confirma una persona.</p><ul class="sel-reqs">${reqDe(c).map((r, i) => `<li><span class="li-t"><b>${esc(r.r)}</b><small>El CV dice: ${esc(r.dice)}</small></span>${r.conf ? `${RR.sello(r.conf === 'si' ? 'Cumple, confirmado' : 'No cumple, confirmado', r.conf === 'si' ? 'ok' : 'mal', r.conf === 'si' ? 'bien' : 'cerrar')}${RR.boton({ t: 'Cambiar', accion: 'sel-req', arg: `${c.id}|${i}|`, c: 's t' })}` : `${RR.sello(r.ia === 'si' ? 'Parece que sí' : 'No se sabe', r.ia === 'si' ? 'ac' : 'ojo')}<span class="bs">${RR.boton({ t: 'Cumple', accion: 'sel-req', arg: `${c.id}|${i}|si`, c: 's' })}${RR.boton({ t: 'No cumple', accion: 'sel-req', arg: `${c.id}|${i}|no`, c: 's t' })}</span>`}</li>`).join('')}</ul></div>
    <div ${f('3.07')}><div class="fila entre salta"><h3>Entrevistas</h3>${RR.boton({ t: 'Agendar entrevista', hoja: `sel-cita:${c.id}`, c: 's', ico: 'hoy' })}</div>${c.citas.length ? RR.lista(c.citas.map((x) => ({ ico: 'hoy', t: `${RR.fecha(x.slice(0, 10), 'larga')}, ${x.slice(11)}`, p: 'En la oficina de Pinto' }))) : '<p class="t2">No hay ninguna agendada.</p>'}</div>
    <div ${f('3.08')}><h3>Valoraciones de cada entrevistador</h3>${c.val.length ? RR.lista(c.val.map(([q, n, t]) => ({ pre: `<span class="av">${q.split(' ').map((x) => x[0]).slice(0, 2).join('')}</span>`, t: esc(q), p: esc(t), lado: marcas(n) }))) : '<p class="t2">Todavía nadie la ha valorado.</p>'}
      <form class="form sel-val" data-guardar="sel-valora"><input type="hidden" name="id" value="${c.id}">${RR.campo({ t: 'Tu nota', n: 'n', v: '3', op: [['5', '5, muy buena'], ['4', '4, buena'], ['3', '3, correcta'], ['2', '2, floja'], ['1', '1, no encaja']] })}${RR.campo({ t: 'Por qué', n: 't', ej: 'Lo que has visto' })}<button class="b s">Añadir valoración</button></form></div>
    <div ${f('3.09')}><h3>Responder</h3><form class="pila" data-guardar="sel-envia"><input type="hidden" name="id" value="${c.id}">${RR.campo({ t: 'Plantilla', n: 'p', v: c.etapa < 0 ? 'no' : c.etapa === 2 ? 'cita' : 'gracias', op: Object.entries(PLANTILLAS).map(([k, [t]]) => [k, t]) })}<p class="sel-msj">Hola, ${esc(c.nombre)}. <span>${PLANTILLAS[c.etapa < 0 ? 'no' : c.etapa === 2 ? 'cita' : 'gracias'][1]}</span></p><div class="bs"><button class="b s">Enviar respuesta</button>${c.enviados.map((e) => RR.sello(`Enviado: ${PLANTILLAS[e][0].toLowerCase()}`, 'ok', 'bien')).join('')}</div></form></div>
    <div class="sel-guarda" ${f('3.05')}><h3>Sus datos se guardan hasta el ${RR.fecha(hasta)}</h3>${RR.med(RR.dif(c.recibida, RR.HOY) / 3.65)}<p class="t2">Después se borran, salvo que renueve el permiso. Plazo de ejemplo: un año desde que llegó.</p></div>`;
  },
  pie: (id) => { const c = cand(id); if (c.etapa < 0) return RR.boton({ t: 'Recuperar en el proceso', accion: 'sel-recupera', arg: c.id }); return `${c.etapa < 4 ? RR.boton({ t: 'Descartar', hoja: `sel-descarta:${c.id}`, c: 't' }) : ''}${c.etapa === 3 ? RR.boton({ t: 'Preparar oferta económica', hoja: `sel-economica:${c.id}`, f: '3.14' }) : ''}${c.etapa < 4 ? RR.boton({ t: PASAR[c.etapa], accion: 'sel-pasa', arg: c.id, c: 'p' }) : ''}`; },
  montar(d) { const s = d.querySelector('select[name=p]'); if (s) s.onchange = () => { d.querySelector('.sel-msj span').textContent = PLANTILLAS[s.value][1]; }; } });
RR.accion('sel-leido', (el, id) => { cand(id).leido = true; RR.reabre('sel-cand', id); });
RR.accion('sel-req', (el, a) => { const [id, i, r] = a.split('|'), c = cand(id), antes = c.conf[i]; c.conf[i] = r || undefined; RR.pinta(); RR.reabre('sel-cand', id); RR.aviso(r ? 'Confirmado con tu nombre.' : 'Vuelve a estar sin confirmar.', () => { c.conf[i] = antes; RR.pinta(); RR.reabre('sel-cand', id); }); });
RR.accion('sel-valora', (el, d) => { const c = cand(d.id), x = [RR.papeles[RR.rol][1].split(' ').slice(0, 2).join(' '), Number(d.n), d.t]; c.val.push(x); RR.pinta(); RR.reabre('sel-cand', d.id); RR.aviso('Valoración añadida a esta candidatura.', () => { c.val.splice(c.val.indexOf(x), 1); RR.pinta(); RR.reabre('sel-cand', d.id); }); });
RR.accion('sel-envia', (el, d) => { const c = cand(d.id); c.enviados.push(d.p); RR.reabre('sel-cand', d.id); RR.aviso(`Respuesta enviada a ${c.nombre}.`); });
RR.hoja('sel-cv', { ej: '1', titulo: 'Currículum', texto: (id) => esc(nom(cand(id))), cuerpo: (id) => { const c = cand(id); return `<div class="sel-papel" ${f('3.05')}><h3>${esc(nom(c))}</h3><p>Sur de Madrid. 600 000 000</p><h4>Experiencia</h4><ul>${c.exp.map((e) => `<li>${esc(e)}</li>`).join('')}</ul><h4>Formación y carnés</h4><ul>${REQS[c.vac].map(([, d]) => (d === 'No lo menciona' ? '' : `<li>${esc(d)}</li>`)).join('')}</ul></div>`; }, pie: (id) => RR.boton({ t: 'Volver a la candidatura', hoja: `sel-cand:${id}` }) });
RR.hoja('sel-cita', { ej: '1', titulo: 'Agendar entrevista', texto: (id) => esc(nom(cand(id))), cuerpo: (id) => `<form class="form" id="sel-fc" data-guardar="sel-agenda" ${f('3.07')}><input type="hidden" name="id" value="${id}">${RR.campo({ t: 'Día', n: 'd', tipo: 'date', v: '2026-12-29' })}${RR.campo({ t: 'Hora', n: 'h', tipo: 'time', v: '10:00' })}${RR.campo({ t: 'Entrevista', n: 'q', op: ['Laura Méndez', 'Tomás Herrero', 'Jefe de tráfico', 'Jefa de laboratorio'], todo: 1 })}</form>`, pie: () => RR.okForm('sel-fc', 'Agendar') });
RR.accion('sel-agenda', (el, d) => { const c = cand(d.id), x = `${d.d} ${d.h}`; c.citas.push(x); RR.pinta(); RR.reabre('sel-cand', d.id); RR.aviso(`Entrevista el ${RR.fecha(d.d, 'dia')} a las ${d.h} con ${d.q}.`, () => { c.citas.splice(c.citas.indexOf(x), 1); RR.reabre('sel-cand', d.id); }); });
RR.hoja('sel-descarta', { ej: '1', titulo: 'Descartar candidatura', texto: (id) => esc(nom(cand(id))), cuerpo: (id) => `<form class="form" id="sel-fd" data-guardar="sel-fuera"><input type="hidden" name="id" value="${id}">${RR.campo({ t: 'Motivo de cierre', n: 'm', op: ['No cumple un requisito del puesto', 'Elegimos otra candidatura', 'No se presentó', 'Se retira'], todo: 1 })}</form>`, pie: () => RR.okForm('sel-fd', 'Descartar') });
RR.accion('sel-fuera', (el, d) => { const c = cand(d.id), a = c.etapa; c.llego = a; c.etapa = -1; c.cerrada = d.m; RR.cierra(); RR.pinta(); RR.aviso('Candidatura cerrada. Puedes enviarle la respuesta desde su ficha.', () => { c.etapa = a; RR.pinta(); }); });
RR.accion('sel-recupera', (el, id) => { const c = cand(id); c.etapa = c.llego; RR.cierra(); RR.pinta(); RR.aviso('Vuelve al proceso.'); });
RR.hoja('sel-nueva', { ej: '1', titulo: 'Registrar candidatura', texto: (v) => esc(sol(v).puesto), cuerpo: (v) => `<form class="form" id="sel-fn" data-guardar="sel-alta" ${f('3.04')}><input type="hidden" name="v" value="${v}">${RR.campo({ t: 'Nombre', n: 'nombre' })}${RR.campo({ t: 'Apellidos', n: 'ap' })}${RR.campo({ t: 'Cómo ha llegado', n: 'o', op: ['Portal propio', 'InfoJobs', 'LinkedIn', 'Referido', 'En mano'] })}${RR.campo({ t: 'Currículum', n: 'cv', tipo: 'file', req: false, f: '3.05' })}${RR.campo({ t: 'Último trabajo', n: 'e', todo: 1, ej: 'Puesto y años' })}<div class="todo">${RR.marca('ok', 'Ha aceptado que guardemos sus datos un año', true)}</div></form>`, pie: () => RR.okForm('sel-fn', 'Registrar') });
RR.accion('sel-alta', (el, d) => { const c = C(Number(d.v), d.nombre, d.ap, 0, d.o, [d.e]); c.recibida = RR.HOY; CAND.push(c); RR.cierra(); RR.pinta(); RR.aviso('Candidatura registrada.', () => { CAND.splice(CAND.indexOf(c), 1); RR.pinta(); }); });
RR.hoja('sel-proponer', { ej: '2', titulo: 'Proponer para una vacante', texto: (i) => `${esc(BOLSA[i][0])}. Entra como candidatura nueva, con sus valoraciones a cero.`, cuerpo: (i) => `<form class="form" id="sel-fb" data-guardar="sel-propone" ${f('3.16')}><input type="hidden" name="i" value="${i}">${RR.campo({ t: 'Vacante', n: 'v', op: vacantes().map((s) => [s.id, `${s.puesto}, ${RR.empresa(s.emp).nombre}`]), todo: 1 })}</form>`, pie: () => RR.okForm('sel-fb', 'Proponer') });
RR.accion('sel-propone', (el, d) => { const b = BOLSA[d.i], p = b[0].split(' '), c = C(Number(d.v), p[0], p.slice(1).join(' '), 0, 'Bolsa del grupo', [`${b[1]}. ${b[3]}`]); c.recibida = RR.HOY; CAND.push(c); RR.cierra(); RR.aviso(`${p[0]} entra en ${sol(d.v).puesto}.`, () => { CAND.splice(CAND.indexOf(c), 1); RR.pinta(); }); });
RR.hoja('sel-economica', { ej: '14', titulo: 'Oferta económica', texto: (id) => esc(nom(cand(id))), cuerpo: (id) => { const c = cand(id), s = sol(c.vac), v = c.oferta || s.coste; return `<form class="pila" id="sel-fe" data-guardar="sel-ofrece" ${f('3.14')}><input type="hidden" name="id" value="${c.id}"><p class="sel-grande"><span class="fino" id="sel-eur">${RR.num(v)} €</span> <span class="t2">brutos al año</span></p><input type="range" name="v" min="${Math.round(s.coste * .9 / 100) * 100}" max="${Math.round(s.coste * 1.15 / 100) * 100}" step="100" value="${v}" aria-label="Salario bruto anual"><p class="t2" id="sel-dif"></p><div class="form">${RR.campo({ t: 'Pagas', n: 'pg', op: ['14 pagas', '12 pagas'] })}${RR.campo({ t: 'Incorporación', n: 'fe', tipo: 'date', v: s.para })}${RR.campo({ t: 'Contrato', n: 'ct', op: ['Indefinido', 'Temporal', 'Fijo discontinuo'], todo: 1 })}</div></form>${c.enviada ? RR.nota(`Oferta enviada el ${RR.fecha(c.enviada, 'dia')}. Cuando conteste que sí, márcala como aceptada.`, 'ok') : ''}`; },
  pie: (id) => `${RR.boton({ t: 'La ha aceptado', hoja: `sel-convertir:${id}` })}<button class="b p" form="sel-fe">Enviar oferta</button>`,
  montar(d, id) { const fo = d.querySelector('form'), s = sol(cand(id).vac), r = () => { d.querySelector('#sel-eur').textContent = `${RR.num(fo.v.value)} €`; const x = fo.v.value - s.coste; d.querySelector('#sel-dif').textContent = x ? `${RR.num(Math.abs(x))} € ${x > 0 ? 'por encima' : 'por debajo'} del coste autorizado (${RR.num(s.coste)} €).` : 'Igual que el coste autorizado.'; }; fo.oninput = r; r(); } });
RR.accion('sel-ofrece', (el, d) => { const c = cand(d.id); c.oferta = Number(d.v); c.enviada = RR.HOY; RR.reabre('sel-economica', d.id); RR.aviso('Oferta enviada.'); });
RR.hoja('sel-convertir', { ej: '14', titulo: 'Convertir en trabajador', texto: (id) => `${esc(nom(cand(id)))}, ${esc(sol(cand(id).vac).puesto.toLowerCase())}`, cuerpo: (id) => { const c = cand(id); return `<div class="pila" ${f('3.10')}>${c.ex ? `${RR.nota('<b>Ya tiene ficha en el grupo.</b> Coincide el documento de identidad. Úsala para no duplicar su historial.', 'ojo')}<div class="sel-ficha">${RR.avatar(c, 'g')}<div><h3>${esc(nom(c))}</h3>${RR.datos([['Código', c.ex.codigo], ['Documento', c.ex.dni], ['Estuvo', `${RR.fecha(c.ex.alta)} a ${RR.fecha(c.ex.baja)}`], ['Salió por', c.ex.motivo]])}</div></div><p class="t2">Se abre un periodo nuevo en la misma ficha. Conserva código, formación y reconocimientos.</p>` : `${RR.nota('No hay ninguna ficha con su documento ni con su nombre. Se creará una nueva y se abrirá el alta.', 'ok')}${RR.datos([['Nombre', esc(nom(c))], ['Empresa', esc(RR.empresa(sol(c.vac).emp).nombre)], ['Puesto', esc(sol(c.vac).puesto)], ['Incorporación', RR.fecha(sol(c.vac).para)]])}`}</div>`; },
  pie: (id) => (cand(id).ex ? `${RR.boton({ t: 'No es la misma persona', accion: 'sel-convierte', arg: `${id}|nueva`, c: 't' })}${RR.boton({ t: 'Usar su ficha', accion: 'sel-convierte', arg: `${id}|vieja`, c: 'p' })}` : `${RR.boton({ t: 'Cancelar', accion: 'cerrar', c: 't' })}${RR.boton({ t: 'Crear ficha y abrir el alta', accion: 'sel-convierte', arg: `${id}|nueva`, c: 'p' })}`) });
RR.accion('sel-convierte', (el, a) => { const [id, q] = a.split('|'), c = cand(id), antes = c.etapa; c.etapa = 4; RR.cierra(); RR.pinta(); RR.aviso(q === 'vieja' ? `Alta preparada sobre la ficha ${c.ex.codigo}.` : 'Ficha creada y alta abierta.', () => { c.etapa = antes; RR.pinta(); }); });
})();
