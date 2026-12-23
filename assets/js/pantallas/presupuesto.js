/* Presupuesto de plantilla (módulo 22): el coste de cada mes de 2027, el aprobado en columnas y la variante en línea. */
(() => {
const { esc, f, ico } = RR;
const EMPRESA = 1.32, M = RR.MES.map((x) => x.slice(0, 3));
/* coste de empresa de un mes (m de 0 a 11): 14 pagas, con las extra en junio y diciembre */
const mensual = (bruto, m) => bruto / 14 * (m === 5 || m === 11 ? 2 : 1) * EMPRESA;
const JUB = [[17, 5], [40, 8], [54, 10]], FINES = [[11, 0], [18, 3], [25, 4], [32, 2], [39, 3], [51, 2]];
const VAC = [{ id: 1, puesto: 'Conductor de bañera', emp: 'soto-ecotrans', bruto: 27600, mes: 2, estado: 'pendiente', p: 'El contrato de transporte de la obra de Mava necesita un camión más.' }, { id: 2, puesto: 'Técnica de laboratorio', emp: 'guica', bruto: 30500, mes: 1, estado: 'pendiente', p: 'El laboratorio tiene dos personas y no cubre las ausencias.' }];
const vacio = () => ({ sub: 2, subMes: 0, altas: [], bajas: [], jub: [], fines: [] });
const copia = (h) => JSON.parse(JSON.stringify(h));
const ESC = [{ id: 'ap', n: 'Aprobado', v: 3, fecha: '2026-12-02', quien: 'Dirección', cerrado: true, h: vacio() }];
let sel = 'ap';
const escenario = () => ESC.find((e) => e.id === sel) || ESC[0];
const APROBADO = ESC[0];
const gente = () => RR.gente.filter((p) => !RR.emp || p.emp === RR.emp);
/* devuelve {base:[12] plantilla actual, nuevo:[12] contrataciones, total:[12], personas:[12]} */
const calcula = (h) => {
  const out = { base: [], nuevo: [], total: [], personas: [], emp: [] };
  for (let m = 0; m < 12; m++) {
    const sube = m >= h.subMes ? 1 + h.sub / 100 : 1;
    const fuera = new Set([...h.bajas, ...h.jub, ...h.fines].filter((x) => x.mes <= m).map((x) => x.p));
    const quedan = gente().filter((p) => !fuera.has(p.id));
    const base = quedan.reduce((s, p) => s + mensual(p.bruto * p.jornada / 100, m) * sube, 0);
    const altas = h.altas.filter((a) => a.mes <= m && (!RR.emp || a.emp === RR.emp));
    const nuevo = altas.reduce((s, a) => s + mensual(a.bruto, m) * sube, 0);
    out.emp.push(RR.empresas.map((x) => [x, quedan.filter((p) => p.emp === x.k).reduce((s, p) => s + mensual(p.bruto * p.jornada / 100, m) * sube, 0)]).filter((x) => x[1])); out.base.push(base); out.nuevo.push(nuevo); out.total.push(base + nuevo); out.personas.push(quedan.length + altas.length);
  }
  return out;
};
const suma = (xs) => xs.reduce((a, b) => a + b, 0);
const miles = (n) => RR.num(n / 1000, 0);
/* cambiar una hipótesis nunca toca el aprobado: se abre una variante */
const toca = (fn) => {
  let e = escenario(), creada = false;
  if (e.cerrado) { const n = ESC.length; e = { id: `v${n}`, n: `Variante ${n}`, v: 1, fecha: RR.HOY, quien: RR.papeles[RR.rol][1], h: copia(e.h) }; ESC.push(e); sel = e.id; creada = true; }
  const antes = copia(e.h); fn(e.h); RR.pinta();
  RR.aviso(creada ? `El aprobado no se toca. He abierto «${e.n}» con tu cambio.` : `Recalculado en «${e.n}».`, () => { if (creada) { ESC.splice(ESC.indexOf(e), 1); sel = 'ap'; } else e.h = antes; RR.pinta(); });
};

const grafica = () => {
  const a = calcula(APROBADO.h), e = escenario(), v = calcula(e.h), max = Math.max(...a.total, ...v.total) * 1.08;
  const dif = suma(v.total) - suma(a.total);
  const Y = (n) => 100 - n / max * 100;
  return `${e.cerrado ? '' : `<div class="pre-cifras"><div><small>${esc(e.n)}</small><b class="fino">${miles(suma(v.total))} mil €</b></div><div><small>Diferencia</small><b class="fino ${dif > 0 ? 'urge' : 'bien'}">${dif >= 0 ? '+' : '−'}${miles(Math.abs(dif))} mil €</b></div></div>`}
  <div class="desliza"><div class="pre-g" ${f('22.02')}><div class="pre-zona">${M.map((m, i) => `<div class="pre-col" data-t="${RR.MES[i]}: aprobado ${RR.eur(a.total[i], 0)}${e.cerrado ? '' : `, variante ${RR.eur(v.total[i], 0)}`} · ${v.personas[i]} personas"><i class="nuevo" style="height:${(v.nuevo[i] - a.nuevo[i] > 0 ? v.nuevo[i] - a.nuevo[i] : 0) / max * 100}%"></i><span class="base" style="height:${a.total[i] / max * 100}%;--k:${i}">${a.emp[i].map(([x, n]) => `<i style="flex:${n.toFixed(0)};background:${x.c}"></i>`).join('')}</span></div>`).join('')}
  ${e.cerrado ? '' : `<svg viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true"><path d="${v.total.map((n, i) => `${i ? 'L' : 'M'}${i * 100 + 12} ${Y(n).toFixed(2)}L${i * 100 + 88} ${Y(n).toFixed(2)}`).join('')}" /></svg>`}</div>
  <div class="pre-eje">${M.map((m, i) => `<span><b>${miles(v.total[i])}</b>${m}<small>${v.personas[i]} p.</small></span>`).join('')}</div></div></div>
  <div class="fila entre salta">${RR.leyenda([...a.emp[0].map(([x]) => [x.nombre, x.c]), ...(e.cerrado ? [] : [['Contratación nueva', 'var(--dato-4)'], ['Total de la variante', 'var(--tinta)']])])}<span class="suave">Miles de euros de coste de empresa (bruto × 1,32). Junio y diciembre llevan paga extra.</span></div>`;
};
const nombre = (p) => esc(RR.nom(p));
const hipotesis = () => {
  const e = escenario(), h = e.h;
  const fila = (t, p, i, k) => `<li><span class="li-t"><b>${t}</b><small>${p}</small></span>${RR.boton({ t: 'Quitar', accion: 'pre-quita', arg: `${k}|${i}`, c: 's t' })}</li>`;
  const anadidas = [...h.altas.map((a, i) => fila(`Entra: ${esc(a.puesto)}`, `${esc(RR.empresa(a.emp).nombre)}, desde ${RR.MES[a.mes]}`, i, 'altas')), ...h.bajas.map((x, i) => fila(`Sale: ${nombre(x.p)}`, `Desde ${RR.MES[x.mes]}`, i, 'bajas'))];
  return `<div class="pre-hip">
    <div ${f('22.03 22.04')}><h3>Contrataciones y bajas</h3><ul class="lista">${anadidas.join('') || '<li><span class="suave">Ninguna en este escenario.</span></li>'}</ul><div class="bs">${RR.boton({ t: 'Añadir contratación', hoja: 'pre-alta', c: 's', ico: 'mas' })}${RR.boton({ t: 'Añadir baja', hoja: 'pre-baja', c: 's', ico: 'salir' })}</div></div>
    <div ${f('22.05')}><h3>Subida de convenio</h3><label class="des-peso pre-sub"><span>Sobre el salario actual</span><b class="num">${RR.num(h.sub, 1)} %</b><input type="range" min="0" max="6" step="0.5" value="${h.sub}" data-pre="sub" aria-label="Subida de convenio"></label>${RR.campo({ t: 'Desde', n: 'subMes', v: h.subMes, op: RR.MES.map((m, i) => [i, m]), extra: 'data-pre="subMes"' })}</div>
    <div ${f('22.06')}><h3>Jubilaciones previstas <span class="suave">estimadas</span></h3>${JUB.filter(([p]) => !RR.emp || RR.persona(p).emp === RR.emp).map(([p, mes]) => `<label class="marca"><input type="checkbox" data-pre="jub" data-p="${p}" data-m="${mes}" ${h.jub.some((x) => x.p === p) ? 'checked' : ''}>${nombre(p)}, en ${RR.MES[mes]}</label>`).join('') || '<p class="suave">Ninguna en esta sociedad.</p>'}</div>
    <div ${f('22.07')}><h3>Contratos temporales que terminan</h3><p class="suave">Marcado: no se renueva.</p>${FINES.filter(([p]) => !RR.emp || RR.persona(p).emp === RR.emp).map(([p, mes]) => `<label class="marca"><input type="checkbox" data-pre="fines" data-p="${p}" data-m="${mes}" ${h.fines.some((x) => x.p === p) ? 'checked' : ''}>${nombre(p)}, acaba en ${RR.MES[mes]}</label>`).join('') || '<p class="suave">Ninguno en esta sociedad.</p>'}</div>
  </div>`;
};
const OBRAS = [['Guadalajara, fase 2', [14, 14, 16, 16, 18, 18, 17, 14, 12, 10, 8, 8]], ['Pinto Norte', [10, 10, 10, 9, 9, 8, 8, 8, 8, 6, 4, 4]], ['Nave de Getafe (contratada)', [0, 0, 0, 2, 4, 6, 8, 10, 10, 10, 10, 8]], ['Colegio en Parla (oferta)', [0, 0, 0, 0, 0, 0, 0, 0, 4, 6, 6, 6]]];
const flota = [{ t: 'Bañeras', n: 4, c: 1.1 }, { t: 'Portacontenedores', n: 4, c: 1.1 }, { t: 'Góndolas', n: 2, c: 1 }];
const TIPOF = { Bañeras: ['soto-ecotrans', 'Conductor de bañera'], Portacontenedores: ['soto-ecotrans', 'Conductor de portacontenedores'], Góndolas: ['stam', 'Conductor de góndola'] };
const UMBRAL = [{ k: 'horm', a: 'Planta de hormigón', emp: 'reciclados-soto', u: 'm³ al mes', margen: 14.5, prod: 1600 }, { k: 'trans', a: 'Transporte de obra', emp: 'soto-ecotrans', u: 'viajes al mes', margen: 92, prod: '' }];
let horas = 176;
const cobertura = () => {
  const c = mensual(27600, 0) + 180, hx = horas * 27600 / 1750 * 1.25 * EMPRESA, sub = horas * 29, personas = Math.ceil(horas * 10 / 80);
  const xs = [['Contratar a una persona', Math.ceil(horas / 160) * c, `${RR.plural(Math.ceil(horas / 160), 'persona', 'personas')}, todo el año aunque baje el trabajo`], ['Horas extra', hx, `Con el tope de 80 al año harían falta ${personas} personas dispuestas`], ['Subcontratar', sub, '29 € la hora de camión con conductor, sin compromiso']], max = Math.max(...xs.map((x) => x[1])), min = Math.min(...xs.map((x) => x[1]));
  return xs.map(([t, n, p]) => `<div class="pre-cob"><div class="fila entre"><b>${t}</b><span class="num"><b>${RR.num(n)} €</b> al mes</span></div>${RR.med(n / max * 100, n === min ? 'var(--acento)' : 'var(--dato-gris)')}<small class="suave">${p}</small></div>`).join('');
};
const umbralDe = (u) => { const coste = RR.gente.filter((p) => p.emp === u.emp).reduce((s, p) => s + mensual(p.bruto * p.jornada / 100, 0), 0), falta = Math.ceil(coste / u.margen); if (u.prod === '' || u.prod == null) return `<div class="pre-um pend">${RR.sello('Pendiente', 'ojo')}<p>Falta la productividad. Sin ese dato no se calcula el umbral.</p></div>`; const max = Math.max(falta, u.prod) * 1.15; return `<div class="pre-um"><div class="pre-regla"><i style="width:${u.prod / max * 100}%" class="${u.prod >= falta ? '' : 'mal'}"></i><em style="left:${falta / max * 100}%"></em></div><p>Para pagar la plantilla hacen falta <b class="num">${RR.num(falta)} ${u.u}</b>. Se hacen ${RR.num(u.prod)}: ${u.prod >= falta ? `sobra un ${RR.num((u.prod / falta - 1) * 100)} %` : `<span class="urge">faltan ${RR.num(falta - u.prod)}</span>`}.</p></div>`; };

const VER = {
  coste() {
    const e = escenario(), dir = RR.rol === 'direccion';
    return `
    <section class="pieza" ${f('22.01')}><div class="pc"><h2>Coste de plantilla de 2027</h2><div class="bs"><div class="filtros" role="group" aria-label="Escenario" ${f('22.09')}>${ESC.map((x) => `<button type="button" class="chip" data-accion="pre-escenario" data-arg="${x.id}" aria-pressed="${x.id === e.id}">${x.cerrado ? ico('candado') : ''}${esc(x.n)}, versión ${x.v}</button>`).join('')}</div>${e.cerrado ? `<span class="t2">Dirección lo aprobó el ${RR.fecha(e.fecha, 'dia')}</span>` : `${RR.sello('Borrador', 'ojo')}${RR.boton({ t: 'Guardar versión', accion: 'pre-version', c: 's', f: '22.09' })}${dir ? RR.boton({ t: 'Aprobar', accion: 'pre-aprueba', c: 's' }) : ''}`}</div></div>${grafica()}</section>
    <div class="rejilla"><section class="pieza" style="--s:7"><div class="pc"><h2>Hipótesis</h2><p>${e.cerrado ? 'Si cambias algo, se abre una variante. Lo aprobado se queda como está.' : `Estás cambiando «${esc(e.n)}».`}</p></div>${hipotesis()}</section>
    <div class="pila" style="--s:5;--m:12;--g:14px"><section class="pieza" ${f('1.14')}><div class="pc"><h2>Puestos y vacantes por autorizar</h2><p>Autoriza Dirección. Coste estimado desde el mes previsto hasta diciembre.</p></div>${VAC.filter((v) => !RR.emp || v.emp === RR.emp).map((v) => { const coste = suma(Array.from({ length: 12 }, (_, m) => (m >= v.mes ? mensual(v.bruto, m) * 1.02 : 0))), dentro = e.h.altas.some((a) => a.vac === v.id); return `<article class="pre-vac"><div class="fila">${RR.marcaEmp(v.emp)}<span class="li-t"><b>${v.puesto}</b><small>${esc(RR.empresa(v.emp).nombre)}, desde ${RR.MES[v.mes]}</small></span><b class="num">${miles(coste)} mil €</b></div><div class="pre-anyo" aria-hidden="true">${M.map((m, i) => `<i class="${i >= v.mes ? 'si' : ''}"></i>`).join('')}</div><p class="t2">${v.p}</p><div class="bs">${v.estado === 'ok' ? RR.sello('Autorizada', 'ok', 'bien') : dir ? RR.boton({ t: 'Autorizar', accion: 'pre-autoriza', arg: v.id, c: 's p' }) : RR.sello('Pendiente de Dirección', 'ojo')}${dentro ? RR.sello('Incluida en el escenario') : RR.boton({ t: 'Incluir en el cálculo', accion: 'pre-incluye', arg: v.id, c: 's' })}</div></article>`; }).join('') || '<p class="suave">No hay vacantes en esta sociedad.</p>'}</section>
    <section class="pieza"><div class="pc"><h2>De dónde sale</h2></div>${RR.lista([{ pre: RR.sello('Real', 'ok'), t: 'Salarios y nóminas hasta el 30 de noviembre', p: 'Exportación de A3. Corte: 30 nov 2026.' }, { pre: RR.sello('Estimado', 'ojo'), t: 'Diciembre de 2026 y todo 2027', p: 'Plantilla a 23 dic 2026 más las hipótesis de cada escenario.' }, { pre: RR.sello('Estimado', 'ojo'), t: 'Subida de convenio', p: 'Los convenios de 2027 no están publicados. Se usa un 2 % de ejemplo.' }])}</section></div></div>`;
  },
  trabajo() {
    const obra = gente().filter((p) => p.area === 'Obra').length, tot = M.map((_, i) => OBRAS.reduce((s, o) => s + o[1][i], 0)), max = Math.max(...tot, obra);
    return `<section class="pieza sin" ${f('22.10')}><div class="pc"><h2>Gente que pide la cartera de obra</h2><p>Personas por obra y mes, estimadas en el plan de cada obra a 1 dic 2026. Hoy hay ${obra} de obra.</p></div><div class="desliza"><table class="pre-obra"><thead><tr><th>Obra</th>${M.map((m) => `<th>${m}</th>`).join('')}</tr></thead><tbody>${OBRAS.map(([o, xs]) => `<tr><th>${o}</th>${xs.map((n) => `<td style="--v:${n / 18}">${n || ''}</td>`).join('')}</tr>`).join('')}<tr class="tot"><th>Falta o sobra</th>${tot.map((n) => `<td class="${n > obra ? 'mal' : ''}"><b>${obra - n > 0 ? '+' : ''}${obra - n}</b></td>`).join('')}</tr></tbody></table></div></section>
    <section class="pieza" ${f('22.08')}><div class="pc"><h2>Cómo cubrir el trabajo que falta</h2><p>Importes de ejemplo para un refuerzo de transporte a partir de marzo.</p></div><label class="des-peso"><span>Horas de más al mes</span><b class="num" data-h>${horas} h</b><input type="range" min="20" max="520" step="4" value="${horas}" data-pre="horas" aria-label="Horas de más al mes"></label><div class="pre-cobs">${cobertura()}</div></section>`;
  },
  flota() {
    return `<section class="pieza" ${f('22.11')}><div class="pc"><h2>Conductores que pide la flota en uso</h2><p>Cada hueco es un puesto de conductor. Cambia cuántos hacen falta por camión, contando vacaciones y bajas.</p></div>${flota.filter((x) => !RR.emp || TIPOF[x.t][0] === RR.emp).map((x, i) => { const hay = RR.gente.filter((p) => p.puesto === TIPOF[x.t][1]).length, pide = Math.ceil(x.n * x.c); return `<div class="pre-flota"><div><b>${x.t}</b><small>${x.n} en servicio</small></div>${RR.campo({ t: 'Por camión', n: 'c', tipo: 'number', v: x.c, extra: `min="0.5" max="3" step="0.1" data-pre="flota" data-i="${flota.indexOf(x)}"` })}<div class="pre-asientos">${Array.from({ length: Math.max(hay, pide) }, (_, k) => `<i class="${k < Math.min(hay, pide) ? 'si' : k < pide ? 'falta' : 'sobra'}"></i>`).join('')}</div>${pide > hay ? RR.sello(`Faltan ${pide - hay}`, 'mal') : RR.sello(pide === hay ? 'Justos' : `Sobran ${hay - pide}`, 'ok')}</div>`; }).join('') || '<p class="suave">Esta sociedad no tiene flota.</p>'}</section>
    <section class="pieza" ${f('22.12')}><div class="pc"><h2>Umbral de rentabilidad</h2><p>Cuánto hay que producir para cubrir el coste de la plantilla. El margen por unidad es un ejemplo.</p></div>${UMBRAL.map((u, i) => `<div class="pre-umbral"><div class="fila entre salta"><h3>${u.a}</h3>${RR.campo({ t: `Productividad, ${u.u}`, n: 'prod', tipo: 'number', v: u.prod, req: false, ej: 'Sin informar', extra: `min="0" data-pre="prod" data-i="${i}"` })}</div>${umbralDe(u)}</div>`).join('')}</section>`;
  },
};
RR.pantalla('informes/presupuesto', {
  ver: { vista: 'coste' },
  pintar: (v) => `${RR.cab('Presupuesto de plantilla', 'Todo 2027 es una estimación: lo único real llega hasta el 30 de noviembre de 2026.', RR.boton({ t: 'Simular una contratación', hoja: 'pre-alta', c: 'p', ico: 'mas' }), { n: miles(suma(calcula(APROBADO.h).total)), u: 'mil euros aprobados para 2027' })}<div>${RR.seg('vista', [['coste', 'Coste de 2027'], ['trabajo', 'Cobertura y obra'], ['flota', 'Flota y rentabilidad']], v.vista)}</div>${VER[v.vista]()}`,
  montar(main) {
    main.querySelectorAll('[data-pre]').forEach((el) => {
      const k = el.dataset.pre;
      if (k === 'sub') el.oninput = () => { el.parentElement.querySelector('b').textContent = `${RR.num(el.value, 1)} %`; };
      if (k === 'horas') { el.oninput = () => { horas = Number(el.value); main.querySelector('[data-h]').textContent = `${horas} h`; main.querySelector('.pre-cobs').innerHTML = cobertura(); }; return; }
      el.onchange = () => {
        if (k === 'sub') toca((h) => { h.sub = Number(el.value); });
        else if (k === 'subMes') toca((h) => { h.subMes = Number(el.value); });
        else if (k === 'jub' || k === 'fines') toca((h) => { const p = Number(el.dataset.p); h[k] = h[k].filter((x) => x.p !== p); if (el.checked) h[k].push({ p, mes: Number(el.dataset.m) }); });
        else if (k === 'flota') { flota[el.dataset.i].c = Number(el.value) || 1; RR.pinta(); }
        else if (k === 'prod') { UMBRAL[el.dataset.i].prod = el.value === '' ? '' : Number(el.value); RR.pinta(); }
      };
    });
  },
});
const aCoste = () => { RR.pantallas['informes/presupuesto'].ver.vista = 'coste'; };
RR.accion('pre-escenario', (el, id) => { sel = id; RR.pinta(); });
RR.hoja('pre-alta', { titulo: 'Simular una contratación', texto: 'Solo cuesta a partir del mes en que entra.', cuerpo: () => `<form class="form" id="pre-fa" data-guardar="pre-alta" ${f('22.03')}>${RR.campo({ t: 'Puesto', n: 'pu', v: 'soto-ecotrans|Conductor de bañera', todo: 1, op: [...new Map(RR.gente.map((p) => [`${p.emp}|${p.puesto}`, `${p.puesto}, ${RR.empresa(p.emp).nombre}`])).entries()] })}${RR.campo({ t: 'Entra en', n: 'mes', v: 2, op: RR.MES.map((m, i) => [i, `${m} de 2027`]) })}${RR.campo({ t: 'Bruto anual', n: 'b', tipo: 'number', v: 27600, extra: 'min="15000" step="100"' })}</form>`, pie: () => RR.okForm('pre-fa', 'Añadir al escenario') });
RR.accion('pre-alta', (el, d) => { const [emp, puesto] = d.pu.split('|'); RR.cierra(); aCoste(); toca((h) => h.altas.push({ emp, puesto, mes: Number(d.mes), bruto: Number(d.b) })); });
RR.hoja('pre-baja', { titulo: 'Simular una baja', texto: 'Deja de costar a partir del mes que elijas.', cuerpo: () => `<form class="form" id="pre-fb" data-guardar="pre-baja" ${f('22.04')}>${RR.campo({ t: 'Persona', n: 'p', todo: 1, op: gente().map((p) => [p.id, `${RR.nom(p)}, ${p.puesto}`]) })}${RR.campo({ t: 'Desde', n: 'mes', v: 3, todo: 1, op: RR.MES.map((m, i) => [i, `${m} de 2027`]) })}</form>`, pie: () => RR.okForm('pre-fb', 'Añadir al escenario') });
RR.accion('pre-baja', (el, d) => { RR.cierra(); aCoste(); toca((h) => h.bajas.push({ p: Number(d.p), mes: Number(d.mes) })); });
RR.accion('pre-quita', (el, a) => { const [k, i] = a.split('|'); toca((h) => h[k].splice(Number(i), 1)); });
RR.accion('pre-incluye', (el, id) => { const v = VAC.find((x) => x.id === Number(id)); toca((h) => h.altas.push({ emp: v.emp, puesto: v.puesto, mes: v.mes, bruto: v.bruto, vac: v.id })); });
RR.accion('pre-autoriza', (el, id) => { const v = VAC.find((x) => x.id === Number(id)); v.estado = 'ok'; if (VAC.every((x) => x.estado === 'ok')) RR.hecha('t9'); RR.pinta(); RR.aviso(`${v.puesto} autorizada. RRHH ya puede abrir la selección.`, () => { v.estado = 'pendiente'; RR.hecha('t9', false); RR.pinta(); }); });
RR.accion('pre-version', () => { const e = escenario(); e.guardadas = [...(e.guardadas || []), { v: e.v, h: copia(e.h) }]; e.v++; RR.pinta(); RR.aviso(`Guardada. «${e.n}» sigue en la versión ${e.v}; la ${e.v - 1} se conserva.`, () => { e.guardadas.pop(); e.v--; RR.pinta(); }); });
RR.accion('pre-aprueba', () => { const e = escenario(), antes = { ...APROBADO }; Object.assign(APROBADO, { h: copia(e.h), v: APROBADO.v + 1, fecha: RR.HOY }); sel = 'ap'; RR.pinta(); RR.aviso(`Aprobado como versión ${APROBADO.v}. La anterior queda archivada.`, () => { Object.assign(APROBADO, antes); sel = e.id; RR.pinta(); }); });
})();
