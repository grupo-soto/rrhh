/* Lo que se mueve: la maqueta en vídeo, el paso de una pantalla a otra, el día que pasa y las cifras que cuentan.
   Todo es un añadido: con «reducir movimiento», sin vídeo o con RR.quieto (las pruebas), las pantallas quedan igual y paradas. */
(() => {
const { ico } = RR, CURVA = 'cubic-bezier(.2,.8,.2,1)', M = window.MUNDO || {};
Object.assign(RR.iconos, { pausa: 'M9 5.500v13M15 5.500v13', sigue: 'M8 5.500 18.500 12 8 18.500z' });
const calma = matchMedia('(prefers-reduced-motion:reduce)'); let parada = false; try { parada = localStorage.getItem('rrhh-parada') === '1'; } catch { /* */ }
const vive = RR.vive = () => !calma.matches && !RR.quieto, conPeli = () => vive() && !parada && !navigator.connection?.saveData;

/* ── la maqueta: vuela hasta el sitio elegido y allí se queda viva ── */
const video = (n, bucle) => { const v = document.createElement('video'); Object.assign(v, { muted: true, playsInline: true, preload: 'auto', loop: bucle, src: `assets/video/${n}.mp4`, tabIndex: -1 }); v.setAttribute('aria-hidden', 'true'); return v; };
const toca = (v) => v?.play().catch(() => {});
let peli = null;   // { clave, caja, el, va, ve, llegada }
/* el cartel va clavado a un punto de la imagen, no de la caja: hay que saber cómo la recorta object-fit */
const clava = () => { const c = document.querySelector('.h-mundo'), pin = c?.querySelector('.h-pin'), p = M[c?.dataset.mundo]?.pin; if (!pin || !p) return; const w = c.clientWidth, h = c.clientHeight, s = Math.max(w / 16, h / 9), iw = s * 16, ih = s * 9; pin.style.left = `${(w - iw) * .5 + p[0] / 100 * iw}px`; pin.style.top = `${(h - ih) * .58 + p[1] / 100 * ih}px`; };
addEventListener('resize', clava);
const posada = (m) => { if (peli !== m || m.llegada) return; m.llegada = true; clearTimeout(m.t); if (m.ve) { toca(m.ve); m.ve.style.opacity = 1; } m.caja?.classList.remove('volando'); };
RR.mundo = (caja, clave, vuela = true) => {
  if (!caja) return; caja.dataset.mundo = clave; clava(); const antes = peli;
  if (!conPeli() || !M[clave]) { peli = null; return; }
  if (antes?.clave === clave) { antes.caja = caja; caja.prepend(antes.el); caja.classList.toggle('volando', !antes.llegada); if (antes.llegada) toca(antes.ve); else toca(antes.va); return; }
  const m = peli = { clave, caja, el: document.createElement('div'), ve: M[clave].vive ? video(`${clave}-vive`, true) : null, va: vuela ? video(`${clave}-llega`) : null }; m.el.className = 'h-peli';
  if (m.ve) { m.ve.style.opacity = 0; m.el.append(m.ve); }
  if (antes) { caja.prepend(antes.el); toca(antes.ve); }
  if (!m.va) { caja.prepend(m.el); m.llegada = true; m.ve?.addEventListener('playing', () => { m.ve.style.opacity = 1; }, { once: true }); toca(m.ve); return; }
  caja.classList.add('volando'); m.el.append(m.va); (antes ? antes.el : caja)[antes ? 'after' : 'prepend'](m.el);
  if (antes) m.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }).finished.then(() => antes.el.remove(), () => {});
  const falla = () => { if (peli !== m || m.llegada) return; m.el.remove(); antes?.el.remove(); peli = null; m.caja.classList.remove('volando'); };
  m.t = setTimeout(falla, 2500); m.va.addEventListener('playing', () => { clearTimeout(m.t); }, { once: true }); m.va.onerror = falla;
  m.va.onended = () => { posada(m); if (m.ve) m.ve.addEventListener('timeupdate', () => m.va.remove(), { once: true }); };
  toca(m.va);
};
RR.botonMundo = () => (vive() ? `<button type="button" class="h-para" data-accion="para-mundo" data-t="${parada ? 'Poner la maqueta en marcha' : 'Parar la maqueta'}" aria-label="${parada ? 'Poner la maqueta en marcha' : 'Parar la maqueta'}">${ico(parada ? 'sigue' : 'pausa')}</button>` : '');
RR.accion('para-mundo', () => { parada = !parada; try { localStorage.setItem('rrhh-parada', parada ? '1' : '0'); } catch { /* */ } peli = null; RR.pinta(); });

/* ── de una pantalla a otra: si vas a la ficha de alguien, es su retrato el que viaja ── */
let pulsado = null; document.addEventListener('click', (e) => { pulsado = e.target.closest?.('a,button,tr'); }, true);
const cabe = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > 60 && r.top < innerHeight; };
const deFicha = (h) => h.match(/^#\/personas\/ficha\/(\d+)/)?.[1];
const caraDe = (id, main) => (location.hash.startsWith('#/personas/ficha') && main.querySelector('.ficha-cab .ret')) || [...main.querySelectorAll(`.pe[data-arg="${id}"] img,a[href="#/personas/ficha/${id}"] img,tr[data-pulsa="#/personas/ficha/${id}"] img`)].find(cabe);
let habia = location.hash;
RR.pasa = () => {
  const main = document.getElementById('vista'), a = deFicha(location.hash), de = deFicha(habia); habia = location.hash;
  if (!vive() || !document.startViewTransition || document.hidden) { RR.pinta(true); return; }
  const id = a && a !== de ? a : !a && de ? de : '', sale = id && (a ? (pulsado?.isConnected && [...pulsado.querySelectorAll('img.ret,img.av')].find(cabe)) || (pulsado?.closest('.fam-p')?.querySelector('.ret')) || [...main.querySelectorAll(`.pe[data-arg="${id}"] img,a[href="#/personas/ficha/${id}"] img,tr[data-pulsa="#/personas/ficha/${id}"] img`)].find(cabe) : main.querySelector('.ficha-cab .ret'));
  if (sale) sale.style.viewTransitionName = 'quien';
  let entra = null; const v = document.startViewTransition(() => { RR.pinta(true); entra = sale && caraDe(id, main); if (entra) entra.style.viewTransitionName = 'quien'; });
  v.finished.finally(() => { if (entra) entra.style.viewTransitionName = ''; }); v.ready.catch(() => {});
};

/* ── dentro de cada pantalla ── */
const alVer = (el, fn) => { const o = new IntersectionObserver((xs) => { if (xs.some((x) => x.isIntersecting)) { o.disconnect(); fn(); } }, { threshold: .1 }); o.observe(el); };
const mueve = (e, k, o) => e.animate(k, { easing: CURVA, fill: 'backwards', duration: 500, ...o });
/* cuenta hasta la cifra (o desde la que había) */
const FORMA = /^(\d{1,3}(?:\.\d{3})+|\d+)(?=\s*%|\s*$)/;
const cuenta = RR.cuenta = (el, desde = 0, dura = 700) => { const n = el?.firstChild, m = n?.nodeType === 3 && n.data.trim().match(FORMA); if (!m) return; const fin = Number(m[1].replace(/\./g, '')), cola = n.data.trim().slice(m[1].length); if (Math.abs(fin - desde) < 4) return; let t0; n.data = RR.num(desde) + cola; const paso = (t) => { t0 ??= t; const u = Math.min(1, (t - t0) / dura), v = Math.round(desde + (fin - desde) * (1 - (1 - u) ** 3)); n.data = RR.num(v) + cola; if (u < 1 && el.isConnected) requestAnimationFrame(paso); }; requestAnimationFrame(paso); };
/* las barras de horas crecen todas a la vez, a la velocidad a la que pasó la mañana, y la línea de ahora las va empujando */
const manana = (filas, linea) => { const bs = filas.flatMap((f) => [...f.querySelectorAll('i:not(.prev,.p)')]); if (!bs.length) return; const L = bs.map((b) => { const c = b.parentElement.clientWidth || 1; return [b, b.offsetLeft / c * 100, b.offsetWidth / c * 100]; }), l0 = Math.min(...L.map((x) => x[1])), fin = Math.max(...L.map((x) => x[1] + x[2])), K = 1500 / Math.max(8, fin - l0);
  L.forEach(([b, l, w]) => { b.style.animation = 'none'; mueve(b, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { easing: 'linear', delay: 200 + (l - l0) * K, duration: Math.max(1, w * K) }); });
  if (linea) { const c = filas[0].clientWidth; mueve(linea, [{ transform: `translateX(${-(fin - l0) / 100 * c}px)` }, { transform: 'none' }], { easing: 'linear', delay: 200, duration: (fin - l0) * K }); } };
/* llegan andando: se desplazan y dan pasos cortos */
const anda = (e, x, dura, delay) => { mueve(e, [{ transform: `translateX(${x}px)` }, { transform: 'none' }], { duration: dura, delay, easing: 'cubic-bezier(.35,.1,.3,1)' }); const r = e.querySelector('.ret'); if (r) mueve(r, [{ transform: 'none' }, { transform: 'translateY(-5px) rotate(-1.5deg)' }, { transform: 'none' }, { transform: 'translateY(-5px) rotate(1.5deg)' }, { transform: 'none' }], { duration: 460, iterations: Math.max(1, Math.round(dura / 460)), delay, easing: 'ease-in-out' }); };
const escalera = (xs, k, paso, o) => xs.forEach((e, i) => mueve(e, [k, {}], { delay: Math.min(900, i * paso), ...o }));
let vistoMundo = '';
RR.alPintar = (main, nueva, cambia) => {
  const c = main.querySelector('.h-mundo'); if (c) RR.mundo(c, c.dataset.mundo); else if (peli && !main.querySelector('[data-mundo]')) { peli.ve?.pause(); if (!peli.llegada) peli = null; }
  if (!vive()) return; const q = (s) => [...main.querySelectorAll(s)];
  if (nueva && conPeli()) { const s = main.querySelector('.cab-s'), n = s?.querySelector('img')?.src.match(/bandas\/(.+)\.webp/)?.[1]; if (n) { const v = video(`banda-${n}`); v.onerror = () => v.remove(); v.addEventListener('playing', () => { v.style.opacity = 1; }, { once: true }); s.append(v); toca(v); } }
  if (c && !nueva && vistoMundo && vistoMundo !== c.dataset.mundo) cuenta(c.querySelector('.emp-f>.cif'), 0, 900); vistoMundo = c?.dataset.mundo || vistoMundo;
  if (nueva || cambia) {
    const fs = q('.fd-f .jp'); if (fs.length) manana(fs, main.querySelector('.fd>.ahora')); const hs = q('.h-fila .t'); if (hs.length) manana(hs); const po = q('.po-d .jp'); if (po.length) manana(po, po[0].querySelector('s'));
    q('.tb-t').forEach((t, i) => { const im = t.querySelector('img'), p = Number(getComputedStyle(t).getPropertyValue('--p')); if (im && p) mueve(im, [{ left: '10%' }, {}], { duration: 450 + p * 260, delay: 120 + i * 70, easing: 'cubic-bezier(.4,0,.15,1)' }); [...t.querySelectorAll('s.h')].forEach((x, j) => { if (p) mueve(x, [{ background: 'var(--superficie)', boxShadow: 'inset 0 0 0 2px var(--linea-2)' }, {}], { delay: 120 + i * 70 + (450 + p * 260) * Math.min(1, (j + .5) / p), duration: 160 }); }); const r = t.querySelector(':scope>i'); if (r && p) { r.style.animation = 'none'; mueve(r, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 450 + p * 260, delay: 120 + i * 70, easing: 'cubic-bezier(.4,0,.15,1)' }); } });
    q('.via-l').forEach((v, i) => { const w = v.clientWidth, d = 60 + i * 90, r = v.querySelector('.va'), T = (x) => 420 + x / w * 1300; if (r) { r.style.animation = 'none'; mueve(r, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: T(r.offsetWidth), delay: d, easing: 'cubic-bezier(.35,.1,.3,1)' }); } [...v.children].filter((e) => e.matches('span:not(:first-of-type)')).forEach((e) => { const x = parseFloat(e.style.left) / 100 * w; anda(e, -x, T(x), d); mueve(e.nextElementSibling, [{ opacity: 0 }, { opacity: 1 }], { delay: d + T(x) - 120, duration: 260 }); }); });
    q('.clm-pista').forEach((p) => escalera([...p.querySelectorAll('.cara')].sort((a, b) => parseFloat(a.style.left) - parseFloat(b.style.left)), { opacity: 0, transform: 'translateY(-26px)' }, 60, { duration: 420 }));
    q('.com-rej').forEach((p) => escalera([...p.children], { opacity: 0, transform: 'scale(.3)' }, 9, { duration: 340 }));
    q('.org-g,.falta-g').forEach((p) => escalera([...p.querySelectorAll('.ret')], { transform: 'translateY(60%)', opacity: 0 }, 45));
    escalera(q('.caso .ret'), { transform: 'translateY(55%)' }, 80, { duration: 620 });
    q('.cab-n .cif,.fam .h .cif,.emp-f>.cif,.pieza .fino,.pieza .cif').forEach((e) => { if (e.closest('.vn,.via')) return; if (cabe(e)) cuenta(e); else alVer(e, () => cuenta(e)); });
    /* lo que queda más abajo espera a que llegues para dibujarse */
    if (nueva) q('.pieza,.gru,.h-abajo>section').filter((s) => s.getBoundingClientRect().top > innerHeight - 60).forEach((s) => { const as = s.getAnimations({ subtree: true }).filter((a) => a.playState !== 'finished'); if (!as.length) return; as.forEach((a) => a.pause()); alVer(s, () => as.forEach((a) => a.play())); });
  }
};
})();
