/* Datos inventados y siempre iguales (semilla fija). Ninguna persona, importe o regla es real. */
(() => {
'use strict';
const RR = window.RR;
/* azar con semilla */
RR.azar = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const az = RR.azar(2027), de = (xs) => xs[Math.floor(az() * xs.length)];

RR.empresas = [
  { k: 'mava2000', nombre: 'Mava 2000', sigla: 'MV', iso: 'mava2000-iso.svg', c: '#6E72E8', convenio: 'Construcción (Madrid)', cc: 'MV-100', centros: ['Obra Guadalajara', 'Obra Pinto Norte', 'Oficina de Pinto'] },
  { k: 'soto-ecotrans', nombre: 'Soto-Ecotrans', sigla: 'SE', iso: 'soto-ecotrans-iso.svg', c: '#7FA82A', convenio: 'Transporte de mercancías', cc: 'SE-200', centros: ['Base de Pinto', 'Base de Toledo'] },
  { k: 'guica', nombre: 'Guica', sigla: 'GU', iso: 'guica-iso.png', c: '#1D93D1', convenio: 'Industria química', cc: 'GU-300', centros: ['Fábrica', 'Oficina de Pinto'] },
  { k: 'reciclados-soto', nombre: 'Reciclados Soto', sigla: 'RS', iso: 'reciclados-soto-iso.svg', c: '#5F8A24', convenio: 'Construcción (Madrid)', cc: 'RS-400', centros: ['Planta de hormigón'] },
  { k: 'stam', nombre: 'Stam', sigla: 'ST', c: '#3F6FE0', convenio: 'Construcción (Madrid)', cc: 'ST-500', centros: ['Parque de maquinaria'] },
  { k: 'zentromachine', nombre: 'Zentromachine', sigla: 'ZM', iso: 'zentromachine-iso.svg', c: '#C93A03', convenio: 'Comercio del metal', cc: 'ZM-600', centros: ['Campa de Pinto'] },
  { k: 'orbita', nombre: 'Órbita', sigla: 'ÓR', c: '#1E9E94', convenio: 'Oficinas y despachos', cc: 'OR-700', centros: ['Oficina de Pinto'] },
  { k: 'reverso', nombre: 'Reverso', sigla: 'RE', iso: 'reverso-iso.svg', c: '#6E9A3A', convenio: 'Construcción (Madrid)', cc: 'RE-800', centros: ['Finca de restauración'] },
  { k: 'evorabeja', nombre: 'Évora Beja', sigla: 'ÉB', iso: 'evorabeja-iso.png', c: '#A07A3A', convenio: 'Oficinas y despachos', cc: 'EB-900', centros: ['Oficina de Pinto'] },
];
const GRUPO = { k: 'grupo', nombre: 'Grupo Soto', sigla: 'GS', iso: 'gs-iso.png', c: '#135E73', centros: [] };
RR.empresa = (k) => RR.empresas.find((e) => e.k === k) || GRUPO;

const NOM = 'Álvaro,Marta,Rubén,Nuria,Iván,Sonia,Óscar,Beatriz,Víctor,Elena,Raúl,Cristina,Hugo,Patricia,Andrés,Silvia,Jorge,Lucía,Marcos,Inés,Adrián,Rocío,Samuel,Teresa,Emilio,Noelia,Gabriel,Carmen,Ángel,Irene,Julián,Verónica,Mihai,Ionela,Youssef,Fátima,Kevin,Daniela'.split(',');
const AP1 = 'Navarro,Cano,Prieto,Molina,Vega,Cortés,Rubio,Lozano,Pascual,Nieto,Santos,Crespo,Vidal,Campos,Reyes,Arias,Peña,Durán,Moya,Bravo,Gallego,Parra,Soler,Montero,Ibarra,Popescu,Amrani,Rojas'.split(',');
const AP2 = 'Ruiz,Díaz,León,Marín,Serrano,Blanco,Castro,Ortiz,Gil,Medina,Flores,Cabrera,Aguilar,Roldán,Pardo,Luna'.split(',');
/* puestos: [puesto, área, entrada, salida, pausa h, bruto anual, requisitos] */
const PU = {
  mava2000: [['Oficial 1.ª de obra', 'Obra', 7, 16, 1, 25800], ['Peón especialista', 'Obra', 7, 16, 1, 22100], ['Encofrador', 'Obra', 7, 16, 1, 25100], ['Gruista', 'Obra', 7, 16, 1, 27200], ['Maquinista', 'Obra', 7, 16, 1, 26900], ['Encargado de obra', 'Obra', 7, 16.5, 1, 32400], ['Técnico de estudios', 'Oficina técnica', 8, 17, 1, 34100]],
  'soto-ecotrans': [['Conductor de bañera', 'Transporte', 6, 15, 1, 27600], ['Conductor de portacontenedores', 'Transporte', 5.5, 14.5, 1, 27900], ['Conductor de noche', 'Transporte', 21, 30, 1, 30200], ['Jefe de tráfico', 'Tráfico', 6.5, 15.5, 1, 33800], ['Mecánico', 'Taller', 8, 17, 1, 26300]],
  guica: [['Operario de envasado', 'Producción', 6, 14, .5, 23200], ['Operario de envasado', 'Producción', 14, 22, .5, 23900], ['Técnica de laboratorio', 'Laboratorio', 8, 17, 1, 30500], ['Comercial', 'Ventas', 9, 18, 1, 29800], ['Mozo de almacén', 'Almacén', 8, 17, 1, 22400]],
  'reciclados-soto': [['Operador de planta', 'Planta', 6, 15, 1, 26800], ['Conductor de hormigonera', 'Transporte', 6.5, 15.5, 1, 27400], ['Laborante', 'Calidad', 8, 17, 1, 25200]],
  stam: [['Mecánico de maquinaria', 'Taller', 8, 17, 1, 27100], ['Técnico de alquiler', 'Mostrador', 8, 17, 1, 25900], ['Conductor de góndola', 'Transporte', 6, 15, 1, 28900]],
  zentromachine: [['Comercial de maquinaria', 'Ventas', 9, 18, 1, 31200], ['Preparador de maquinaria', 'Campa', 8, 17, 1, 24300], ['Administrativa', 'Administración', 8, 17, 1, 23800]],
  orbita: [['Agente de alquiler', 'Mostrador', 8, 17, 1, 23100]], reverso: [['Maquinista de restauración', 'Campo', 7, 16, 1, 27000]], evorabeja: [['Gestora inmobiliaria', 'Gestión', 9, 18, 1, 28700]],
};
const REP = { mava2000: 21, 'soto-ecotrans': 19, guica: 12, 'reciclados-soto': 8, stam: 7, zentromachine: 6, orbita: 3, reverso: 4, evorabeja: 2 };
const REQ = { Obra: ['Reconocimiento médico', 'Formación PRL 20 h', 'EPI entregado', 'TPC'], Transporte: ['Reconocimiento médico', 'CAP', 'Permiso C+E', 'Tarjeta de tacógrafo'], Campo: ['Reconocimiento médico', 'Formación PRL 20 h', 'EPI entregado', 'Carné de maquinista'], Planta: ['Reconocimiento médico', 'Formación PRL 20 h', 'EPI entregado', 'Espacios confinados'], Producción: ['Reconocimiento médico', 'Productos químicos', 'EPI entregado', 'Carretilla'], Taller: ['Reconocimiento médico', 'Formación PRL 20 h', 'EPI entregado', 'Trabajos eléctricos'] };
const LETRA = 'TRWAGMYFPDXBNJZSQVHLCKE';
const gente = []; const usados = new Set();
const crea = (x) => { const id = gente.length + 1, num = 10000000 + Math.floor(az() * 8e7); const p = { id, codigo: String(1000 + id * 7), dni: `${num}${LETRA[num % 23]}`, ...x }; const req = REQ[p.area] || ['Reconocimiento médico', 'Formación PRL 6 h', 'Pantallas de datos', 'Protección de datos']; p.req = req.map((r, i) => ({ r, vence: RR.mas(RR.HOY, Math.floor(60 + az() * 640) + i * 9) })); p.nuss = `28 ${10000000 + Math.floor(az() * 8e7)} ${10 + Math.floor(az() * 89)}`; p.iban = `ES•• •••• •••• •••• ${1000 + Math.floor(az() * 8999)}`; p.tel = `600 ${100 + Math.floor(az() * 899)} ${100 + Math.floor(az() * 899)}`; p.correo = `${(p.nombre + '.' + p.ap.split(' ')[0]).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')}@ejemplo.test`; p.vac = { dev: 22, usados: 11 + Math.floor(az() * 9), reserv: 0, apro: az() < .5 ? 2 : 0 }; p.estado = 'trabaja'; gente.push(p); return p; };
/* fijos: los que salen en las historias */
crea({ nombre: 'Laura', ap: 'Méndez Ríos', emp: 'evorabeja', puesto: 'Responsable de RRHH', area: 'Recursos Humanos', centro: 'Oficina de Pinto', alta: '2015-03-02', ini: 8, fin: 17, pausa: 1, bruto: 39800, jornada: 100, contrato: 'Indefinido', jefe: null });
crea({ nombre: 'Tomás', ap: 'Herrero Gil', emp: 'mava2000', puesto: 'Jefe de obra', area: 'Obra', centro: 'Obra Guadalajara', alta: '2011-09-12', ini: 7, fin: 16, pausa: 1, bruto: 43600, jornada: 100, contrato: 'Indefinido', jefe: 1 });
crea({ nombre: 'Pilar', ap: 'Sanz Ortega', emp: 'evorabeja', puesto: 'Técnica de nóminas', area: 'Recursos Humanos', centro: 'Oficina de Pinto', alta: '2018-06-18', ini: 8, fin: 17, pausa: 1, bruto: 31200, jornada: 100, contrato: 'Indefinido', jefe: 1 });
crea({ nombre: 'Nerea', ap: 'Ibáñez Soler', emp: 'mava2000', puesto: 'Gruista', area: 'Obra', centro: 'Obra Guadalajara', alta: '2019-04-08', ini: 7, fin: 16, pausa: 1, bruto: 27200, jornada: 100, contrato: 'Indefinido', jefe: 2 });
Object.keys(REP).forEach((k) => { const e = RR.empresa(k); let jefe = k === 'mava2000' ? 2 : null; for (let i = 0; i < REP[k]; i++) { const b = PU[k][i % PU[k].length]; let nombre, ap; do { nombre = de(NOM); ap = `${de(AP1)} ${de(AP2)}`; } while (usados.has(nombre + ap.split(' ')[0])); usados.add(nombre + ap.split(' ')[0]); const año = 2009 + Math.floor(az() * 17), centro = b[1] === 'Oficina técnica' || b[1] === 'Ventas' && k === 'guica' ? e.centros[e.centros.length - 1] : e.centros[i % Math.max(1, e.centros.length - (k === 'mava2000' || k === 'guica' ? 1 : 0))]; const p = crea({ nombre, ap, emp: k, puesto: b[0], area: b[1], centro, alta: `${año}-${String(1 + Math.floor(az() * 12)).padStart(2, '0')}-${String(1 + Math.floor(az() * 28)).padStart(2, '0')}`, ini: b[2], fin: b[3], pausa: b[4], bruto: Math.round(b[5] * (1 + (2026 - año) * .006) / 10) * 10, jornada: i % 9 === 8 ? 75 : 100, contrato: i % 7 === 6 ? 'Temporal' : i % 11 === 10 ? 'Fijo discontinuo' : 'Indefinido', jefe }); if (p.contrato === 'Temporal') p.alta = `2026-0${3 + i % 6}-${10 + i % 18}`; if (!jefe) { jefe = p.id; p.jefe = 1; } } });
RR.gente = gente;
RR.persona = (id) => gente.find((p) => p.id === Number(id)) || gente[0];
/* equipo de Tomás (papel de responsable) */
RR.equipo = () => gente.filter((p) => p.jefe === 2 && p.centro === 'Obra Guadalajara');
RR.plantilla = () => (RR.rol === 'responsable' ? RR.equipo() : gente).filter((p) => !RR.emp || p.emp === RR.emp);

/* retrato de cada uno: figuras 3D del mundo del vídeo corporativo, por empresa y puesto (assets/img/gente) */
const ELLAS = new Set('Laura,Pilar,Nerea,Marta,Nuria,Sonia,Beatriz,Elena,Cristina,Patricia,Silvia,Lucía,Inés,Rocío,Teresa,Noelia,Carmen,Irene,Verónica,Ionela,Fátima,Daniela'.split(',')), OFICINA = new Set(['Oficina técnica', 'Tráfico', 'Laboratorio', 'Ventas', 'Mostrador', 'Administración', 'Recursos Humanos', 'Gestión', 'Calidad']), van = {};
gente.forEach((p) => { const m = ELLAS.has(p.nombre), of = OFICINA.has(p.area), xs = of ? (m ? ['m4', 'm5', 'm6', 'm7', 'm8'] : ['h0', 'h1', 'h2', 'h3']) : (m ? ['m3', 'm4'] : ['h0', 'h1', 'h2']), c = (of ? 'oficina' : p.emp) + m; van[c] = (van[c] ?? -1) + 1; p.img = `${of ? 'oficina' : p.emp}-${xs[van[c] % xs.length]}`; });
gente[0].img = 'oficina-m4'; gente[1].img = 'mava2000-h0'; gente[3].img = 'mava2000-m3';
gente[3].hoyEn = 'Oficina de Pinto'; // con la tarjeta caducada no puede estar en la obra

/* requisitos: algunos vencidos o a punto (con su historia) */
const nerea = gente[3]; nerea.req[3].vence = '2026-12-19'; nerea.vac = { dev: 22, usados: 14, reserv: 3, apro: 0 };
gente.filter((p) => p.id > 4).forEach((p, i) => { if (i % 13 === 4) p.req[i % 4].vence = RR.mas(RR.HOY, -(3 + i % 9)); else if (i % 8 === 2) p.req[(i + 1) % 4].vence = RR.mas(RR.HOY, 6 + (i % 5) * 5); });
RR.reqEstado = (v) => { const n = RR.dif(RR.HOY, v); return n < 0 ? 'mal' : n <= 30 ? 'ojo' : 'ok'; };
RR.apto = (p) => { const e = p.req.map((r) => RR.reqEstado(r.vence)); return e.includes('mal') ? 'mal' : e.includes('ojo') ? 'ojo' : 'ok'; };
gente.forEach((p) => { if (p.centro.startsWith('Obra') && RR.apto(p) === 'mal') p.hoyEn = 'Oficina de Pinto'; });   // sin los papeles en regla, hoy no pisa la obra
RR.completo = (p) => Math.round((p.req.filter((r) => RR.reqEstado(r.vence) !== 'mal').length / p.req.length) * 100);

/* cómo está cada uno hoy y qué ha fichado (horas decimales; una salida null = sigue dentro) */
gente.forEach((p, i) => {
  if ([9, 24, 41, 58, 66].includes(i)) p.estado = 'vacaciones'; else if ([15, 33, 52].includes(i)) p.estado = 'baja'; else if (i === 47) p.estado = 'permiso';
  const r = RR.azar(p.id * 31), v = () => (r() - .5) * .22; p.marcas = [];
  if (p.estado !== 'trabaja') return;
  if (p.ini >= 20) { p.marcas = [[p.ini - 24 + v(), 1 + v()], [2 + v(), p.fin - 24 + v()]]; p.estado = 'salio'; return; }             // turno de noche: ya ha salido
  if (p.ini > RR.AHORA) { p.estado = 'luego'; return; }
  if ([19, 37].includes(i)) { p.estado = 'falta'; return; }                                                          // no ha fichado
  const e = p.ini + v() + (i === 28 ? .62 : 0); if (p.ini <= 7.5) { const a = 9.5 + v(); p.marcas = [[e, a], [a + .5, null]]; } else p.marcas = [[e, null]];
  if ([12, 44].includes(i)) p.olvido = true;                                                                          // ayer se dejó la salida abierta
  if (i === 28) p.tarde = true;
});
RR.ESTADO = { trabaja: ['Trabajando', ''], vacaciones: ['De vacaciones', 'ac'], baja: ['De baja', 'ojo'], permiso: ['Con permiso', 'ac'], falta: ['Sin fichar', 'mal'], salio: ['Turno terminado', ''], luego: ['Entra más tarde', ''] };
/* horas de un día cualquiera de diciembre, siempre las mismas: {prev, real, ext, tipo} */
const FIESTAS = RR.FIESTAS = { '2026-12-07': 'Inmaculada (traslado)', '2026-12-08': 'Inmaculada', '2026-12-25': 'Navidad', '2027-01-01': 'Año Nuevo', '2027-01-06': 'Reyes', '2027-03-25': 'Jueves Santo', '2027-03-26': 'Viernes Santo', '2027-05-01': 'Fiesta del Trabajo', '2027-10-12': 'Fiesta Nacional', '2027-11-01': 'Todos los Santos', '2027-12-06': 'Constitución', '2027-12-08': 'Inmaculada', '2027-12-25': 'Navidad' };
delete FIESTAS['2026-12-07'];
RR.laborable = (s) => ![0, 6].includes(RR.dsem(s)) && !FIESTAS[s];
RR.dia = (p, s) => { if (!RR.laborable(s)) return { prev: 0, real: 0, ext: 0, tipo: FIESTAS[s] ? 'festivo' : 'libre' }; const base = (p.fin - p.ini - p.pausa) * (p.jornada / 100), n = RR.dif('2026-01-01', s), r = RR.azar(p.id * 997 + n)(); if (s >= RR.HOY) return { prev: base, real: null, ext: 0, tipo: 'futuro' }; if (p.estado === 'baja' && n > 340 + (p.id % 9)) return { prev: base, real: 0, ext: 0, tipo: 'baja' }; if (p.estado === 'vacaciones' && RR.dif(s, RR.HOY) < 3) return { prev: base, real: 0, ext: 0, tipo: 'vacaciones' }; if (p.olvido && s === RR.mas(RR.HOY, -1)) return { prev: base, real: null, ext: 0, tipo: 'olvido' }; const ext = r > .9 ? Math.round((r - .9) * 40) / 2 : 0, f = r < .05 ? -.5 : 0; return { prev: base, real: base + f + ext, ext, tipo: 'trabajo' }; };
RR.diasMes = (a, m) => Array.from({ length: new Date(Date.UTC(a, m, 0)).getUTCDate() }, (_, i) => `${a}-${String(m).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`);

/* peticiones de vacaciones y permisos */
RR.TIPOS = { vacaciones: ['Vacaciones', 'var(--dato-1)'], asuntos: ['Asuntos propios', 'var(--dato-2)'], permiso: ['Permiso retribuido', 'var(--dato-3)'], sinsueldo: ['Permiso sin sueldo', 'var(--dato-gris)'], baja: ['Baja médica', 'var(--dato-4)'] };
const obra = gente.filter((p) => p.centro === 'Obra Guadalajara' && p.id > 4);
RR.peticiones = [
  { id: 1, p: 4, tipo: 'vacaciones', de: '2026-12-30', a: '2027-01-04', pide: '2026-12-21', estado: 'pide', nota: 'Viaje con la familia' },
  { id: 2, p: obra[1].id, tipo: 'asuntos', de: '2027-01-08', a: '2027-01-08', pide: '2026-12-22', estado: 'pide', nota: '' },
  { id: 3, p: obra[3].id, tipo: 'vacaciones', de: '2026-12-28', a: '2027-01-05', pide: '2026-12-10', estado: 'ok', nota: '' },
  { id: 4, p: obra[5].id, tipo: 'permiso', de: '2026-12-29', a: '2026-12-29', pide: '2026-12-22', estado: 'pide', nota: 'Cita médica de un familiar', doc: true },
  { id: 5, p: obra[2].id, tipo: 'vacaciones', de: '2026-12-24', a: '2026-12-31', pide: '2026-12-02', estado: 'ok', nota: '' },
  { id: 6, p: gente[30].id, tipo: 'vacaciones', de: '2027-01-11', a: '2027-01-15', pide: '2026-12-22', estado: 'pide', nota: '' },
  { id: 7, p: gente[45].id, tipo: 'sinsueldo', de: '2027-01-18', a: '2027-01-22', pide: '2026-12-20', estado: 'pide', nota: 'Mudanza' },
];
/* bajas médicas abiertas */
RR.bajas = gente.filter((p) => p.estado === 'baja').map((p, i) => ({ id: i + 1, p: p.id, desde: ['2026-11-26', '2026-12-14', '2026-10-05'][i], cont: ['Enfermedad común', 'Accidente de trabajo', 'Enfermedad común'][i], base: [68.4, 72.1, 61.9][i], parte: ['2027-01-04', '2026-12-28', '2026-12-24'][i] }));
/* documentos */
RR.documentos = [
  { id: 1, nombre: 'Contrato indefinido', de: 4, tipo: 'Contrato', fecha: '2019-04-08', vence: null, v: 1 }, { id: 2, nombre: 'Anexo de cambio de puesto', de: 4, tipo: 'Contrato', fecha: '2022-02-01', vence: null, v: 2 }, { id: 3, nombre: 'Reconocimiento médico 2026', de: 4, tipo: 'Prevención', fecha: '2026-03-12', vence: nerea.req[0].vence, v: 1 }, { id: 4, nombre: 'Tarjeta profesional de la construcción', de: 4, tipo: 'Prevención', fecha: '2021-12-19', vence: '2026-12-19', v: 1 }, { id: 5, nombre: 'Recibo de noviembre 2026', de: 4, tipo: 'Nómina', fecha: '2026-11-30', vence: null, v: 1 },
  ...gente.slice(5, 24).map((p, i) => ({ id: 6 + i, nombre: ['Certificado CAP', 'Contrato temporal', 'Permiso de conducir C+E', 'Entrega de EPI', 'Título de FP', 'Formación PRL 20 h'][i % 6], de: p.id, tipo: ['Prevención', 'Contrato', 'Prevención', 'Prevención', 'Formación', 'Prevención'][i % 6], fecha: RR.mas('2024-02-10', i * 41), vence: i % 6 === 4 ? null : p.req[i % 4].vence, v: 1 + (i % 3 === 0 ? 1 : 0) })),
];

/* lo que toca decidir hoy, según el papel. ir = hoja o ruta */
const T = [
  { id: 't1', r: ['rrhh', 'responsable'], ico: 'sol', tono: 'ac', t: 'Nerea Ibáñez pide 6 días de vacaciones', p: 'Del 30 de diciembre al 4 de enero, 3 laborables. Le quedarían 5.', acc: 'peticion:1', boton: 'Revisar', f: '6.02 23.02', vence: '2026-12-24', emp: 'mava2000' },
  { id: 't2', r: ['rrhh', 'responsable'], ico: 'casco', tono: 'mal', t: 'La TPC de Nerea Ibáñez caducó el 19 de diciembre', p: 'No puede entrar en la obra de Guadalajara hasta renovarla.', acc: '#/prevencion', boton: 'Ver requisito', f: '11.05 11.13', vence: '2026-12-19', emp: 'mava2000' },
  { id: 't3', r: ['rrhh', 'responsable', 'nominas'], ico: 'reloj', tono: 'ojo', t: 'Dos personas se fueron ayer sin fichar la salida', p: 'Sin la hora no se puede cerrar el parte de diciembre.', acc: '#/jornada/fichajes', boton: 'Corregir', f: '5.07', vence: '2026-12-23' },
  { id: 't4', r: ['rrhh'], ico: 'contrato', tono: 'ojo', t: `El contrato de ${RR.nom(gente[10])} termina el 31 de diciembre`, p: 'Hay que decidir si se prorroga, se hace indefinido o acaba.', acc: 'vencimiento:11', boton: 'Decidir', f: '4.08', vence: '2026-12-31', emp: gente[10].emp },
  { id: 't5', r: ['rrhh', 'nominas'], ico: 'nomina', tono: 'ac', t: 'La nómina de diciembre se envía mañana a A3', p: 'Faltan 4 incidencias por revisar en Mava 2000 y Guica.', acc: '#/nomina/mes', boton: 'Ir al cierre', f: '8.11', vence: '2026-12-24' },
  { id: 't6', r: ['rrhh'], ico: 'entrar', tono: 'ac', t: 'Alta nueva en Reciclados Soto para el 7 de enero', p: 'Falta el reconocimiento médico.', acc: '#/personas/altas', boton: 'Ver alta', f: '4.01 4.15', vence: '2027-01-05', emp: 'reciclados-soto' },
  { id: 't7', r: ['rrhh'], ico: 'banco', tono: '', t: `${RR.nom(gente[21])} ha pedido cambiar su cuenta bancaria`, p: 'Sigue activa la anterior hasta que se compruebe la titularidad.', acc: 'cambio-cuenta:22', boton: 'Comprobar', f: '12.07', vence: '2026-12-29' },
  { id: 't8', r: ['direccion'], ico: 'grafica', tono: 'ac', t: 'El informe de noviembre está listo', p: 'El coste de personal sube un 2,1 % respecto a octubre.', acc: '#/informes/indicadores', boton: 'Abrir', f: '21.09', vence: '2026-12-23' },
  { id: 't9', r: ['direccion'], ico: 'persona', tono: '', t: 'Dos vacantes esperan tu autorización', p: 'Un conductor en Soto-Ecotrans y una técnica de laboratorio en Guica.', acc: '#/informes/presupuesto', boton: 'Ver', f: '1.14', vence: '2026-12-30' },
];
const DE = { t1: 4, t2: 4, t3: 13, t4: 11, t5: 3, t6: 60, t7: 22, t8: 3, t9: 1 }; T.forEach((t) => { t.per = gente[DE[t.id] - 1]; }); // a quién se ve en cada asunto
const hechas = new Set();
RR.tareas = () => T.filter((t) => t.r.includes(RR.rol) && !hechas.has(t.id) && (!RR.emp || !t.emp || t.emp === RR.emp)).sort((a, b) => (a.vence < b.vence ? -1 : 1));
RR.hecha = (id, si = true) => (si ? hechas.add(id) : hechas.delete(id));
})();
