/* Hoy: entras en una empresa, ves dónde está su gente y lo que te toca decidir. */
(() => {
const { ico, esc, f } = RR;
const HOY = RR.HOY, DE = 4, A = 23, px = (h) => (Math.min(A, Math.max(DE, h)) - DE) / (A - DE) * 100;
const fuera = (p) => ['vacaciones', 'baja', 'permiso'].includes(p.estado), donde = (p) => p.hoyEn || p.centro;
/* qué escena del mundo enseña cada centro y dónde se clava su cartel (x %, y %, alto del palo). Los centros sin escena salen solo en la ficha */
const ESCENA = {
  mava2000: { 'Obra Guadalajara': ['mava2000', 61, 58, 60], 'Obra Pinto Norte': ['mava2000-norte', 52, 74, 60] }, 'soto-ecotrans': { 'Base de Pinto': ['soto-ecotrans', 44, 50, 50] }, guica: { Fábrica: ['guica', 50, 52, 40] },
  'reciclados-soto': { 'Planta de hormigón': ['reciclados-soto', 48, 56, 50] }, stam: { 'Parque de maquinaria': ['stam', 50, 66, 60] }, zentromachine: { 'Campa de Pinto': ['zentromachine', 54, 60, 50] }, orbita: { 'Oficina de Pinto': ['orbita', 50, 78, 50] },
  reverso: { 'Finca de restauración': ['reverso', 50, 60, 50] }, evorabeja: { 'Oficina de Pinto': ['evorabeja', 50, 60, 50] },
};
const viene = () => {
  const xs = [];
  RR.plantilla().forEach((p) => p.req.forEach((r) => { const n = RR.dif(HOY, r.vence); if (n >= 0 && n <= 30) xs.push([r.vence, r.r, p, '11.05 23.04']); }));
  if (RR.rol !== 'responsable') RR.bajas.forEach((b) => { const p = RR.persona(b.p); if (!RR.emp || p.emp === RR.emp) xs.push([b.parte, 'Próximo parte médico', p, '10.11']); });
  RR.plantilla().filter((p) => p.contrato === 'Temporal').slice(0, 3).forEach((p, i) => xs.push([['2026-12-31', '2027-01-15', '2027-01-20'][i], 'Fin de contrato temporal', p, '4.08']));
  RR.plantilla().slice(-2).forEach((p, i) => xs.push([['2027-01-08', '2027-01-19'][i], 'Acaba el periodo de prueba', p, '4.07']));
  return xs.sort((a, b) => (a[0] < b[0] ? -1 : 1));
};
const boton = (t, c) => (t.acc.startsWith('#') ? RR.boton({ t: t.boton, ir: t.acc, c }) : RR.boton({ t: t.boton, hoja: t.acc, c }));
/* el asunto que toca: los días que quedan en grande, de quién es y qué hacer */
const asunto = (ts, i) => {
  if (!ts.length) return `<article class="asu" ${f('23.09')}><div class="asu-r"><span style="top:26px">Miércoles 23 de diciembre</span>${RR.retrato({ img: RR.papeles[RR.rol][2] })}</div><div class="asu-x" style="padding-bottom:24px"><h2>Todo resuelto</h2><p>Cuando alguien pida algo o venza un plazo, aparecerá aquí.</p></div></article>`;
  const t = ts[i], n = RR.dif(HOY, t.vence);
  return `<article class="asu" ${f('23.09')}><div class="asu-r ${n < 0 ? 'ya' : ''}"><b class="cif">${n === 0 ? 'Hoy' : Math.abs(n)}</b><span>${n < 0 ? (n === -1 ? 'día de retraso' : 'días de retraso') : n === 0 ? 'es el último día' : n === 1 ? 'día de plazo' : 'días de plazo'}<br>${n < 0 ? 'venció' : 'vence'} el ${RR.fecha(t.vence, 'dia')}</span>${RR.retrato(t.per)}</div>
    <div class="asu-x" ${f(t.f)}><h2>${esc(t.t)}</h2><p>${esc(t.p)}</p><div class="bs">${boton(t, 'p')}${ts.length > 1 ? `<button type="button" class="b" data-ver="at:${(i + 1) % ts.length}">Siguiente</button>` : ''}</div></div>
    <div class="asu-n">${ts.length > 1 ? ts.map((x, j) => `<button type="button" data-ver="at:${j}" aria-pressed="${j === i}" aria-label="Asunto ${j + 1} de ${ts.length}: ${esc(x.t)}" data-t="${esc(x.t)}"><i></i></button>`).join('') + `<button type="button" class="enlace" data-hoja="pendientes">Ver los ${ts.length}</button>` : ''}</div></article>`;
};
const fila = (p) => { const i = Math.max(DE, p.ini), falta = p.estado === 'falta', m = p.marcas.filter(([, b]) => b === null || b > DE); return `<a href="#/personas/ficha/${p.id}" class="h-fila">${RR.avatar(p)}<span><b>${esc(RR.nom(p))}</b><small>${esc(p.puesto)}</small></span><span class="t"><i class="p" style="left:${px(i)}%;width:${px(p.fin) - px(i)}%"></i>${falta ? `<i class="m" style="left:${px(p.ini)}%;width:${px(RR.AHORA) - px(p.ini)}%"></i>` : m.map(([a, b]) => `<i style="left:${px(a)}%;width:${px(b ?? RR.AHORA) - px(a)}%"></i>`).join('')}</span><em class="${falta ? 'urge' : ''}">${falta ? 'Sin fichar' : p.marcas[0] ? RR.hora(p.marcas[0][0]) : `A las ${Math.floor(p.ini)}`}</em></a>`; };
let ultima = '';
RR.pantalla('hoy', {
  ancha: true, ver: { e: 'mava2000', c: '', at: '0' },
  pintar(ver) {
    const gente = RR.plantilla(), emps = RR.rol === 'responsable' ? [RR.empresa('mava2000')] : RR.empresas, k = RR.rol === 'responsable' ? 'mava2000' : RR.emp || ver.e, e = RR.empresa(k), g = gente.filter((p) => p.emp === k), n = g.filter(RR.dentro).length;
    const ts = RR.tareas(), i = Math.min(Number(ver.at) || 0, Math.max(0, ts.length - 1)), cs = e.centros.filter((c) => g.some((p) => donde(p) === c)), es = ESCENA[k], c = es[ver.c] ? ver.c : Object.keys(es)[0], [img, x, y, h] = es[c];
    const orden = { falta: 1, luego: 2, salio: 3 }, cuenta = (xs) => `${xs.filter(RR.dentro).length} de ${xs.length}`, en = (z) => g.filter((p) => donde(p) === z), entra = ultima !== img; ultima = img;
    const centros = cs.length > 1 ? cs.map((z) => (es[z] ? `<button type="button" data-ver="c:${z}" aria-pressed="${z === c}"><b>${z}</b><span>${cuenta(en(z))}</span></button>` : `<a href="#/jornada/fichajes"><b>${z}</b><span>${cuenta(en(z))}</span></a>`)).join('') : '';
    const van = g.filter((p) => !fuera(p)).sort((a, b) => (b.estado === 'falta') - (a.estado === 'falta') || a.ini - b.ini), faltan = gente.filter(fuera), v = viene();
    const motivos = RR.rol === 'responsable' ? [['de vacaciones', ['vacaciones']], ['no disponibles', ['baja', 'permiso']]] : [['de vacaciones', ['vacaciones']], ['de baja', ['baja']], ['con permiso', ['permiso']]];
    return `<h1 class="lector">Hoy, miércoles 23 de diciembre</h1>
    <section class="h-mundo ${entra ? 'entra' : ''}" data-mundo="${img}" style="--c:${e.c}"><img class="h-foto" src="assets/img/mundo/${img}.webp" alt="${esc(c)}, en la maqueta del grupo">
      <div class="h-pin" style="left:${x}%;top:${y}%;--h:${h}px"><a href="#/jornada/fichajes"><span class="monton">${en(c).filter(RR.dentro).slice(0, 3).map((p) => RR.avatar(p)).join('')}</span><span><b>${esc(c)}</b><small>${cuenta(en(c))} trabajando</small></span></a></div>
      <div class="emp-f" ${f('5.01 21.01')}><div class="e">${RR.logo(e, 26)}${esc(e.nombre)}</div><div class="cif">${n}<small> de ${g.length}</small></div><p>trabajando a las 10:42</p><div class="cas-p">${g.slice().sort((a, b) => RR.dentro(b) - RR.dentro(a) || (orden[a.estado] ?? 9) - (orden[b.estado] ?? 9)).map((p) => `<i class="${RR.dentro(p) ? '' : p.estado === 'falta' ? 'm' : 'l'}" data-t="${esc(`${RR.nom(p)}, ${RR.rol === 'responsable' && p.estado === 'baja' ? 'no disponible' : RR.ESTADO[p.estado][0].toLowerCase()}`)}"></i>`).join('')}</div>${centros ? `<div class="h-cen">${centros}</div>` : ''}</div>
      ${asunto(ts, i)}${RR.botonMundo()}</section>
    ${emps.length > 1 ? `<div class="h-tira" style="--n:${emps.length}">${emps.map((q) => { const w = RR.gente.filter((p) => p.emp === q.k); return `<button type="button" data-accion="ver-empresa" data-arg="${q.k}" aria-pressed="${q.k === k}" style="--c:${q.c}"><img src="assets/img/mundo/${q.k}-p.webp" alt=""><span>${esc(q.nombre)}<em>${w.filter(RR.dentro).length}/${w.length}</em></span></button>`; }).join('')}</div>` : ''}
    <div class="h-abajo" style="--c:${e.c}">
      <section class="pieza"><div class="pc"><h2>El día en ${esc(e.nombre)}</h2><a class="enlace" href="#/jornada/fichajes">Ver fichajes</a></div>${centros ? `<div class="h-cen h-cen-m">${centros}</div>` : ''}<div><div class="h-eje"><div>${[6, 9, 12, 15, 18, 21].map((z) => `<span style="left:${px(z)}%">${z}</span>`).join('')}</div></div>${van.slice(0, 9).map(fila).join('')}</div></section>
      <div class="pila" style="--g:44px"><section class="pieza" ${f('6.03')}><div class="pc"><h2>Quién falta hoy</h2><a class="enlace" href="#/jornada/ausencias">Ver calendario</a></div>${faltan.length ? `<div class="falta-g">${faltan.map((p) => `<a href="#/personas/ficha/${p.id}" data-t="${esc(`${RR.nom(p)}, ${RR.rol === 'responsable' && p.estado !== 'vacaciones' ? 'no disponible' : RR.ESTADO[p.estado][0].toLowerCase()}`)}" aria-label="${esc(RR.nom(p))}">${RR.retrato(p)}</a>`).join('')}</div><div class="falta-n">${motivos.map(([t, xs]) => [t, faltan.filter((p) => xs.includes(p.estado)).length]).filter(([, m]) => m).map(([t, m]) => `<span><b class="cif" style="color:var(--tinta)">${m}</b>${t}</span>`).join('')}</div>` : '<p class="t2">Hoy no falta nadie.</p>'}</section>
      <section class="pieza"><h2>Lo próximo que vence</h2><div class="vn">${v.slice(0, 4).map(([d, t, p, id]) => `<a href="#/personas/ficha/${p.id}" ${f(id)}><b class="cif">${Number(d.slice(8))}<small>${RR.MES[Number(d.slice(5, 7)) - 1]}</small></b><span><b>${esc(t)}</b><small>${esc(RR.nom(p))}, ${esc(RR.empresa(p.emp).nombre)}</small></span>${RR.avatar(p)}</a>`).join('') || '<p class="t2">Nada en los próximos 30 días.</p>'}</div></section></div>
      <section class="pieza todo" ${f('23.04')}><div class="pc"><h2>De quién vence algo en 30 días</h2><span class="t2">${RR.plural(v.length, 'vencimiento', 'vencimientos')}</span></div><div class="h-vence">${Array.from({ length: 31 }, (_, j) => RR.mas(HOY, j)).map((d) => `<div class="${RR.laborable(d) ? '' : 'nl'} ${d === HOY ? 'hoy' : ''}">${v.filter((q) => q[0] === d).map(([, t, p, id]) => `<a href="#/personas/ficha/${p.id}" ${f(id)} data-t="${esc(`${t} · ${RR.nom(p)}`)}" aria-label="${esc(`${t}, ${RR.nom(p)}`)}">${RR.avatar(p)}</a>`).join('')}<span><b>${Number(d.slice(8))}</b>${'DLMXJVS'[RR.dsem(d)]}</span></div>`).join('')}</div></section>
    </div>`;
  },
});
RR.accion('ver-empresa', (el, k) => { const x = document.querySelector('.h-tira').scrollLeft; RR.pantallas.hoy.ver.e = k; RR.pantallas.hoy.ver.c = ''; if (RR.emp) RR.emp = k; RR.pinta(); document.querySelector('.h-tira').scrollLeft = x; });
RR.hoja('pendientes', { titulo: 'Te toca decidir', texto: 'Lo que vence antes va primero.', cuerpo: () => `<div class="vn">${RR.tareas().map((t) => `<div style="grid-template-columns:58px minmax(0,1fr) auto" ${f(t.f)}><b class="cif">${Number(t.vence.slice(8))}<small>${RR.MES[Number(t.vence.slice(5, 7)) - 1]}</small></b><span><b>${esc(t.t)}</b></span>${boton(t, 's')}</div>`).join('') || '<p>No te queda nada pendiente.</p>'}</div>` });
})();
