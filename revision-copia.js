// Solo en la copia de prueba (la añade herramientas/subir-rrhh-prueba.mjs antes de revision.js). Ayuda al botón «Corregir»:
// dice en qué pantalla, pestaña y bloque está quien corrige, lo deja usar dentro de las ventanas y enlaza las tres páginas.
(() => {
  const txt = (e) => (e?.textContent || '').replace(/\s+/g, ' ').trim();
  const PAG = { portal: 'Portal del empleado', terminal: 'Terminal de fichar' }[location.pathname.split('/').pop().replace('.html', '')] || '';
  const donde = (t) => {
    const b = document.body.dataset, main = document.getElementById('vista'), hoja = document.querySelector('dialog.hoja[open]');
    const h = txt(main?.querySelector('h1')) || txt(document.querySelector('nav [aria-current="page"]')) || 'Inicio', pes = txt(main?.querySelector('.pes [aria-pressed="true"],.pes [aria-selected="true"]'));
    b.revPagina = [PAG, location.hash.startsWith('#/hoy') ? 'Hoy' : location.hash.startsWith('#/personas/plantilla') ? 'Plantilla' : h, pes].filter(Boolean).join(' · ');
    const s = t?.closest?.('section,.gru,tr'), dentro = hoja && (!t || hoja.contains(t));
    b.revSeccion = dentro ? `Ventana «${hoja.getAttribute('aria-label') || ''}»` : txt(s?.querySelector('h2,h3,b'));
    b.revUrl = location.hash.slice(1);
  };
  addEventListener('click', (e) => { if (!e.target.closest?.('.rev')) donde(e.target); else if (e.target.closest('.rev-fab,[data-solo]')) donde(null); }, true);
  // una ventana modal deja inerte lo de fuera: mientras hay una abierta, el botón vive dentro
  const rev = () => document.querySelector('.rev') || guardado; let guardado = null;
  const coloca = () => { const r = rev(); if (!r) return; guardado = r; const casa = document.querySelector('dialog.hoja[open]') || document.body; if (r.parentElement !== casa) casa.append(r); };
  const pie = () => { const p = document.querySelector('.pie-demo'); if (p && !p.querySelector('a')) p.insertAdjacentHTML('beforeend', ` Mira también: ${[['index.html', 'la gestión'], ['portal.html', 'el portal del empleado'], ['terminal.html', 'el terminal de fichar']].map(([u, t]) => `<a href="${u}" style="text-decoration:underline;display:inline-block;padding:4px 0">${t}</a>`).join(', ')}.`); };
  new MutationObserver(() => { coloca(); pie(); }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('close', coloca, true); pie();
  const c = document.createElement('style');
  c.textContent = `.rev{--rev-m:#172124!important;--rev-c:#135E73!important;--rev-p:#F7F6F3!important;--rev-t2:#4F5B5F!important;color-scheme:light} .rev .rev-nombre,.rev .rev-texto{background:#fff!important;color:#172124!important;border-color:#B9B1A5!important} .rev :is(.rev-fab,.rev-b,.rev-x,.rev-texto,.rev-nombre,.rev-senal,.rev-guia button){border-radius:8px} .rev :is(.rev-hoja,.rev-pista,.rev-guia){border-radius:12px} .rev .rev-senal span{text-transform:none;letter-spacing:0} .rev .rev-fab{min-height:48px;font-size:16px;font-weight:640;padding:0 16px 0 13px} @media (min-width:1040px){.rev .rev-fab{right:28px;bottom:20px}}`;
  document.head.append(c);
})();
