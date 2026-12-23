/* Núcleo del prototipo: iconos, utilidades, piezas, rutas (#/…), hojas, acciones, papeles y fases.
   Sin librerías ni módulos, para que se abra con doble clic. Cómo se escribe una pantalla: ver CLAUDE.md. */
(() => {
'use strict';
const RR = window.RR = {};

/* ── estado ─────────────────────────────────────────────── */
const guarda = (k, v) => { try { localStorage.setItem('rrhh-' + k, v); } catch { /* sin permiso: no pasa nada */ } };
const lee = (k, d) => { try { return localStorage.getItem('rrhh-' + k) ?? d; } catch { return d; } };
RR.rol = lee('rol', 'rrhh');
RR.fase = Number(lee('fase', '3'));
RR.emp = lee('emp', '');           // sociedad elegida ('' = todas)
RR.verAlcance = false;

/* ── texto y números ────────────────────────────────────── */
const esc = RR.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
RR.num = (n, d = 0) => Number(n).toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' }).replace('-', '−');
RR.eur = (n, d = 2) => `${RR.num(n, d)} €`;
RR.plural = (n, uno, varios) => `${RR.num(n)} ${n === 1 ? uno : varios}`;
/* horas decimales → «8 h 05» */
RR.horas = (h) => { const s = h < 0 ? '−' : ''; const m = Math.round(Math.abs(h) * 60); return `${s}${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`; };
RR.hora = (h) => { const m = Math.round((((h % 24) + 24) % 24) * 60); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
/* fechas: siempre 'AAAA-MM-DD'. El prototipo vive en un día fijo. */
RR.HOY = '2026-12-23'; RR.AHORA = 10.7; // 10:42
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
RR.MES = MES; RR.DIA = DIA;
const F = RR.F = (s) => { const [a, m, d] = s.split('-').map(Number); return new Date(Date.UTC(a, m - 1, d)); };
RR.iso = (f) => f.toISOString().slice(0, 10);
RR.mas = (s, n) => RR.iso(new Date(F(s).getTime() + n * 864e5));
RR.dif = (a, b) => Math.round((F(b) - F(a)) / 864e5);       // días de a hasta b
RR.dsem = (s) => F(s).getUTCDay();                            // 0 domingo
RR.fecha = (s, modo = 'corta') => {
  if (!s) return '—';
  const f = F(s), d = f.getUTCDate(), m = MES[f.getUTCMonth()], a = f.getUTCFullYear();
  if (modo === 'larga') return `${DIA[f.getUTCDay()]} ${d} de ${m}${a !== 2026 ? ` de ${a}` : ''}`;
  if (modo === 'dia') return `${d} ${m.slice(0, 3)}`;
  return `${d} ${m.slice(0, 3)} ${a}`;
};
RR.cuando = (s) => { const n = RR.dif(RR.HOY, s); return n === 0 ? 'hoy' : n === 1 ? 'mañana' : n === -1 ? 'ayer' : n > 0 ? `en ${n} días` : `hace ${-n} días`; };

/* ── iconos de línea (24×24, trazo 1,6) ─────────────────── */
const I = {
  hoy: 'M4 6.5h16v13H4zM4 10.5h16M8 4v4M16 4v4M9 15l2 2 4-4',
  personas: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c.4-3.8 3-6 6.500-6s6.100 2.200 6.500 6M16 4.500a3.200 3.200 0 0 1 0 6.200M18 14.500c2 .8 3.200 2.700 3.500 5.500',
  persona: 'M12 11.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.500 20.500c.5-4.200 3.500-6.500 7.500-6.500s7 2.300 7.500 6.500',
  reloj: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.500 2',
  nomina: 'M6 3h9l4 4v14H6zM15 3v4h4M9.500 11.500h6M9.500 14.500h6M9.500 17.500h3',
  casco: 'M4 16a8 8 0 0 1 16 0M2.500 16h19v2.500h-19zM10 8.500V5.500h4v3M10 8.500V13M14 8.500V13',
  carpeta: 'M3 6h6l2 2.500h10V19H3z',
  brote: 'M12 21v-9M12 13c0-4 2.500-6.500 7.500-6.500 0 4.500-2.500 7-7.500 6.500ZM12 15.500c0-3-2-5.500-7-5.500 0 4 2.500 6 7 5.500Z',
  grafica: 'M4 4v16h16M8 16v-4M12 16V8M16 16v-6',
  ajustes: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.200a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400ZM9 19.200a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400Z',
  buscar: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13ZM15.500 15.500 20.500 20.500',
  mas: 'M12 5v14M5 12h14', cerrar: 'M6 6l12 12M18 6 6 18', bien: 'M5 12.500 10 17.500 19.500 7', ir: 'M5 12h14M13 6l6 6-6 6', atras: 'M19 12H5M11 6l-6 6 6 6',
  abajo: 'm6.500 9.500 5.500 5.500 5.500-5.500', izq: 'm14.500 6-6 6 6 6', dcha: 'm9.500 6 6 6-6 6',
  aviso: 'M12 4 2.800 20h18.400zM12 10v4.500M12 17.200v.3', info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5.500M12 7.700v.3',
  candado: 'M6 10.500h12V20H6zM8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500', ojo: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  firma: 'M3 19.500h18M4 15c3-9 5.500-10 6-7.500S6.500 16 8.500 16s2.500-4 4-4 .5 3.500 2.500 3.500 2-2 5-2', subir: 'M12 16V4M7 9l5-5 5 5M4 16v4h16v-4', bajar: 'M12 4v12M7 11l5 5 5-5M4 16v4h16v-4',
  sol: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300 7 7M17 17l1.700 1.700M18.700 5.300 17 7M7 17l-1.700 1.700',
  medico: 'M4 8h16v12H4zM9 8V5h6v3M12 11v6M9 14h6', edificio: 'M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3', arbol: 'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4',
  contrato: 'M6 3h12v18H6zM9 8h6M9 11h6M9 17c1.500-2 2-2 2.500-.5S13 17 15 16.500', entrar: 'M10 4h9v16h-9M4 12h10M10.500 8.500 14 12l-3.500 3.500', salir: 'M14 4H5v16h9M10 12h10M16.500 8.500 20 12l-3.500 3.500',
  camion: 'M2.500 6h11v11h-11zM13.500 10h4.500l3.500 3.500V17h-8M7 19.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17 19.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z', bota: 'M8 3v10l-3.500 4v3h15v-2.500c-3-.5-6-2-6-4.500V3zM4.500 17.500h15M8 7h3',
  movil: 'M7 2.500h10v19H7zM10.500 18.500h3', teclado: 'M4 4h16v16H4zM8 8h.1M12 8h.1M16 8h.1M8 12h.1M12 12h.1M16 12h.1M12 16h.1', banco: 'M3 9l9-5 9 5zM5 9v8M10 9v8M14 9v8M19 9v8M3 20h18', recibo: 'M5 3h14v18l-2.500-1.500L14 21l-2-1.500L10 21l-2.500-1.500L5 21zM9 8h6M9 12h6',
  mensaje: 'M4 5h16v11H9.500L5 20v-4H4z', megafono: 'M4 10v4h3l9 5V5L7 10zM19 9.500c1.500 1.500 1.500 3.500 0 5', libro: 'M4 5c3-1 6-.5 8 1.500 2-2 5-2.500 8-1.500v14c-3-1-6-.5-8 1.500-2-2-5-2.500-8-1.500zM12 6.500v14', balanza: 'M12 4v16M7 20h10M5 7h14M5 7l-2.500 7h5zM19 7l-2.500 7h5z',
  llave: 'M8 16.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9ZM12.500 12H21v3.500M17 12v3', portatil: 'M5 5h14v10H5zM2.500 19h19l-2.500-4H5z', maquina: 'M3 15h10v4H3zM5 15V9h5l3 6M10 9l5-5 4 4M19 8l2 5-4 1zM5.500 21h5',
  regalo: 'M4 9h16v4H4zM5.500 13v7.500h13V13M12 9v11.500M12 9c-5 0-5-5-2.500-5S12 9 12 9ZM12 9c5 0 5-5 2.500-5S12 9 12 9Z', diana: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 16.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9ZM12 12h.1', cambio: 'M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4', enlace: 'M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1',
  escudo: 'M12 3 4.500 6v5.500c0 4.500 3 7.800 7.500 9.500 4.500-1.700 7.500-5 7.500-9.500V6zM9 12l2.200 2.200L15.500 10', chispa: 'M5 5h14v10h-6l-4 4v-4H5zM9 10h.1M12 10h.1M15 10h.1', historia: 'M4 12a8 8 0 1 0 2.500-5.800L4 8.500M4 4v4.500h4.500M12 8v4l3 2', lista: 'M4 6h2M4 12h2M4 18h2M9 6h11M9 12h11M9 18h11', copiar: 'M8 8h12v12H8zM4 16V4h12', menu: 'M4 7h16M4 12h16M4 17h16', editar: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', papelera: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', filtro: 'M4 6h16l-6 7v6l-4-2v-4z', mapa: 'M12 21s6.500-6 6.500-11a6.500 6.500 0 1 0-13 0c0 5 6.500 11 6.500 11ZM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z', gasto: 'M3 6h18v12H3zM3 10h18M7 14.500h4',
};
const ico = RR.ico = (n, c = '') => `<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n] || I.info}"/></svg>`;
RR.iconos = I;

/* ── piezas ─────────────────────────────────────────────── */
/* f('5.01 5.06') marca de qué función del alcance es un elemento. Va en la etiqueta: <div ${f('5.01')}> */
RR.f = (ids) => `data-f="${ids}"`;
RR.sello = (t, tipo = '', icono = '') => `<span class="sello ${tipo}">${icono ? ico(icono) : ''}${esc(t)}</span>`;
RR.nota = (html, tipo = '', icono = tipo === 'ok' ? 'bien' : tipo ? 'aviso' : 'info') => `<div class="nota ${tipo}">${ico(icono)}<div>${html}</div></div>`;
RR.marcaEmp = (clave, g = '') => { const e = RR.empresa(clave); return `<span class="emp ${g}" title="${esc(e.nombre)}">${e.iso ? `<img src="assets/marca/logos/${e.iso}" alt="">` : esc(e.sigla)}</span>`; };
RR.iniciales = (p) => (p.nombre[0] + p.ap[0]).toUpperCase();
RR.avatar = (p, g = '') => p.img ? `<img class="av ${g}" src="assets/img/gente/${p.img}-c.webp" alt="" width="40" height="40">` : `<span class="av ${g}" aria-hidden="true">${RR.iniciales(p)}</span>`;
/* de medio cuerpo, sin fondo: para cuando la persona es la protagonista */
RR.retrato = (p, c = '') => `<img class="ret ${c}" src="assets/img/gente/${p.img}.webp" alt="" width="560" height="560">`;
/* pone una pieza entera (barras, trazos, lo elegido) en el color de una empresa: <div style="${RR.tinte(p.emp)}"> */
RR.tinte = (k) => `--c:${RR.empresa(k).c};--acento:var(--c);--acento-suave:color-mix(in srgb,var(--c) 20%,var(--superficie));--acento-tinta:color-mix(in srgb,var(--c) 62%,var(--tinta))`;
/* casos por resolver, cada uno con su persona delante: casos([{ per, n: 'lo que manda', t, p, lado, mal, id, f }]) */
RR.casos = (xs) => `<div class="casos">${xs.map((x) => `<article class="caso ${x.mal ? 'mal' : ''}" style="${RR.tinte(x.per.emp)}" ${x.f ? RR.f(x.f) : ''} ${x.id ? `data-item="${esc(x.id)}"` : ''} data-mueve="caso${x.per.id}"><a href="#/personas/ficha/${x.per.id}" tabindex="-1" aria-hidden="true">${RR.retrato(x.per)}</a><div><b class="cif">${x.n}</b><b>${x.t}</b><small>${x.p}</small>${x.lado || ''}</div></article>`).join('')}</div>`;
RR.logo = (e, h = 24) => e.iso ? `<img class="logo-e" src="assets/marca/logos/${e.iso}" alt="" style="height:${h}px">` : `<b class="logo-e" style="font-size:${h * .64}px;color:${e.c}">${esc(e.sigla)}</b>`;
RR.dentro = (p) => p.marcas.at(-1)?.[1] === null;
/* persona con enlace a su ficha */
RR.per = (p, segunda, { enlace = true } = {}) => { if (typeof p !== 'object') p = RR.persona(p); const c = `${RR.avatar(p)}<span><b>${esc(p.nombre)} ${esc(p.ap)}</b><small>${segunda ?? esc(p.puesto)}</small></span>`; return enlace ? `<a class="per" href="#/personas/ficha/${p.id}">${c}</a>` : `<span class="per">${c}</span>`; };
RR.nom = (p) => { if (typeof p !== 'object') p = RR.persona(p); return `${p.nombre} ${p.ap}`; };
/* cabecera de la vista: título, frase y botón a la izquierda, sus pestañas en el borde de abajo y, a la derecha, lo que manda:
   el sitio (BANDAS), la gente de la que va (con.gente) o una cifra (con.n y con.u). Las pestañas las mete RR.pinta: basta con poner RR.seg o RR.pestanas justo detrás. */
RR.cab = (titulo, texto = '', acciones = '', con = {}) => { const g = con.gente?.length ? con.gente : null, n = {}; g?.forEach((p) => { n[p.emp] = (n[p.emp] || 0) + 1; });
  const manda = Object.keys(n).sort((a, b) => n[b] - n[a])[0]; RR.tono = RR.emp ? RR.empresa(RR.emp).c : con.tono || (g && n[manda] / g.length > .7 ? RR.empresa(manda).c : 'var(--piedra-t)'); // con una sociedad elegida, o si toda la gente es de una, su color; si no, piedra
  const cifra = con.n != null ? `<div class="cab-n"><b class="cif">${con.n}</b><span>${con.u}</span></div>` : '';
  return `<header class="cab ${RR.banda ? 'con-s' : g ? 'con-g' : cifra ? `con-n ${String(con.n).length > 4 ? 'larga' : ''}` : ''}"><div class="cab-t"><h1>${titulo}</h1>${texto ? `<p>${texto}</p>` : ''}${acciones ? `<div class="bs">${acciones}</div>` : ''}</div>${cifra}${g ? `<div class="cab-g" style="--k:${Math.min(16, g.length)}">${g.slice(0, 16).map((p) => `<a href="#/personas/ficha/${p.id}" data-mueve="g${p.id}" data-t="${esc(`${RR.nom(p)}, ${p.puesto.toLowerCase()}`)}" aria-label="${esc(RR.nom(p))}">${RR.retrato(p)}</a>`).join('')}</div>` : ''}${RR.banda ? `<div class="cab-s"><img src="assets/img/bandas/${RR.banda.replace('/', '-')}.webp" alt=""></div>` : ''}</header>`; };
/* boton({t, accion, arg, hoja, ir, ico, c, f}) · c: p principal, s pequeño, t texto, r peligro, i solo icono */
RR.boton = (o) => { const a = [`class="b ${o.c || ''}"`, o.f ? RR.f(o.f) : '', o.accion ? `data-accion="${o.accion}"` : '', o.hoja ? `data-hoja="${o.hoja}"` : '', o.arg != null ? `data-arg="${esc(o.arg)}"` : '', o.extra || ''].join(' '); const d = `${o.ico ? ico(o.ico) : ''}${(o.c || '').split(' ').includes('i') ? `<span class="lector">${esc(o.t)}</span>` : esc(o.t)}`; return o.ir ? `<a href="${o.ir}" ${a}>${d}</a>` : `<button type="button" ${a}>${d}</button>`; };
RR.pieza = (o) => `<section class="pieza ${o.c || ''}" ${o.s ? `style="--s:${o.s};--m:${o.m || (o.s > 6 ? 12 : 6)}"` : ''} ${o.f ? RR.f(o.f) : ''}>${o.t ? `<div class="pc"><h2>${o.t}</h2>${o.lado || ''}${o.p ? `<p>${o.p}</p>` : ''}</div>` : ''}${o.h || ''}</section>`;
/* tabla({cols:[{t, h:(fila)=>html, d:derecha, f}], filas, pulsa:(fila)=>'#/ruta' | 'hoja:arg', pie}) */
RR.tabla = ({ cols, filas, pulsa, pie = '', vacio = 'No hay nada con estos filtros.', fichas = true, max = 25 }) => filas.length ? `<div class="${fichas ? '' : 'desliza'}"><table class="tabla ${fichas ? 'fichas' : ''}"><thead><tr>${cols.map((c) => `<th class="${c.d ? 'd' : ''}" ${c.f ? RR.f(c.f) : ''}>${esc(c.t)}</th>`).join('')}</tr></thead><tbody>${filas.map((x, i) => `<tr ${i >= max ? 'hidden' : ''} ${pulsa ? `data-pulsa="${esc(pulsa(x))}" tabindex="0"` : ''}>${cols.map((c, j) => `<td class="${c.d ? 'd' : ''}" ${j && c.t ? `data-r="${esc(c.t)}"` : ''}>${c.h(x, i)}</td>`).join('')}</tr>`).join('')}</tbody>${pie ? `<tfoot>${pie}</tfoot>` : ''}</table>${filas.length > max ? `<button type="button" class="mas-filas" data-accion="mas-filas">Ver los ${filas.length}</button>` : ''}</div>` : `<div class="vacio"><b>${esc(vacio)}</b>Prueba a quitar algún filtro o a cambiar de sociedad.</div>`;
RR.lista = (xs) => { const igual = xs.length > 1 && xs.every((x) => x.ico === xs[0].ico && !x.tono); return `<ul class="lista">${xs.map((x) => `<li ${x.f ? RR.f(x.f) : ''} ${x.id ? `data-item="${esc(x.id)}"` : ''}>${x.ico && !igual ? `<span class="pinta ${x.tono || ''}">${ico(x.ico)}</span>` : x.pre || ''}<span class="li-t"><b>${x.t}</b>${x.p ? `<small>${x.p}</small>` : ''}</span>${x.lado || ''}</li>`).join('')}</ul>`; };
RR.datos = (xs, c = 2) => `<dl class="datos" style="--c:${c}">${xs.map((x) => `<div class="${x[3] || ''}" ${x[2] ? RR.f(x[2]) : ''}><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>`;
RR.med = (v, c = '') => `<div class="med" style="--v:${Math.max(0, Math.min(100, v))}%${c ? `;--c:${c}` : ''}"><i></i></div>`;
RR.leyenda = (xs) => `<div class="leyenda">${xs.map(([t, c, n]) => `<span><i ${c === 'ray' ? 'class="ray"' : `style="--c:${c}"`}></i>${esc(t)}${n != null ? ` <b>${n}</b>` : ''}</span>`).join('')}</div>`;
RR.pasos = (xs) => `<ol class="pasos">${xs.map(([t, p, e]) => `<li class="${e || ''}"><span><b>${esc(t)}</b>${p ? esc(p) : ''}</span></li>`).join('')}</ol>`;
RR.crono = (xs) => `<ol class="crono">${xs.map(([f, t, p, id]) => `<li ${id ? RR.f(id) : ''}><time>${esc(f)}</time><div><b>${t}</b>${p ? `<small>${p}</small>` : ''}</div></li>`).join('')}</ol>`;
RR.campo = (o) => { const at = `name="${o.n}" ${o.extra || ''} ${o.req === false ? '' : 'required'}`; const c = o.op ? `<select ${at}>${o.op.map((x) => { const [v, t] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(v)}" ${String(v) === String(o.v) ? 'selected' : ''}>${esc(t)}</option>`; }).join('')}</select>` : o.tipo === 'area' ? `<textarea ${at} placeholder="${esc(o.ej || '')}">${esc(o.v || '')}</textarea>` : `<input type="${o.tipo || 'text'}" ${at} value="${esc(o.v ?? '')}" placeholder="${esc(o.ej || '')}">`; return `<label class="campo ${o.todo ? 'todo' : ''}" ${o.f ? RR.f(o.f) : ''}><span>${esc(o.t)}</span>${c}${o.p ? `<small>${o.p}</small>` : ''}</label>`; };
RR.marca = (n, t, v = false, f = '') => `<label class="marca" ${f ? RR.f(f) : ''}><input type="checkbox" name="${n}" ${v ? 'checked' : ''}>${esc(t)}</label>`;
/* seg: control segmentado que cambia un parámetro de la vista y vuelve a pintar */
RR.seg = (clave, op, v, f = '') => `<div class="seg" role="group" ${f ? RR.f(f) : ''}>${op.map(([k, t]) => `<button type="button" data-ver="${clave}:${k}" aria-pressed="${k === v}">${esc(t)}</button>`).join('')}</div>`;
RR.oculto = (t = 'Oculto para tu papel') => `<span class="velo">${ico('candado')}${esc(t)}</span>`;
/* línea sencilla: valores → svg. o: {w,h,c,min,max,eje:[textos],area} */
RR.linea = (series, o = {}) => {
  const w = o.w || 640, h = o.h || 170, t = series.flatMap((s) => s.v.filter((x) => x != null)), min = o.min ?? Math.min(...t), max = o.max ?? Math.max(...t), n = Math.max(...series.map((s) => s.v.length));
  const X = (i) => 34 + (i * (w - 60)) / Math.max(1, n - 1), Y = (v) => 12 + (h - 40) * (1 - (v - min) / (max - min || 1)), k = o.k || ((v) => RR.num(v));
  return `<svg class="g" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.titulo || '')}">${[min, (min + max) / 2, max].map((v) => `<line class="eje" x1="34" x2="${w - 26}" y1="${Y(v)}" y2="${Y(v)}"/><text x="28" y="${Y(v) + 4}" text-anchor="end">${k(v)}</text>`).join('')}${(o.eje || []).map((e, i) => e ? `<text x="${X(i)}" y="${h - 4}" text-anchor="middle">${esc(e)}</text>` : '').join('')}${series.map((s) => { let p = '', a = false; s.v.forEach((v, i) => { if (v == null) { a = false; return; } p += `${a ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`; a = true; }); return `<path class="lin" pathLength="1" style="--c:${s.c || 'var(--acento)'}" ${s.dis ? 'stroke-dasharray=".012 .012"' : ''} d="${p}"/>${s.t ? (() => { const i = s.v.length - 1; return `<text class="tt" x="${X(i) - 4}" y="${Y(s.v[i]) - 9}" text-anchor="end">${esc(s.t)}</text>`; })() : ''}`; }).join('')}</svg>`;
};

/* ── registro de pantallas, hojas y acciones ────────────── */
const pantallas = RR.pantallas = {}, hojas = RR.hojas = {}, acciones = RR.acciones = {};
/* pantalla('jornada/fichajes', { pintar(ver, arg) → html, montar?(main, ver) , ver:{…valores por defecto} , subrutas?:[…] }) */
RR.pantalla = (ruta, o) => { pantallas[ruta] = { ruta, ver: {}, ...o }; };
/* hoja('nombre', { titulo, texto?, cuerpo(arg) → html, pie?(arg) → html, ancha?, ej?, montar?(dialog, arg) }); titulo y texto pueden ser función */
RR.hoja = (n, o) => { hojas[n] = o; };
RR.accion = (n, fn) => { acciones[n] = fn; };

/* navegación: áreas → vistas. m = módulos del alcance; r = papeles que la ven */
const T = 'rrhh', R = 'responsable', D = 'direccion', N = 'nominas';
RR.areas = [
  { k: 'hoy', t: 'Hoy', ico: 'hoy', r: [T, R, D, N], v: [['hoy', 'Hoy', '23']] },
  { k: 'personas', t: 'Personas', ico: 'personas', r: [T, R, D, N], v: [['personas/plantilla', 'Plantilla', '2', [T, R, D, N]], ['personas/organigrama', 'Organigrama', '1', [T, R, D]], ['personas/altas', 'Altas y bajas', '4', [T, R]], ['personas/seleccion', 'Selección', '3', [T, R]], ['personas/expedientes', 'Expedientes', '19', [T]]] },
  { k: 'jornada', t: 'Jornada', ico: 'reloj', r: [T, R, N], v: [['jornada/fichajes', 'Fichajes', '5', [T, R, N]], ['jornada/ausencias', 'Vacaciones y permisos', '6', [T, R]], ['jornada/turnos', 'Calendarios y turnos', '7', [T, R]], ['jornada/bajas', 'Bajas médicas', '10', [T, N]]] },
  { k: 'nomina', t: 'Nómina', ico: 'nomina', r: [T, N], v: [['nomina/mes', 'Cierre del mes', '8'], ['nomina/convenios', 'Convenios', '9'], ['nomina/gastos', 'Gastos y viajes', '14'], ['nomina/compensacion', 'Compensación', '17']] },
  { k: 'prevencion', t: 'Prevención', ico: 'casco', r: [T, R], v: [['prevencion', 'Prevención', '11']] },
  { k: 'documentos', t: 'Documentos', ico: 'carpeta', r: [T], v: [['documentos/archivo', 'Archivo y firma', '13'], ['documentos/activos', 'Activos asignados', '18']] },
  { k: 'desarrollo', t: 'Desarrollo', ico: 'brote', r: [T, R], v: [['desarrollo/formacion', 'Formación', '15'], ['desarrollo/desempeno', 'Desempeño', '16'], ['desarrollo/comunicacion', 'Comunicación', '20', [T]]] },
  { k: 'informes', t: 'Informes', ico: 'grafica', r: [T, D, N], v: [['informes/indicadores', 'Indicadores', '21'], ['informes/presupuesto', 'Presupuesto', '22', [T, D]]] },
  { k: 'ajustes', t: 'Ajustes', ico: 'ajustes', r: [T], v: [['ajustes/empresas', 'Empresas y centros', '1'], ['ajustes/aprobaciones', 'Aprobaciones', '23'], ['ajustes/conexiones', 'Conexiones', '25'], ['ajustes/permisos', 'Permisos y seguridad', '26'], ['ajustes/asistente', 'Asistente', '24']] },
];
RR.papeles = { rrhh: ['RRHH', 'Laura Méndez Ríos', 'oficina-m4'], responsable: ['Responsable de equipo', 'Tomás Herrero Gil', 'mava2000-h0'], nominas: ['Nóminas', 'Pilar Sanz Ortega', 'oficina-m5'], direccion: ['Dirección', 'Dirección del grupo', 'oficina-h2'] };

/* ── fases ──────────────────────────────────────────────── */
const funcs = RR.funciones = {};
ALCANCE.modulos.forEach((m) => m.funciones.forEach((x) => { funcs[x.id] = { ...x, fase: Number(x.fase), modulo: m.modulo, nombreModulo: m.nombre }; }));
const faseDe = (ids) => Math.min(...ids.split(/\s+/).map((i) => funcs[i]?.fase ?? 99));
const faseModulo = (m) => Math.min(...Object.values(funcs).filter((x) => x.modulo === Number(m)).map((x) => x.fase));
const filtraFase = (raiz) => { if (RR.fase < 3) raiz.querySelectorAll('[data-f]').forEach((e) => { if (faseDe(e.dataset.f) > RR.fase) e.remove(); }); };
const seVe = (v, a) => (v[3] || a.r).includes(RR.rol) && faseModulo(v[2]) <= RR.fase;

/* ── marco ──────────────────────────────────────────────── */
const areasVisibles = () => RR.areas.filter((a) => a.r.includes(RR.rol)).map((a) => ({ ...a, vs: a.v.filter((v) => seVe(v, a)) })).filter((a) => a.vs.length);
const pendientes = () => (RR.tareas ? RR.tareas().length : 0);
function marco(ruta) {
  if (RR.portal) { RR.portal.marco(ruta); return; }   // portal.html y terminal.html llevan su propio marco
  const area = ruta.split('/')[0], as = areasVisibles(), n = pendientes();
  const de = as.find((a) => a.k === area) || (ruta === 'alcance' ? { k: 'alcance', vs: [] } : null), aviso = (a) => (a.k === 'hoy' && n ? `<span class="n rojo">${n}</span>` : ''), [papel, quien, cara] = RR.papeles[RR.rol];
  const sub = de?.vs.length > 1 ? `<nav class="sub" aria-label="${de.t}">${de.vs.map((v) => `<a href="#/${v[0]}" ${ruta.startsWith(v[0]) || (v[0] === 'personas/plantilla' && ruta.startsWith('personas/ficha')) ? 'aria-current="page"' : ''}>${v[1]}</a>`).join('')}</nav>` : '';
  const ab = as.slice(0, 4);
  document.getElementById('abajo').innerHTML = ab.map((a) => `<a href="#/${a.vs[0][0]}" ${a.k === area ? 'aria-current="page"' : ''}>${ico(a.ico)}${a.t}${aviso(a)}</a>`).join('') + `<button type="button" data-hoja="menu" ${ab.some((a) => a.k === area) ? '' : 'aria-current="page"'}>${ico('menu')}Más</button>`;
  const antes = document.querySelector('.barra .sub')?.scrollLeft || 0;
  document.getElementById('barra').innerHTML = `<div class="barra-1"><a class="casa" href="#/hoy"><picture><source srcset="assets/marca/logos/gs-logo-light.png" media="(prefers-color-scheme:dark)"><img src="assets/marca/logos/gs-logo.png" alt="Grupo Soto, inicio" height="26"></picture></a>
    <nav class="areas solo-ancho" aria-label="Áreas">${as.map((a) => `<a href="#/${a.vs[0][0]}" ${a.k === area ? 'aria-current="true"' : ''}>${a.t}${aviso(a)}</a>`).join('')}</nav><span class="hueco"></span>
    <button type="button" class="boton-barra" data-hoja="buscar" data-t="Buscar (Ctrl K)" aria-label="Buscar persona, código o documento">${ico('buscar')}</button>
    <button type="button" class="boton-barra solo-ancho" data-hoja="asistente" data-t="Preguntar" aria-label="Preguntar" ${RR.f('24.01')}>${ico('chispa')}</button>
    <label class="solo-ancho" ${RR.f('1.01 26.02')}><span class="lector">Sociedad</span><select class="compacto" data-cambia="emp">${[['', 'Todo el grupo'], ...RR.empresas.map((e) => [e.k, e.nombre])].map(([k, t]) => `<option value="${k}" ${k === RR.emp ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
    <button type="button" class="yo" data-hoja="papel" data-t="${esc(papel)}" aria-label="Ver como ${esc(papel)}">${RR.avatar({ img: cara, nombre: quien, ap: ' ' })}</button></div>${sub}`;
  const s2 = document.querySelector('.barra .sub'), on = s2?.querySelector('[aria-current]'); if (s2) s2.scrollLeft = antes; if (on) { if (on.offsetLeft + on.offsetWidth > s2.scrollLeft + s2.clientWidth || on.offsetLeft < s2.scrollLeft) s2.scrollLeft = on.offsetLeft - 16; }
  filtraFase(document.getElementById('barra'));
}

/* ── la escena de cada pantalla ─────────────────────────── */
/* la franja de la maqueta 3D sale solo donde el sitio es el dato: la báscula en Fichajes, la obra en Prevención… (assets/img/bandas, src/bandas.py) */
const BANDAS = new Set('personas/altas jornada/fichajes nomina/gastos prevencion documentos/activos ajustes/empresas'.split(' '));
const bandaDe = (p) => p.banda ?? (BANDAS.has(p.ruta) && !RR.portal ? p.ruta : '');

/* ── rutas ──────────────────────────────────────────────── */
let actual = null;
/* si alguien llega por enlace a una vista que su papel no tiene, se le dice; nunca se pinta */
const vetada = (h) => { if (RR.portal) return null; for (const a of RR.areas) for (const v of a.v) if (h === v[0] || h.startsWith(v[0] + '/')) return (v[3] || a.r).includes(RR.rol) ? null : v; return null; };
const sinPaso = (v) => ({ ruta: '', ver: {}, pintar: () => `${RR.cab(v[1], 'Esta vista no está en tus permisos.')}<div class="vacio"><b>No tienes acceso</b>Estás entrando como ${esc(RR.papeles[RR.rol][0].toLowerCase())}. Si la necesitas, pídesela a Recursos Humanos.<p style="margin-top:14px"><a class="b s" href="#/hoy">Volver a Hoy</a></p></div>` });
const resuelve = () => { const h = decodeURIComponent(location.hash.replace(/^#\/?/, '')) || RR.inicio || 'hoy'; const k = Object.keys(pantallas).filter((r) => h === r || h.startsWith(r + '/')).sort((a, b) => b.length - a.length)[0]; return { h, p: pantallas[k], arg: k ? h.slice(k.length + 1) : '' }; };
RR.pinta = (nueva = false) => {
  const { h, p: suya, arg } = resuelve(), v = vetada(h), p = suya && v ? sinPaso(v) : suya, main = document.getElementById('vista');
  if (!p) { location.hash = `#/${RR.inicio || 'hoy'}`; return; }
  const y = scrollY, antes = nueva ? null : sitios(main); actual = p; marco(h); RR.banda = bandaDe(p); RR.tono = ''; main.className = p.ancha ? 'ancha' : '';
  main.innerHTML = p.pintar(p.ver, arg) + `<p class="pie-demo">Prototipo de diseño. Las personas, los importes y las reglas son inventados. Hoy es ${RR.fecha(RR.HOY, 'larga')}, 10:42.</p>`;
  const cab = main.querySelector(':scope>.cab'), sig = cab?.nextElementSibling, pes = sig?.matches('.seg,.tabs') ? sig : sig?.childElementCount === 1 && sig.firstElementChild.matches('.seg,.tabs') ? sig.firstElementChild : null;
  if (pes) { pes.className = 'pes'; cab.append(pes); if (sig !== pes) sig.remove(); }
  const raiz = document.documentElement; raiz.classList.toggle('con-tono', !!RR.tono); raiz.style.setProperty('--tono', RR.tono || 'transparent');
  filtraFase(main); main.classList.toggle('nueva', nueva); main.classList.toggle('cambia', !nueva && deLaPestana); deLaPestana = false;
  p.montar?.(main, p.ver, arg);
  document.title = `${main.querySelector('h1')?.textContent || 'RRHH'} · ${RR.portal ? 'Grupo Soto' : 'RRHH Grupo Soto'}`;
  const on = pes?.querySelector('[aria-pressed=true],[aria-selected=true]'); if (on && pes.scrollWidth > pes.clientWidth) pes.scrollLeft = on.offsetLeft - 40;
  scrollTo(0, nueva ? 0 : y); if (antes) mueve(main, antes); RR.alPintar?.(main, nueva, main.classList.contains('cambia')); pintaAlcance();
};
/* lo que sigue en pantalla después de repintar va de su sitio viejo al nuevo: todo lo que lleve data-mueve="clave" y el fondo de lo elegido en pestañas y segmentos */
let deLaPestana = false;
const calma = matchMedia('(prefers-reduced-motion:reduce)');
const sitios = (m) => { const s = new Map(); if (calma.matches) return s; m.querySelectorAll('[data-mueve]').forEach((e) => s.set(e.dataset.mueve, e.getBoundingClientRect())); m.querySelectorAll(':is(.seg,.pes)>[data-ver]:is([aria-pressed=true],[aria-selected=true])').forEach((e) => s.set(`ver ${e.dataset.ver.split(':')[0]}`, e.getBoundingClientRect())); return s; };
const mueve = (m, s) => { const va = { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' };
  m.querySelectorAll('[data-mueve]').forEach((e) => { const a = s.get(e.dataset.mueve); if (!a) return; const b = e.getBoundingClientRect(), x = a.left - b.left, y = a.top - b.top; if (Math.abs(x) > 1 || Math.abs(y) > 1) e.animate([{ translate: `${x}px ${y}px` }, { translate: '0 0' }], va); });
  m.querySelectorAll(':is(.seg,.pes)>[data-ver]:is([aria-pressed=true],[aria-selected=true])').forEach((e) => { const a = s.get(`ver ${e.dataset.ver.split(':')[0]}`); if (!a) return; const b = e.getBoundingClientRect(); if (Math.abs(a.left - b.left) > 1) e.animate([{ transform: `translateX(${a.left - b.left}px)`, width: `${a.width}px` }, { transform: 'none', width: `${b.width}px` }], { ...va, duration: 300, pseudoElement: '::before' }); }); };
RR.ir = (r) => { if (location.hash === r) RR.pinta(true); else location.hash = r; };

/* ── hojas ──────────────────────────────────────────────── */
const val = (v, a) => (typeof v === 'function' ? v(a) : v || '');
RR.abre = (n, arg = '') => {
  const o = hojas[n]; if (!o) { console.error('Hoja sin definir:', n); return null; }
  document.querySelectorAll('dialog.hoja').forEach((d) => d.remove());
  const d = document.createElement('dialog'); d.className = `hoja ${o.ancha ? 'ancha' : ''}`; d.dataset.nombre = n; d.setAttribute('aria-label', String(val(o.titulo, arg)).replace(/<[^>]+>/g, ''));
  d.innerHTML = `<header><div><h2>${val(o.titulo, arg)}</h2>${o.texto ? `<p>${val(o.texto, arg)}</p>` : ''}</div><button type="button" class="b t i" data-accion="cerrar">${ico('cerrar')}<span class="lector">Cerrar</span></button></header><div class="hc">${o.cuerpo(arg)}</div><footer>${o.pie ? o.pie(arg) : ''}</footer>`;
  filtraFase(d); document.body.append(d); d.showModal(); o.montar?.(d, arg);
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); d.addEventListener('close', () => { d.remove(); pintaAlcance(); }); pintaAlcance();
  return d;
};
RR.cierra = () => document.querySelector('dialog.hoja')?.close();
let tt;
RR.aviso = (t, deshacer, per) => { document.querySelector('.toast')?.remove(); const a = document.createElement('div'); a.className = 'toast'; a.setAttribute('role', 'status'); a.innerHTML = `${per ? `<span class="toast-r" style="--c:${RR.empresa(per.emp).c}">${RR.retrato(per)}</span>` : deshacer || /^(Firmad|Enviad|Pedid|Guardad|Asignad|Incluid|Archivad)/.test(t) ? ico(/^Firmad/.test(t) ? 'firma' : 'bien', 'dib') : ''}<span>${esc(t)}</span>${deshacer ? '<button type="button">Deshacer</button>' : ''}`; (document.querySelector('dialog.hoja[open]') || document.body).append(a); if (deshacer) a.querySelector('button').onclick = () => { deshacer(); a.remove(); }; clearTimeout(tt); tt = setTimeout(() => a.remove(), 5200); };
/* recoge una fila resuelta con su movimiento y luego ejecuta */
RR.quita = (el, luego) => { if (!el) { luego?.(); return; } el.style.height = `${el.offsetHeight}px`; requestAnimationFrame(() => el.classList.add('quita')); setTimeout(() => { el.remove(); luego?.(); }, 330); };

/* ── eventos (delegados) ────────────────────────────────── */
const pulsa = (t) => { if (t.startsWith('#')) RR.ir(t); else { const [n, ...a] = t.split(':'); RR.abre(n, a.join(':')); } };
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-accion],[data-hoja],[data-ver],a,tr[data-pulsa]'); if (!el) return;
  if (el.dataset.accion) { const fn = acciones[el.dataset.accion]; if (!fn) console.error('Acción sin definir:', el.dataset.accion); else fn(el, el.dataset.arg, e); }
  else if (el.dataset.hoja) { const [n, ...a] = el.dataset.hoja.split(':'); RR.abre(n, a.length ? a.join(':') : el.dataset.arg); }
  else if (el.dataset.ver) { const [k, ...v] = el.dataset.ver.split(':'); actual.ver[k] = v.join(':'); deLaPestana = !!el.closest('.pes'); RR.pinta(); }
  else if (el.matches('tr') && !e.target.closest('input,label')) pulsa(el.dataset.pulsa);
  else if (el.matches('a')) RR.cierra();
});
document.addEventListener('change', (e) => {
  const k = e.target.dataset.cambia, v = e.target.dataset.verde;
  if (k) { RR[k] = k === 'fase' ? Number(e.target.value) : e.target.value; guarda(k, RR[k]); RR.pinta(); }
  if (v) { actual.ver[v] = e.target.value; RR.pinta(); }
});
document.addEventListener('submit', (e) => { const n = e.target.dataset.guardar; if (!n) return; e.preventDefault(); const fn = acciones[n]; if (!fn) console.error('Acción sin definir:', n); else fn(e.target, Object.fromEntries(new FormData(e.target)), e); });
document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && hojas.buscar) { e.preventDefault(); RR.abre('buscar'); } if (e.key === 'Enter' && e.target.matches?.('tr[data-pulsa]')) pulsa(e.target.dataset.pulsa); });
/* globo */
let globo;
const ponGlobo = (e) => { const el = e.target.closest?.('[data-t]'); globo?.remove(); globo = null; if (!el || e.pointerType === 'touch') return; globo = document.createElement('div'); globo.className = 'globo'; globo.textContent = el.dataset.t; (document.querySelector('dialog.hoja[open]') || document.body).append(globo); const r = el.getBoundingClientRect(), g = globo.getBoundingClientRect(); globo.style.left = `${Math.max(8, Math.min(innerWidth - g.width - 8, e.clientX - g.width / 2))}px`; globo.style.top = `${r.top - g.height - 8 > 0 ? r.top - g.height - 8 : r.bottom + 8}px`; };
document.addEventListener('pointerover', ponGlobo); document.addEventListener('scroll', () => { globo?.remove(); globo = null; }, true);
RR.accion('cerrar', () => RR.cierra());
RR.accion('mas-filas', (el) => { el.parentElement.querySelectorAll('tr[hidden]').forEach((x) => { x.hidden = false; }); el.remove(); });

/* ── modo alcance: recuadra cada cosa con su función ────── */
function pintaAlcance() {
  document.querySelectorAll('.ma').forEach((x) => x.remove()); if (!RR.verAlcance) return;
  const d = document.querySelector('dialog.hoja[open] .hc'), raiz = d || document.getElementById('vista'); raiz.style.position = 'relative'; const r0 = raiz.getBoundingClientRect();
  raiz.querySelectorAll('[data-f]').forEach((e) => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return; const m = document.createElement('div'); m.className = 'ma'; m.style.cssText = `left:${r.left - r0.left - 3 + raiz.scrollLeft}px;top:${r.top - r0.top - 3 + raiz.scrollTop}px;width:${r.width + 6}px;height:${r.height + 6}px`; const ids = e.dataset.f.split(/\s+/); m.innerHTML = `<button type="button" data-accion="ver-funcion" data-arg="${e.dataset.f}" data-t="${esc(ids.map((i) => `${i} ${funcs[i]?.funcion}`).join(' · '))}">${ids.join(' ')}</button>`; raiz.append(m); });
}
RR.accion('ver-funcion', (el, arg) => RR.aviso(arg.split(/\s+/).map((i) => `${i} ${funcs[i]?.funcion} (fase ${String(funcs[i]?.fase).replace('.', ',')})`).join(' · ')));
RR.accion('alcance', () => { RR.verAlcance = !RR.verAlcance; RR.cierra(); RR.pinta(); });
addEventListener('resize', () => RR.verAlcance && pintaAlcance());

/* ── hojas del marco ────────────────────────────────────── */
RR.hoja('menu', { titulo: 'Todas las áreas', cuerpo: () => `<nav class="nav">${areasVisibles().map((a) => a.vs.map((v, i) => `<a href="#/${v[0]}">${ico(a.ico)}${v[1]}</a>`).join('')).join('')}<a href="#/alcance">${ico('lista')}Alcance y fases</a><button type="button" class="li" data-hoja="asistente" ${RR.f('24.01')}>${ico('mensaje')}Preguntar</button></nav><label class="campo"><span>Sociedad</span><select data-cambia="emp">${[['', 'Todas las sociedades'], ...RR.empresas.map((e) => [e.k, e.nombre])].map(([k, t]) => `<option value="${k}" ${k === RR.emp ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>` });
RR.hoja('papel', { titulo: 'Ver la aplicación como', texto: 'Cada papel ve otros menús, otras tareas y otros datos.', cuerpo: () => `<div class="lista">${Object.entries(RR.papeles).map(([k, [t, q, i]]) => `<button type="button" class="li" data-accion="papel" data-arg="${k}">${RR.avatar({ img: i, nombre: q, ap: ' ' })}<span class="li-t"><b>${t}</b><small>${q}</small></span>${k === RR.rol ? ico('bien') : ''}</button>`).join('')}<a href="portal.html"><span class="pinta">${ico('movil')}</span><span class="li-t"><b>Empleado</b><small>Portal para el móvil y el ordenador</small></span>${ico('ir')}</a><a href="terminal.html"><span class="pinta">${ico('teclado')}</span><span class="li-t"><b>Terminal de fichaje</b><small>Pantalla compartida en obra o planta</small></span>${ico('ir')}</a></div><label class="campo"><span>Qué fases se enseñan</span><select data-cambia="fase">${[[1, 'Solo fase 1'], [1.5, 'Hasta la fase 1.5'], [2, 'Hasta la fase 2'], [3, 'Todo']].map(([v, t]) => `<option value="${v}" ${v === RR.fase ? 'selected' : ''}>${t}</option>`).join('')}</select></label>${RR.boton({ t: RR.verAlcance ? 'Quitar los códigos del alcance' : 'Ver qué función es cada cosa', accion: 'alcance', ico: 'lista' })}` });
RR.accion('papel', (el, k) => { RR.rol = k; guarda('rol', k); RR.cierra(); const a = resuelve(), ok = areasVisibles().some((x) => x.vs.some((v) => a.h.startsWith(v[0]))); if (ok) RR.pinta(true); else RR.ir('#/hoy'); });
const DOCS = () => RR.documentos || [];
const busca = (q) => { const n = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); q = n(q.trim()); const vistas = areasVisibles().flatMap((a) => a.vs.map((v) => ({ a, v }))); const ps = RR.plantilla().filter((p) => !q || n(`${p.codigo} ${p.nombre} ${p.ap} ${p.puesto} ${RR.rol === 'rrhh' ? p.dni : ''}`).includes(q)).slice(0, q ? 7 : 4); const vs = q ? vistas.filter((x) => n(x.v[1] + ' ' + x.a.t).includes(q)).slice(0, 4) : []; const ds = q && RR.rol === 'rrhh' ? DOCS().filter((d) => n(d.nombre).includes(q)).slice(0, 4) : []; return (vs.map((x) => `<a href="#/${x.v[0]}"><span class="pinta">${ico(x.a.ico)}</span><span class="li-t"><b>${x.v[1]}</b><small>Ir a la pantalla</small></span></a>`).join('') + ps.map((p) => `<a href="#/personas/ficha/${p.id}">${RR.avatar(p)}<span class="li-t"><b>${esc(RR.nom(p))}</b><small>${p.codigo} · ${esc(p.puesto)}, ${esc(RR.empresa(p.emp).nombre)}</small></span></a>`).join('') + ds.map((d) => `<a href="#/documentos/archivo"><span class="pinta">${ico('contrato')}</span><span class="li-t"><b>${esc(d.nombre)}</b><small>${esc(RR.nom(d.de))}</small></span></a>`).join('')) || `<div class="vacio"><b>No aparece nadie con «${esc(q)}»</b>Se busca por nombre, código de empleado, puesto o documento de identidad.</div>`; };
RR.hoja('buscar', { titulo: 'Buscar', cuerpo: () => `<input type="search" aria-label="Qué buscas" placeholder="Nombre, código, DNI o documento" autofocus><div class="busca-r">${busca('')}</div>`, montar: (d) => { const i = d.querySelector('input'); i.focus(); i.oninput = () => { d.querySelector('.busca-r').innerHTML = busca(i.value); }; i.onkeydown = (e) => { if (e.key === 'Enter') { const a = d.querySelector('.busca-r a'); if (a) { e.preventDefault(); a.click(); } } }; } });

RR.arranca = () => { addEventListener('hashchange', () => { RR.cierra(); if (RR.pasa) RR.pasa(); else RR.pinta(true); }); RR.pinta(true); };
})();
