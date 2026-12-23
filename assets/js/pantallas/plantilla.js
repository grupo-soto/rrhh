/* Plantilla: la foto de familia. Los filtros dejan en sombra a quien no cumple; al pulsar a alguien, se ve en grande. */
(() => {
const { esc, f } = RR;
/* cuánto ocupa cada empresa en la foto, en doceavos */
const ANCHO = { mava2000: 7, 'soto-ecotrans': 5, guica: 5, 'reciclados-soto': 4, stam: 3, zentromachine: 3, orbita: 3, reverso: 3, evorabeja: 3 };
const EST = [['', 'Todos'], ['vacaciones', 'De vacaciones'], ['baja', 'De baja'], ['incompleto', 'Les falta algo']];
const pasa = (p, v) => (!v.area || p.area === v.area) && (!v.estado || (v.estado === 'incompleto' ? RR.completo(p) < 100 : v.estado === 'trabaja' ? RR.dentro(p) : p.estado === v.estado));
const requisitos = (p) => { const c = RR.completo(p); return `<span class="req4" ${f('2.21')} data-t="${esc(p.req.map((r) => `${r.r}: ${RR.dif(RR.HOY, r.vence) < 0 ? 'caducado' : 'hasta ' + RR.fecha(r.vence)}`).join(' · '))}">${p.req.map((r) => `<i class="${RR.reqEstado(r.vence)}"></i>`).join('')}<b class="num ${c < 100 ? 'urge' : ''}">${c} %</b></span>`; };
const estado = (p) => (RR.rol === 'responsable' && p.estado === 'baja' ? 'No disponible' : RR.ESTADO[p.estado][0]);
/* quien esté elegido, en grande */
const elegida = (p) => { const e = RR.empresa(p.emp), mal = p.req.filter((r) => RR.reqEstado(r.vence) === 'mal'); return `<div class="fam-r" style="--c:${e.c}"><span class="e">${RR.logo(e, 24)}${esc(e.nombre)}</span>${RR.retrato(p)}</div><div class="fam-x"><div><h2>${esc(RR.nom(p))}</h2><p>${esc(p.puesto)}, ${esc(p.centro)}${p.hoyEn ? `. Hoy está en la ${esc(p.hoyEn.replace('Oficina', 'oficina'))}` : ''}</p></div>${RR.datos([['Hoy', `<span class="hoy-h">${estado(p)}${RR.dentro(p) ? ` desde las ${RR.hora(p.marcas[0][0])}` : ''}</span>`], ['Contrato', `${esc(p.contrato)}${p.jornada < 100 ? `, ${p.jornada} %` : ''}`], ['En el grupo desde', RR.fecha(RR.trayectoria(p)[0]?.de || p.alta)], ['Requisitos vigentes', requisitos(p)]])}${mal.length ? `<p class="urge">Le ha caducado: ${esc(mal.map((r) => r.r).join(' y '))}.</p>` : ''}<div class="bs">${RR.boton({ t: 'Abrir su ficha', ir: `#/personas/ficha/${p.id}`, c: 'p' })}</div></div>`; };
/* sin filtro, la sombra dice quién no está trabajando a esta hora */
const enLuz = (p, v) => (v.area || v.estado ? pasa(p, v) : RR.dentro(p));
const persona = (p, v, sel, nombre) => `<button type="button" class="pe ${enLuz(p, v) ? '' : 'no'} ${RR.apto(p) === 'mal' ? 'av1' : ''}" data-accion="elige-per" data-arg="${p.id}" aria-pressed="${p.id === sel.id}" aria-label="${esc(RR.nom(p))}" data-t="${esc(`${RR.nom(p)}, ${p.puesto.toLowerCase()}. ${estado(p)}`)}">${RR.retrato(p)}${nombre ? `<b>${esc(p.nombre)} ${esc(p.ap.split(' ')[0])}</b>` : ''}</button>`;
/* el día: quién estaba a cada hora (lo fichado) y quién estará (su horario) */
const H0 = 5, H1 = 23, aLas = (p, h) => (h <= RR.AHORA + .01 ? p.marcas.some(([a, b]) => a <= h && (b ?? 99) > h) : ['vacaciones', 'baja', 'permiso', 'falta'].includes(p.estado) || (p.estado === 'salio' && p.ini < 20) ? false : h >= p.ini && h < p.fin);
const elDia = (g) => { const hs = Array.from({ length: (H1 - H0) * 4 }, (_, i) => H0 + i / 4 + .1), n = hs.map((h) => g.filter((p) => aLas(p, h)).length), mx = Math.max(...n, 1); return `<div class="dia-r"><button type="button" class="b s" data-accion="dia-anda">${RR.ico('sigue')}Ver el día</button><div class="dia-g"><div class="dia-c" aria-hidden="true">${n.map((x, i) => `<i class="${hs[i] <= RR.AHORA ? 'ya' : ''}" style="--n:${(x / mx * 100).toFixed(1)}"></i>`).join('')}</div><div class="dia-t" aria-hidden="true">${[8, 12, 16, 20].map((h) => `<span style="left:${(h - H0) / (H1 - H0) * 100}%">${h}</span>`).join('')}</div><input type="range" min="${H0}" max="${H1}" step=".1" value="${RR.AHORA}" aria-label="Hora del día"></div><b class="cif dia-h">10:42<small>ahora</small></b></div>`; };
const ponHora = (main, h, salta) => { const g = RR.plantilla(), ahora = Math.abs(h - RR.AHORA) < .05, t = RR.hora(h), fut = h > RR.AHORA + .05; let n = 0;
  main.querySelectorAll('.pe').forEach((b) => { const si = aLas(RR.persona(b.dataset.arg), h); if (si) n++; if (si && salta && b.classList.contains('no')) b.animate([{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }], { duration: 380, easing: 'cubic-bezier(.3,.7,.4,1)' }); b.classList.toggle('no', !si); });
  main.querySelectorAll('.gru').forEach((s) => { const e = s.querySelector('em'), x = s.querySelectorAll('.pe'); if (e) e.textContent = `${[...x].filter((b) => !b.classList.contains('no')).length} de ${x.length}`; });
  main.querySelectorAll('.dia-c i').forEach((c, i) => c.classList.toggle('ya', H0 + i / 4 + .1 <= h)); const r = main.querySelector('.dia-g input'), d = main.querySelector('.dia-h'), f = main.querySelector('.dia-f'); if (r) { r.value = h; r.setAttribute('aria-valuetext', `${t}, ${n} trabajando`); } if (d) d.innerHTML = `${t}<small>${ahora ? 'ahora' : fut ? 'previsto' : 'esta mañana'}</small>`; if (f) f.textContent = ahora ? `Ahora trabajan ${n} de ${g.length}; los demás salen en sombra.` : fut ? `A las ${t} trabajarán ${n}, según su horario.` : `A las ${t} trabajaban ${n}.`;
  /* el panel de la izquierda sigue la misma hora */
  const q = main.querySelector('.pe[aria-pressed="true"]'), hh = main.querySelector('.fam-p .hoy-h'); if (q && hh) { hh.dataset.ya ??= hh.textContent; const p = RR.persona(q.dataset.arg), si = aLas(p, h), va = p.marcas.length || h > RR.AHORA; hh.textContent = ahora || ['vacaciones', 'baja', 'permiso', 'falta'].includes(p.estado) ? hh.dataset.ya : si ? `${fut ? 'Trabajará' : 'Trabajando'} a las ${t}` : va && h < (p.marcas[0]?.[0] ?? p.ini) ? 'Aún no ha entrado' : h >= p.fin ? 'Ya ha salido' : 'En la pausa'; } };
let andando = 0;
const anda = (main, de, a, dura) => { const yo = ++andando; let t0; const paso = (t) => { if (yo !== andando || !main.querySelector('.dia-r')) return; t0 ??= t; const u = Math.min(1, (t - t0) / dura); ponHora(main, u < 1 ? de + (a - de) * u : a, true); if (u < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); };
RR.accion('dia-anda', () => anda(document.getElementById('vista'), H0, H1, 7000));
RR.pantalla('personas/plantilla', {
  ancha: true, ver: { estado: '', area: '', vista: 'foto', p: '4' },
  pintar(v) {
    const todos = RR.plantilla(), areas = [...new Set(todos.map((p) => p.area))].sort(), xs = todos.filter((p) => pasa(p, v)), hay = v.area || v.estado, sel = todos.find((p) => p.id === Number(v.p)) || xs[0] || todos[0];
    const grupos = RR.empresas.map((e) => [e, todos.filter((p) => p.emp === e.k)]).filter(([, g]) => g.length), una = grupos.length === 1;
    const frase = RR.rol === 'responsable' ? 'en tu equipo de la obra de Guadalajara' : RR.emp ? `en ${esc(RR.empresa(RR.emp).nombre)}` : 'en nueve sociedades';
    const cabeza = `<div class="h"><b class="cif">${xs.length}</b><div><h1>${xs.length === 1 ? 'persona' : 'personas'} ${hay ? `de ${todos.length}` : ''}</h1><p>${frase}${hay || v.vista === 'lista' ? '' : '. <span class="dia-f"></span>'}</p></div><div class="bs">${RR.seg('vista', [['foto', 'Foto'], ['lista', 'Lista']], v.vista)}${RR.rol === 'rrhh' ? RR.boton({ t: 'Exportar', hoja: 'exportar:plantilla', ico: 'bajar', c: 'solo-ancho', f: '25.17 26.13' }) + RR.boton({ t: 'Nueva alta', hoja: 'alta-nueva', ico: 'mas', c: v.vista === 'lista' ? 'p' : '' }) : ''}</div></div>
    <div class="filtros">${EST.filter(([k]) => k !== 'baja' || RR.rol !== 'responsable').map(([k, t]) => `<button type="button" class="chip" data-ver="estado:${k}" aria-pressed="${v.estado === k}" ${k === 'incompleto' ? f('2.16') : ''}>${t}</button>`).join('')}<select data-verde="area" aria-label="Departamento" ${f('26.03')}><option value="">Todos los departamentos</option>${areas.map((a) => `<option ${a === v.area ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select></div>`;
    if (v.vista === 'lista') return `<div class="fam lis-d" style="display:grid;grid-template-columns:minmax(0,1fr)"><div>${cabeza}</div><section>${RR.tabla({ filas: xs, pulsa: (p) => `#/personas/ficha/${p.id}`, cols: [
      { t: 'Persona', h: (p) => RR.per(p, `${p.codigo} · ${esc(p.puesto)}`) },
      { t: 'Empresa y centro', h: (p) => `<span class="fila">${RR.marcaEmp(p.emp)}<span>${esc(p.centro)}</span></span>` },
      { t: 'Hoy', h: (p) => RR.sello(estado(p), RR.ESTADO[p.estado][1]) },
      { t: 'Contrato', h: (p) => `${esc(p.contrato)}${p.jornada < 100 ? `, ${p.jornada} %` : ''}` },
      { t: 'Desde', d: 1, h: (p) => RR.fecha(p.alta) },
      { t: 'Requisitos vigentes', f: '2.21', h: requisitos },
    ] })}</section></div>`;
    return `<div class="fam ${una ? 'solo-g' : ''}"><aside class="fam-p">${elegida(sel)}</aside><div class="fam-d">${cabeza}${hay ? '' : elDia(todos)}<div class="grupos" ${f('21.04')}>${grupos.map(([e, g]) => { const si = g.filter((p) => enLuz(p, v)).length; return `<section class="gru" style="--n:${una ? 12 : ANCHO[e.k]};--c:${e.c}"><button type="button" ${RR.rol === 'responsable' ? 'disabled' : `data-accion="elige-emp" data-arg="${e.k}" data-t="${RR.emp ? 'Volver a ver todo el grupo' : `Ver solo ${esc(e.nombre)}`}"`}>${RR.logo(e, 24)}<span>${esc(e.nombre)}</span><em>${si} de ${g.length}</em></button><div class="gru-f" data-g="${e.k}">${una ? g.map((p) => persona(p, v, sel, true)).join('') : ''}</div></section>`; }).join('')}</div></div></div>`;
  },
  montar(main, v) {
    const todos = RR.plantilla(), sel = todos.find((p) => p.id === Number(v.p)) || todos[0];
    const dia = () => { const r = main.querySelector('.dia-g input'); if (!r) { andando++; return; } r.oninput = () => { andando++; ponHora(main, Number(r.value)); }; ponHora(main, RR.AHORA); if (main.classList.contains('nueva') && RR.vive?.()) anda(main, H0 + .6, RR.AHORA, 2600); else andando++; };
    if (main.querySelector('.solo-g')) { dia(); return; }
    /* colocados como en una foto: detrás los que quedan en sombra y delante los demás */
    main.querySelectorAll('[data-g]').forEach((c) => { const g = todos.filter((p) => p.emp === c.dataset.g).sort((a, b) => enLuz(a, v) - enLuz(b, v) || (RR.apto(b) === 'mal') - (RR.apto(a) === 'mal') || a.id - b.id), caben = Math.max(3, Math.floor((c.clientWidth - 50) / 66)), por = Math.ceil(g.length / Math.ceil(g.length / caben)), fs = []; for (let i = g.length; i > 0; i -= por) fs.unshift(g.slice(Math.max(0, i - por), i)); c.innerHTML = fs.map((x) => `<div class="gf-f">${x.map((p) => persona(p, v, sel)).join('')}</div>`).join(''); });
    dia();
  },
});
let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth === ancho) return; ancho = innerWidth; if (document.querySelector('.fam .grupos')) RR.pinta(); });
RR.accion('elige-per', (el, id) => { RR.pantallas['personas/plantilla'].ver.p = id; document.querySelectorAll('.pe').forEach((b) => b.setAttribute('aria-pressed', b === el)); if (innerWidth < 1200) RR.abre('persona', id); else document.querySelector('.fam-p').innerHTML = elegida(RR.persona(id)); });
RR.hoja('persona', { titulo: 'Quién es', ej: '4', cuerpo: (id) => elegida(RR.persona(id)) });
RR.accion('elige-emp', (el, k) => { RR.emp = RR.emp === k ? '' : k; try { localStorage.setItem('rrhh-emp', RR.emp); } catch { /* */ } RR.pinta(); });
RR.hoja('exportar', {
  titulo: 'Exportar a Excel o PDF', texto: 'Salen las mismas filas que ves, con tus filtros y tus permisos.', ej: 'plantilla',
  cuerpo: () => `<form class="form" id="fx" data-guardar="exporta">${RR.campo({ t: 'Formato', n: 'formato', op: ['Excel', 'PDF'] })}${RR.campo({ t: 'Para qué es', n: 'motivo', op: ['Trabajo interno', 'Asesoría', 'Inspección'] })}<div class="todo">${RR.marca('sal', 'Incluir salarios', false, '26.06')}</div></form>${RR.nota(`Quedará apuntado quién lo saca, cuándo, de qué sociedad, con qué filtros y cuántas filas (${RR.plantilla().length}).`, '', 'historia')}`,
  pie: () => '<button class="b p" form="fx">Exportar</button>',
});
RR.accion('exporta', (el, d) => { RR.cierra(); RR.aviso(`${d.formato} preparado con ${RR.plantilla().length} filas. Queda en el registro de exportaciones.`); });
})();
