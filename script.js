/* =========================================================
   Diseño de Bases de Datos · BDMuseo — lógica de la presentación
   ========================================================= */
(() => {
'use strict';

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SVGNS = 'http://www.w3.org/2000/svg';
function svg(tag, attrs = {}, parent) {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function h(tag, attrs = {}, html = '') {
  const e = document.createElement(tag);
  for (const k in attrs) {
    if (k === 'style') e.style.cssText = attrs[k];
    else e.setAttribute(k, attrs[k]);
  }
  if (html) e.innerHTML = html;
  return e;
}

/* =========================================================
   DATOS DEL MODELO (extraídos del script SQL, el GDF y el esquema)
   ========================================================= */

// Color de cada entidad (coherente en GDF, tarjetas y listados)
const C = {
  artistas: '#e879f9', estilos: '#2dd4bf', tiposobras: '#38bdf8', salas: '#a3e635',
  obras: '#fbbf24', obrasmasbuscadas: '#a78bfa', restaurador: '#34d399', revisiones: '#60a5fa',
  empsegur: '#f472b6', cambiocontrasena: '#fb7185', restauraciones: '#f97316'
};

const ENTS = [
  { key: 'artistas', n: 'ARTISTAS', id: 'codartista', attrs: ['codartista', 'nomartista', 'fecnacim', 'fecfallec', 'biografia'],
    desc: 'Contendrá la información de los autores de las obras: nombre, fechas de nacimiento y fallecimiento y biografía.' },
  { key: 'estilos', n: 'ESTILOS', id: 'codestilo', attrs: ['codestilo', 'desestilo', 'epoca'],
    desc: 'Contendrá los estilos artísticos con los que se clasifican las obras (surrealismo, impresionismo…).' },
  { key: 'tiposobras', n: 'TIPOSOBRAS', id: 'codtipo', attrs: ['codtipo', 'destipo'],
    desc: 'Contendrá los tipos de obra que gestiona el museo (pintura, escultura…).' },
  { key: 'salas', n: 'SALAS', id: 'codsala', attrs: ['codsala', 'nomsala', 'ubicacion'],
    desc: 'Contendrá los espacios del museo: salas de exposición, almacenes y despachos de restauración.' },
  { key: 'obras', n: 'OBRAS', id: 'codobra', attrs: ['codobra', 'nombreobra', 'valoracion', 'nrestauraciones', 'estado', 'sigrevision', 'fecadquisicion'],
    desc: 'Contendrá la información de cada una de las obras que forman parte del fondo del museo.' },
  { key: 'obrasmasbuscadas', n: 'OBRASMASBUSCADAS', id: 'codobrabuscada', attrs: ['codobrabuscada', 'nomobrabuscada'],
    desc: 'Contendrá las obras que el museo tiene interés en localizar o adquirir.' },
  { key: 'restaurador', n: 'RESTAURADORES', id: 'codres', attrs: ['codres', 'nomres', 'ape1res', 'ape2res', 'especialidad'],
    desc: 'Contendrá los datos de los restauradores que revisan y restauran las obras.' },
  { key: 'revisiones', n: 'REVISIONES', id: 'codrevision', attrs: ['codrevision', 'fecharevision', 'observaciones'],
    desc: 'Contendrá cada revisión realizada a una obra por un restaurador, con sus observaciones.' },
  { key: 'empsegur', n: 'EMPSEGUR', id: 'codsegur', attrs: ['codsegur', 'nomsegur', 'ape1segur', 'ape2segur', 'dnisegur', 'nomusuario', 'contrasena'],
    desc: 'Contendrá los empleados de seguridad, sus credenciales y la sala que vigilan.' },
  { key: 'cambiocontrasena', n: 'CAMBIOCONTRASEÑA', id: 'codsegur + fechacambio', weak: true, attrs: ['fechacambio', 'contrasenaold', 'observaciones'],
    desc: 'Entidad débil de EMPSEGUR. Contendrá el historial de cambios de contraseña de cada empleado.' }
];

// Listado de atributos (fase 3, paso E): [atributo, identificador, dominio, descripción]
const ATTRS = {
  ARTISTAS: [
    ['codartista', 'SÍ', 'numérico', 'Identificará de forma única y mediante un número a cada artista.'],
    ['nomartista', 'NO', 'texto (50)', 'Nombre del artista.'],
    ['fecnacim', 'NO', 'fecha', 'Fecha de nacimiento del artista.'],
    ['fecfallec', 'NO', 'fecha', 'Fecha de fallecimiento del artista.'],
    ['biografia', 'NO', 'texto largo', 'Biografía del artista.']],
  ESTILOS: [
    ['codestilo', 'SÍ', 'numérico', 'Identificará de forma única cada estilo artístico.'],
    ['desestilo', 'NO', 'texto (100)', 'Nombre o descripción del estilo (BARROCO, POP…).'],
    ['epoca', 'NO', 'texto (50)', 'Época a la que pertenece el estilo.']],
  TIPOSOBRAS: [
    ['codtipo', 'SÍ', 'numérico', 'Identificará de forma única cada tipo de obra.'],
    ['destipo', 'NO', 'texto (50)', 'Descripción del tipo de obra (PINTURA, ESCULTURA).']],
  SALAS: [
    ['codsala', 'SÍ', 'numérico', 'Identificará de forma única cada sala del museo.'],
    ['nomsala', 'NO', 'texto (50)', 'Nombre de la sala.'],
    ['ubicacion', 'NO', 'texto (3)', 'Código de ubicación de la sala dentro del edificio (p. ej. 101).']],
  OBRAS: [
    ['codobra', 'SÍ', 'numérico', 'Identificará de forma única cada obra del museo.'],
    ['nombreobra', 'NO', 'texto (100)', 'Título de la obra.'],
    ['valoracion', 'NO', 'decimal (19,2)', 'Valor económico estimado de la obra.'],
    ['nrestauraciones', 'NO', 'numérico ≥ 0', 'Número de restauraciones que ha recibido la obra.'],
    ['estado', 'NO', 'conjunto', 'Estado de conservación: ok, def_1, def_2 o def_3.'],
    ['sigrevision', 'NO', 'fecha', 'Fecha prevista para la siguiente revisión.'],
    ['fecadquisicion', 'NO', 'fecha', 'Fecha en la que el museo adquirió la obra.']],
  OBRASMASBUSCADAS: [
    ['codobrabuscada', 'SÍ', 'numérico', 'Identificará de forma única cada obra buscada.'],
    ['nomobrabuscada', 'NO', 'texto (100)', 'Título de la obra que se busca.']],
  RESTAURADORES: [
    ['codres', 'SÍ', 'numérico', 'Identificará de forma única a cada restaurador.'],
    ['nomres', 'NO', 'texto (100)', 'Nombre del restaurador.'],
    ['ape1res', 'NO', 'texto (100)', 'Primer apellido.'],
    ['ape2res', 'NO', 'texto (100)', 'Segundo apellido.'],
    ['especialidad', 'NO', 'texto (20)', 'Especialidad del restaurador (un artista, un estilo…).']],
  REVISIONES: [
    ['codrevision', 'SÍ', 'numérico', 'Identificará de forma única cada revisión.'],
    ['fecharevision', 'NO', 'fecha', 'Fecha en la que se realizó la revisión.'],
    ['observaciones', 'NO', 'texto (400)', 'Observaciones del restaurador sobre la revisión.']],
  EMPSEGUR: [
    ['codsegur', 'SÍ', 'numérico', 'Identificará de forma única a cada empleado de seguridad.'],
    ['nomsegur', 'NO', 'texto (50)', 'Nombre del empleado.'],
    ['ape1segur', 'NO', 'texto (50)', 'Primer apellido.'],
    ['ape2segur', 'NO', 'texto (50)', 'Segundo apellido.'],
    ['dnisegur', 'NO', 'texto (9)', 'DNI del empleado.'],
    ['nomusuario', 'NO', 'texto (15)', 'Nombre de usuario para acceder al sistema.'],
    ['contrasena', 'NO', 'texto (15)', 'Contraseña actual del empleado.']],
  'CAMBIOCONTRASEÑA': [
    ['fechacambio', 'SÍ (discr.)', 'fecha', 'Discriminante: fecha del cambio. Junto con el empleado identifica el cambio.'],
    ['contrasenaold', 'NO', 'texto (15)', 'Contraseña que tenía antes del cambio.'],
    ['observaciones', 'NO', 'texto (200)', 'Observaciones sobre el cambio de contraseña.']],
  'restauran (N:M)': [
    ['fecinirest', 'SÍ (parte)', 'fecha', 'Fecha de inicio de la restauración. Forma parte del identificador de la relación.'],
    ['fecprevrest', 'NO', 'fecha', 'Fecha prevista de finalización.'],
    ['fecfinrest', 'NO', 'fecha', 'Fecha real de finalización.']]
};

// Relaciones (fase 2, paso B)
const RELS = [
  ['crean', 'ARTISTAS – OBRAS', '1:N', 'codobra → codartista'],
  ['pertenecen', 'ESTILOS – OBRAS', '1:N', 'codobra → codestilo'],
  ['son', 'TIPOSOBRAS – OBRAS', '1:N', 'codobra → codtipo'],
  ['están en', 'SALAS – OBRAS', '1:N', 'codobra → codsala'],
  ['crean', 'ARTISTAS – OBRASMASBUSCADAS', '1:N', 'codobrabuscada → codartista'],
  ['pertenecen', 'ESTILOS – OBRASMASBUSCADAS', '1:N', 'codobrabuscada → codestilo'],
  ['son', 'TIPOSOBRAS – OBRASMASBUSCADAS', '1:N', 'codobrabuscada → codtipo'],
  ['vigilan', 'SALAS – EMPSEGUR', '1:N', 'codsegur → codsala'],
  ['revisan', 'OBRAS – REVISIONES', '1:N', 'codrevision → codobra'],
  ['realizan', 'RESTAURADORES – REVISIONES', '1:N', 'codrevision → codres'],
  ['restauran', 'OBRAS – RESTAURADORES', 'N:M', 'codobra + codres + fecinirest → … (DF concatenada)'],
  ['registran', 'EMPSEGUR – CAMBIOCONTRASEÑA', '1:N débil', 'codsegur + fechacambio → … (DF concatenada)']
];

// 1:N → FK (fase 4, paso D)
const MAP1N = [
  ['crean', 'obras.codartista*'], ['pertenecen', 'obras.codestilo*'], ['son', 'obras.codtipo*'], ['están en', 'obras.codsala*'],
  ['crean', 'obrasmasbuscadas.codartista*'], ['pertenecen', 'obrasmasbuscadas.codestilo*'], ['son', 'obrasmasbuscadas.codtipo*'],
  ['vigilan', 'empsegur.codsala*'], ['revisan', 'revisiones.codobra*'], ['realizan', 'revisiones.codres*']
];

// Esquema relacional (copiado del .txt): [nombre, pk[], resto[] ; los que acaban en * son FK]
const SCHEMA = [
  ['ARTISTAS', ['codartista'], ['nomartista', 'fecnacim', 'fecfallec', 'biografia']],
  ['ESTILOS', ['codestilo'], ['desestilo', 'epoca']],
  ['TIPOSOBRAS', ['codtipo'], ['destipo']],
  ['SALAS', ['codsala'], ['nomsala', 'ubicacion']],
  ['RESTAURADOR', ['codres'], ['nomres', 'ape1res', 'ape2res', 'especialidad']],
  ['EMPSEGUR', ['codsegur'], ['nomsegur', 'ape1segur', 'ape2segur', 'dnisegur', 'nomusuario', 'contrasena', 'codsala*']],
  ['OBRAS', ['codobra'], ['nombreobra', 'valoracion', 'nrestauraciones', 'estado', 'sigrevision', 'fecadquisicion', 'codartista*', 'codtipo*', 'codestilo*', 'codsala*']],
  ['OBRASMASBUSCADAS', ['codobrabuscada'], ['nomobrabuscada', 'codtipo*', 'codestilo*', 'codartista*']],
  ['REVISIONES', ['codrevision'], ['fecharevision', 'observaciones', 'codobra*', 'codres*']],
  ['RESTAURACIONES', ['codobra*', 'codrestaurador*', 'fecinirest'], ['fecprevrest', 'fecfinrest']],
  ['CAMBIOCONTRASENA', ['codsegur*', 'fechacambio'], ['contrasenaold', 'observaciones']]
];
const FKREF = { codartista: 'ARTISTAS', codestilo: 'ESTILOS', codtipo: 'TIPOSOBRAS', codsala: 'SALAS', codres: 'RESTAURADOR',
  codrestaurador: 'RESTAURADOR', codobra: 'OBRAS', codsegur: 'EMPSEGUR' };

// Obras con sus datos (resultado de la consulta con JOIN)
const OBRAS = [
  [1, 'LA MASÍA', 'Joan Miró', 'PINTURA', 'DETALLISMO', 'primera sala'],
  [2, 'CABEZA DE FUMADOR', 'Joan Miró', 'PINTURA', 'SURREALISMO', 'primera sala'],
  [3, 'LA PERSISTENCIA DE LA MEMORIA', 'Salvador Dalí', 'PINTURA', 'SURREALISMO', 'segunda sala'],
  [4, 'TRITÓN ALADO', 'Salvador Dalí', 'ESCULTURA', 'SURREALISMO', 'tercera sala'],
  [5, 'ANGEL SURREALISTA', 'Salvador Dalí', 'ESCULTURA', 'SURREALISMO', 'tercera sala'],
  [6, 'LA SOMBRERERA', 'Eva Gonzales', 'PINTURA', 'IMPRESIONISMO', 'segunda sala'],
  [7, 'GRANJA EN REBAIS', 'Eva Gonzales', 'PINTURA', 'IMPRESIONISMO', 'primera sala'],
  [8, 'TE POR LA TARDE', 'Eva Gonzales', 'PINTURA', 'IMPRESIONISMO', 'quinta sala'],
  [9, 'EL TRIUNFO DE LA AURORA', 'Rafael Mengs', 'PINTURA', 'NEOCLASICISMO', 'cuarta sala'],
  [10, 'Obra sin nombre', null, 'PINTURA', 'REALISMO', 'segunda sala']
];

/* ---------- Tablas para el diagrama EER (tipos del script SQL) ---------- */
// flags: P = clave primaria, F = clave foránea, N = NOT NULL
const EER_TABLES = {
  obrasmasbuscadas: { x: 30, y: 300, cols: [['codobrabuscada', 'INT', 'PN'], ['nomobrabuscada', 'VARCHAR(100)', ''], ['codtipo', 'INT', 'F'], ['codestilo', 'INT', 'F'], ['codartista', 'INT', 'F']] },
  artistas: { x: 345, y: 30, cols: [['codartista', 'INT', 'PN'], ['nomartista', 'VARCHAR(50)', 'N'], ['fecnacim', 'DATE', ''], ['fecfallec', 'DATE', ''], ['biografia', 'MEDIUMTEXT', '']] },
  estilos: { x: 345, y: 300, cols: [['codestilo', 'INT', 'PN'], ['desestilo', 'VARCHAR(100)', 'N'], ['epoca', 'VARCHAR(50)', '']] },
  tiposobras: { x: 345, y: 520, cols: [['codtipo', 'INT', 'PN'], ['destipo', 'VARCHAR(50)', 'N']] },
  obras: { x: 680, y: 30, cols: [['codobra', 'INT', 'PN'], ['nombreobra', 'VARCHAR(100)', 'N'], ['codartista', 'INT', 'F'], ['codtipo', 'INT', 'F'], ['codestilo', 'INT', 'F'], ['valoracion', 'DECIMAL(19,2)', ''], ['codsala', 'INT', 'F'], ['nrestauraciones', 'TINYINT UNSIGNED', ''], ['estado', "SET('ok',…)", ''], ['sigrevision', 'DATE', ''], ['fecadquisicion', 'DATE', '']] },
  salas: { x: 680, y: 520, cols: [['codsala', 'INT', 'PN'], ['nomsala', 'VARCHAR(50)', ''], ['ubicacion', 'CHAR(3)', '']] },
  restauraciones: { x: 1005, y: 30, cols: [['codobra', 'INT', 'PFN'], ['codrestaurador', 'INT', 'PFN'], ['fecinirest', 'DATE', 'PN'], ['fecprevrest', 'DATE', ''], ['fecfinrest', 'DATE', '']] },
  revisiones: { x: 1005, y: 255, cols: [['codrevision', 'INT', 'PN'], ['codobra', 'INT', 'F'], ['codres', 'INT', 'F'], ['fecharevision', 'DATE', ''], ['observaciones', 'VARCHAR(400)', '']] },
  empsegur: { x: 1005, y: 480, cols: [['codsegur', 'INT', 'PN'], ['nomsegur', 'VARCHAR(50)', 'N'], ['ape1segur', 'VARCHAR(50)', 'N'], ['ape2segur', 'VARCHAR(50)', ''], ['dnisegur', 'CHAR(9)', ''], ['codsala', 'INT', 'F'], ['nomusuario', 'VARCHAR(15)', ''], ['contrasena', 'VARCHAR(15)', '']] },
  restaurador: { x: 1320, y: 150, cols: [['codres', 'INT', 'PN'], ['nomres', 'VARCHAR(100)', ''], ['ape1res', 'VARCHAR(100)', ''], ['ape2res', 'VARCHAR(100)', ''], ['especialidad', 'VARCHAR(20)', '']] },
  cambiocontrasena: { x: 1320, y: 560, cols: [['codsegur', 'INT', 'PFN'], ['fechacambio', 'DATE', 'PN'], ['contrasenaold', 'VARCHAR(15)', ''], ['observaciones', 'VARCHAR(200)', '']] }
};
// [tabla hija, columna FK, tabla padre, columna PK, x del carril, identificadora]
const EER_REL = [
  ['obrasmasbuscadas', 'codartista', 'artistas', 'codartista', 315, false],
  ['obrasmasbuscadas', 'codestilo', 'estilos', 'codestilo', 300, false],
  ['obrasmasbuscadas', 'codtipo', 'tiposobras', 'codtipo', 325, false],
  ['obras', 'codartista', 'artistas', 'codartista', 620, false],
  ['obras', 'codestilo', 'estilos', 'codestilo', 636, false],
  ['obras', 'codtipo', 'tiposobras', 'codtipo', 650, false],
  ['obras', 'codsala', 'salas', 'codsala', 664, false],
  ['restauraciones', 'codobra', 'obras', 'codobra', 955, true],
  ['revisiones', 'codobra', 'obras', 'codobra', 970, false],
  ['empsegur', 'codsala', 'salas', 'codsala', 985, false],
  ['restauraciones', 'codrestaurador', 'restaurador', 'codres', 1275, true],
  ['revisiones', 'codres', 'restaurador', 'codres', 1290, false],
  ['cambiocontrasena', 'codsegur', 'empsegur', 'codsegur', 1285, true]
];

/* ---------- GDF (transcrito de la imagen y verificado contra el SQL) ---------- */
// k: key = determinante, attr = atributo, comp = DF concatenada
const GDF_NODES = [
  // Empleados de seguridad
  { id: 'codsegur', x: 300, y: 60, k: 'key', c: C.empsegur },
  { id: 'nomsegur', x: 175, y: 140, k: 'attr', a: 'end' }, { id: 'ape1segur', x: 175, y: 185, k: 'attr', a: 'end' },
  { id: 'ape2segur', x: 175, y: 230, k: 'attr', a: 'end' }, { id: 'dnisegur', x: 175, y: 275, k: 'attr', a: 'end' },
  { id: 'nomusuario', x: 175, y: 320, k: 'attr', a: 'end' }, { id: 'contrasena', x: 175, y: 365, k: 'attr', a: 'end' },
  // Cambio de contraseña
  { id: 'fechacambio', x: 590, y: 60, k: 'key', c: C.cambiocontrasena },
  { id: 'cambio', label: 'cambio\ncontraseña', x: 470, y: 215, k: 'comp', c: C.cambiocontrasena },
  { id: 'contrasenaold', x: 385, y: 345, k: 'attr' },
  { id: 'obs_cc', label: 'observaciones\n(cambio contraseña)', x: 565, y: 345, k: 'attr' },
  // Obras más buscadas
  { id: 'codobrabuscada', x: 830, y: 60, k: 'key', c: C.obrasmasbuscadas },
  { id: 'nomobrabuscada', x: 960, y: 175, k: 'attr' },
  // Revisiones
  { id: 'codrevision', x: 1205, y: 60, k: 'key', c: C.revisiones },
  { id: 'fecharevision', x: 1365, y: 150, k: 'attr' },
  { id: 'obs_rev', label: 'observaciones\n(revisiones)', x: 1505, y: 70, k: 'attr' },
  // Restauradores
  { id: 'codres', x: 1385, y: 300, k: 'key', c: C.restaurador },
  { id: 'especialidad', x: 1520, y: 215, k: 'attr' }, { id: 'nomres', x: 1520, y: 260, k: 'attr' },
  { id: 'ape1res', x: 1520, y: 345, k: 'attr' }, { id: 'ape2res', x: 1520, y: 390, k: 'attr' },
  // Obras
  { id: 'codobra', x: 1000, y: 430, k: 'key', c: C.obras },
  { id: 'nombreobra', x: 1150, y: 280, k: 'attr', a: 'start' }, { id: 'valoracion', x: 1150, y: 322, k: 'attr', a: 'start' },
  { id: 'nrestauraciones', x: 1150, y: 364, k: 'attr', a: 'start' }, { id: 'estado', x: 1150, y: 406, k: 'attr', a: 'start' },
  { id: 'sigrevision', x: 1150, y: 448, k: 'attr', a: 'start' }, { id: 'fecadquisicion', x: 1150, y: 490, k: 'attr', a: 'start' },
  // Restauraciones
  { id: 'fecinirest', x: 1525, y: 520, k: 'key', c: C.restauraciones },
  { id: 'restauraciones', x: 1400, y: 640, k: 'comp', c: C.restauraciones },
  { id: 'fecprevrest', x: 1320, y: 790, k: 'attr' }, { id: 'fecfinrest', x: 1490, y: 790, k: 'attr' },
  // Determinantes compartidos
  { id: 'codsala', x: 300, y: 590, k: 'key', c: C.salas },
  { id: 'codestilo', x: 560, y: 590, k: 'key', c: C.estilos },
  { id: 'codtipo', x: 740, y: 590, k: 'key', c: C.tiposobras },
  { id: 'codartista', x: 920, y: 590, k: 'key', c: C.artistas },
  { id: 'nomsala', x: 220, y: 770, k: 'attr' }, { id: 'ubicacion', x: 370, y: 770, k: 'attr' },
  { id: 'desestilo', x: 505, y: 770, k: 'attr' }, { id: 'epoca', x: 625, y: 770, k: 'attr' },
  { id: 'destipo', x: 740, y: 770, k: 'attr' },
  { id: 'biografia', x: 855, y: 770, k: 'attr' }, { id: 'nomartista', x: 970, y: 770, k: 'attr' },
  { id: 'fecnacim', x: 1080, y: 770, k: 'attr' }, { id: 'fecfallec', x: 1185, y: 770, k: 'attr' }
];
const GDF_EDGES = [
  ['codsegur', 'nomsegur'], ['codsegur', 'ape1segur'], ['codsegur', 'ape2segur'], ['codsegur', 'dnisegur'],
  ['codsegur', 'nomusuario'], ['codsegur', 'contrasena'], ['codsegur', 'codsala'], ['codsegur', 'cambio'],
  ['fechacambio', 'cambio'], ['cambio', 'contrasenaold'], ['cambio', 'obs_cc'],
  ['codobrabuscada', 'nomobrabuscada'], ['codobrabuscada', 'codestilo'], ['codobrabuscada', 'codtipo'], ['codobrabuscada', 'codartista'],
  ['codrevision', 'fecharevision'], ['codrevision', 'obs_rev'], ['codrevision', 'codobra'], ['codrevision', 'codres'],
  ['codres', 'especialidad'], ['codres', 'nomres'], ['codres', 'ape1res'], ['codres', 'ape2res'],
  ['codres', 'restauraciones', 'codrestaurador'],
  ['codobra', 'nombreobra'], ['codobra', 'valoracion'], ['codobra', 'nrestauraciones'], ['codobra', 'estado'],
  ['codobra', 'sigrevision'], ['codobra', 'fecadquisicion'],
  ['codobra', 'codestilo'], ['codobra', 'codtipo'], ['codobra', 'codartista'], ['codobra', 'codsala'], ['codobra', 'restauraciones'],
  ['fecinirest', 'restauraciones'], ['restauraciones', 'fecprevrest'], ['restauraciones', 'fecfinrest'],
  ['codsala', 'nomsala'], ['codsala', 'ubicacion'],
  ['codestilo', 'desestilo'], ['codestilo', 'epoca'],
  ['codtipo', 'destipo'],
  ['codartista', 'biografia'], ['codartista', 'nomartista'], ['codartista', 'fecnacim'], ['codartista', 'fecfallec']
];

/* =========================================================
   CONSTRUCCIÓN DE CONTENIDO
   ========================================================= */

function buildObras() {
  const tb = $('#obrasRows'); if (!tb) return;
  OBRAS.forEach((r, i) => {
    const tr = h('tr', { class: 'anim', style: `--d:${0.75 + i * 0.05}s` });
    tr.innerHTML = r.map((v, j) => j === 0 ? `<td class="num">${v}</td>` :
      (v === null ? '<td><span class="null">NULL</span></td>' : `<td${j === 1 ? ' style="font-weight:600"' : ''}>${v}</td>`)).join('');
    tb.appendChild(tr);
  });
}

function buildEntCards() {
  const box = $('#entCards'); if (!box) return;
  ENTS.forEach(e => {
    const d = h('div', { class: 'ent' + (e.weak ? ' weak' : ''), style: `--c:${C[e.key]}` });
    d.innerHTML = `<h4>${e.n}</h4><div class="id">${e.id}</div><small>${e.weak ? 'Entidad débil · DF concatenada' : (e.attrs.length - 1) + (e.attrs.length - 1 === 1 ? ' atributo más' : ' atributos más')}</small>`;
    box.appendChild(d);
  });
}

function buildRelRows() {
  const tb = $('#relRows'); if (!tb) return;
  RELS.forEach((r, i) => {
    const tr = h('tr', { class: 'anim', style: `--d:${0.35 + i * 0.06}s` });
    const tag = r[2] === 'N:M' ? '<span class="tag nm">N:M</span>' : r[2].includes('débil') ? '<span class="tag weak">1:N · débil</span>' : '<span class="tag">1:N</span>';
    tr.innerHTML = `<td class="num">${i + 1}</td><td style="font-weight:600">${r[0]}</td><td>${r[1]}</td><td>${tag}</td><td class="mono" style="font-size:15px;color:var(--muted)">${r[3]}</td>`;
    tb.appendChild(tr);
  });
}

function buildEntRows() {
  const tb = $('#entRows'); if (!tb) return;
  ENTS.forEach((e, i) => {
    const tr = h('tr', { class: 'anim', style: `--d:${0.35 + i * 0.06}s` });
    tr.innerHTML = `<td class="num">${i + 1}</td><td style="font-weight:700;color:${C[e.key]}">${e.n}</td><td class="mono" style="font-size:15px">${e.id}</td><td style="color:var(--muted);font-size:15px">${e.desc}</td>`;
    tb.appendChild(tr);
  });
}

function buildAttrCards() {
  const box = $('#attrCards'); if (!box) return;
  ENTS.forEach(e => {
    const d = h('div', { class: 'ac', style: `--c:${C[e.key]}` });
    const chips = e.attrs.map((a, i) => {
      const isId = e.weak ? a === 'fechacambio' : i === 0;
      return `<span class="${isId ? 'id' : ''}">${a}</span>`;
    }).join('');
    d.innerHTML = `<h4>${e.n}<small>${e.attrs.length}</small></h4><div class="chips">${chips}</div>`;
    box.appendChild(d);
  });
  const nm = h('div', { class: 'ac nm', style: `--c:${C.restauraciones}` });
  nm.innerHTML = `<h4>◇ restauran (N:M)<small>3</small></h4><div class="chips"><span class="id">fecinirest</span><span>fecprevrest</span><span>fecfinrest</span></div>`;
  box.appendChild(nm);
  const note = h('div', { class: 'ac', style: '--c:#5d6886;border-style:dashed' });
  note.innerHTML = `<h4 style="color:var(--muted)">Recuerda</h4><p style="font-size:14px;color:var(--muted);line-height:1.45">Subrayado = identificador. Las claves foráneas aún no aparecen: se añaden en el diseño físico.</p>`;
  box.appendChild(note);
}

function buildBars() {
  const box = $('#bars'); if (!box) return;
  ENTS.forEach((e, i) => {
    const n = e.attrs.length;
    const d = h('div', { class: 'bar', style: `--c:${C[e.key]};--v:${n};--d:${0.4 + i * 0.07}s` });
    d.innerHTML = `<span>${e.n}</span><div class="tr"><div class="fill"></div></div><span class="v">${n} <span class="ok">✓</span></span>`;
    box.appendChild(d);
  });
}

function buildAttrTabs() {
  const tabs = $('#attrTabs'), tb = $('#attrRows'); if (!tabs || !tb) return;
  const names = Object.keys(ATTRS);
  const show = name => {
    $$('button', tabs).forEach(b => b.classList.toggle('on', b.dataset.name === name));
    tb.classList.remove('tab-panel'); void tb.offsetWidth; tb.classList.add('tab-panel');
    tb.innerHTML = ATTRS[name].map((r, i) =>
      `<tr><td class="num">${i + 1}</td><td class="mono" style="font-size:16px;${r[1] !== 'NO' ? 'color:var(--pk);font-weight:700' : ''}">${r[0]}</td>` +
      `<td>${r[1] === 'NO' ? '<span style="color:var(--dim)">NO</span>' : '<b style="color:var(--pk)">' + r[1] + '</b>'}</td>` +
      `<td><span class="tag" style="--ph:var(--f3)">${r[2]}</span></td><td style="color:var(--muted);font-size:16px">${r[3]}</td></tr>`).join('');
  };
  names.forEach(n => {
    const b = h('button', { 'data-name': n }, n);
    b.addEventListener('click', ev => { ev.stopPropagation(); show(n); });
    tabs.appendChild(b);
  });
  show('OBRAS');
}

function buildMap1N() {
  const box = $('#map1n'); if (!box) return;
  box.innerHTML = MAP1N.map(([r, fk]) => {
    const [t, c] = fk.split('.');
    return `<div class="maprow"><span class="r">${r}</span><span class="arrow">→</span><code>${t}.<span class="fk">${c}</span></code></div>`;
  }).join('');
}

function buildSchema() {
  const box = $('#schema'); if (!box) return;
  const fmt = a => {
    if (a.endsWith('*')) {
      const base = a.slice(0, -1);
      return `<span class="fk" data-ref="${FKREF[base] || ''}">${a}</span>`;
    }
    return a;
  };
  SCHEMA.forEach(([name, pk, rest]) => {
    const d = h('div', { class: 'rel', id: 'rel-' + name });
    d.innerHTML = `<b>${name}</b><span class="p">(</span><span class="pk">[${pk.map(fmt).join(', ')}]</span>${rest.length ? '<span class="p">, </span>' + rest.map(fmt).join('<span class="p">, </span>') : ''}<span class="p">)</span>`;
    box.appendChild(d);
  });
  box.addEventListener('mouseover', e => {
    const fk = e.target.closest('.fk[data-ref]');
    $$('.rel', box).forEach(r => r.classList.remove('hl'));
    if (fk) { const t = $('#rel-' + fk.dataset.ref); if (t) t.classList.add('hl'); }
  });
  box.addEventListener('mouseleave', () => $$('.rel', box).forEach(r => r.classList.remove('hl')));
}

/* ---------- Diagrama EER estilo MySQL Workbench ---------- */
function buildEER() {
  const root = $('#eer'); if (!root) return;
  const W = 262, HDR = 30, ROW = 21, PADT = 5, FTR = 12;
  const rowY = (t, i) => t.y + HDR + PADT + ROW * i + ROW / 2;
  const relLayer = svg('g', {}, root);
  const markLayer = svg('g', {}, root);
  const tblLayer = svg('g', {}, root);
  const groups = {};

  Object.entries(EER_TABLES).forEach(([name, t], ti) => {
    const hgt = HDR + PADT + ROW * t.cols.length + 4 + FTR;
    const g = svg('g', { class: 'eer-table pop', style: `--d:${0.35 + ti * 0.06}s`, 'data-t': name }, tblLayer);
    svg('rect', { class: 'bdy', x: t.x, y: t.y, width: W, height: hgt, rx: 4 }, g);
    svg('rect', { class: 'hdr', x: t.x, y: t.y, width: W, height: HDR, rx: 4 }, g);
    svg('rect', { class: 'hdrfix', x: t.x + 1, y: t.y + HDR - 5, width: W - 2, height: 5 }, g);
    // icono tabla
    svg('rect', { x: t.x + 10, y: t.y + 9, width: 14, height: 12, rx: 2, fill: '#fff', stroke: '#5b7bb0' }, g);
    svg('line', { x1: t.x + 10, y1: t.y + 13, x2: t.x + 24, y2: t.y + 13, stroke: '#5b7bb0' }, g);
    const tn = svg('text', { class: 'tname', x: t.x + 32, y: t.y + 20 }, g); tn.textContent = name;
    t.cols.forEach(([cn, ct, fl], i) => {
      const cy = rowY(t, i), ix = t.x + 15;
      if (fl.includes('P')) {
        svg('circle', { cx: ix - 3, cy, r: 3.6, fill: '#e9b949', stroke: '#9a7417', 'stroke-width': 1 }, g);
        svg('rect', { x: ix, y: cy - 1.2, width: 8, height: 2.4, fill: '#e9b949' }, g);
        svg('rect', { x: ix + 5, y: cy, width: 1.6, height: 3.2, fill: '#e9b949' }, g);
      } else {
        const d = `M${ix} ${cy - 5} L${ix + 5} ${cy} L${ix} ${cy + 5} L${ix - 5} ${cy} Z`;
        const fill = fl.includes('F') ? '#e05252' : fl.includes('N') ? '#4a90d9' : 'none';
        svg('path', { d, fill, stroke: fl.includes('F') ? '#b33' : '#4a90d9', 'stroke-width': 1.3 }, g);
      }
      const tx = svg('text', { class: 'cname', x: t.x + 30, y: cy + 4.5 }, g); tx.textContent = cn;
      if (fl.includes('P')) tx.style.fontWeight = '700';
      const ty = svg('text', { class: 'ctype', x: t.x + W - 10, y: cy + 4, 'text-anchor': 'end' }, g); ty.textContent = ct;
    });
    svg('rect', { class: 'ftr', x: t.x, y: t.y + hgt - FTR, width: W, height: FTR }, g);
    const ft = svg('text', { x: t.x + 10, y: t.y + hgt - 3, 'font-size': 9, fill: '#7b8496', 'font-family': 'Inter, sans-serif' }, g); ft.textContent = 'Indexes ▸';
    groups[name] = g;
  });

  const relEls = [];
  EER_REL.forEach(([ch, fkc, pa, pkc, lane, ident], ri) => {
    const tc = EER_TABLES[ch], tp = EER_TABLES[pa];
    const ci = tc.cols.findIndex(c => c[0] === fkc), pi = tp.cols.findIndex(c => c[0] === pkc);
    const cy = rowY(tc, ci), py = rowY(tp, pi);
    const cx = lane < tc.x ? tc.x : tc.x + W;
    const px = lane < tp.x ? tp.x : tp.x + W;
    const dc = Math.sign(lane - cx), dp = Math.sign(lane - px);
    const d = `M${cx} ${cy} H${lane} V${py} H${px}`;
    const dl = 1.2 + ri * 0.06;
    const p = svg('path', { d, class: 'eer-rel pop' + (ident ? '' : ' nonid'), style: `--d:${dl}s` }, relLayer);
    // pata de gallo (lado N) y barras (lado 1)
    const nullable = !tc.cols[ci][2].includes('N');
    const m = svg('g', { class: 'eer-mark pop', style: `--d:${dl}s` }, markLayer);
    svg('path', { d: `M${cx + dc * 14} ${cy} L${cx} ${cy - 7} M${cx + dc * 14} ${cy} L${cx} ${cy + 7} M${cx + dc * 14} ${cy} L${cx} ${cy}` }, m);
    if (nullable) svg('circle', { cx: cx + dc * 20, cy, r: 4, fill: '#fbfcfe' }, m);
    else svg('path', { d: `M${cx + dc * 19} ${cy - 7} V${cy + 7}` }, m);
    svg('path', { d: `M${px + dp * 8} ${py - 7} V${py + 7} M${px + dp * 13} ${py - 7} V${py + 7}` }, m);
    relEls.push({ ch, pa, p, m });
  });

  Object.entries(groups).forEach(([name, g]) => {
    g.addEventListener('mouseenter', () => {
      root.classList.add('focus');
      g.classList.add('hl');
      relEls.forEach(r => {
        if (r.ch === name || r.pa === name) {
          r.p.classList.add('hl'); r.m.classList.add('hl');
          groups[r.ch].classList.add('hl'); groups[r.pa].classList.add('hl');
        }
      });
    });
    g.addEventListener('mouseleave', () => {
      root.classList.remove('focus');
      $$('.hl', root).forEach(x => x.classList.remove('hl'));
    });
  });
}

/* ---------- GDF ---------- */
function buildGDF() {
  const root = $('#gdf'); if (!root) return;
  const N = {}; GDF_NODES.forEach(n => (N[n.id] = n));
  // color heredado: atributos y elipses toman el color de su origen
  GDF_EDGES.forEach(([a, b]) => { if (!N[b].c) N[b].c = N[a].c; });

  const edgeLayer = svg('g', {}, root);
  const headLayer = svg('g', {}, root);
  const lblLayer = svg('g', {}, root);
  const nodeLayer = svg('g', {}, root);

  GDF_NODES.forEach((n, i) => {
    const g = svg('g', { class: `g-node g-${n.k} pop`, style: `--d:${0.25 + i * 0.025}s`, 'data-id': n.id }, nodeLayer);
    const lines = (n.label || n.id).split('\n');
    const t = svg('text', { x: n.x, y: n.y, 'text-anchor': n.a || 'middle' }, g);
    const lh = n.k === 'comp' ? 17 : 18;
    lines.forEach((ln, j) => {
      const ts = svg('tspan', { x: n.x, dy: j === 0 ? (-(lines.length - 1) * lh / 2 + 5.5) : lh }, t);
      ts.textContent = ln;
    });
    const bb = t.getBBox();
    if (n.k === 'key') {
      n.w = bb.width + 30; n.h = 34;
      const r = svg('rect', { x: n.x - n.w / 2, y: n.y - n.h / 2, width: n.w, height: n.h, rx: 17,
        fill: n.c + '33', stroke: n.c }, null);
      g.insertBefore(r, t);
    } else if (n.k === 'comp') {
      n.rx = Math.max(bb.width / 2 + 24, 62); n.ry = lines.length > 1 ? 32 : 24;
      const e = svg('ellipse', { cx: n.x, cy: n.y, rx: n.rx, ry: n.ry, fill: n.c + '22', stroke: n.c }, null);
      g.insertBefore(e, t);
    } else {
      n.w = bb.width + 10; n.h = bb.height + 6;
      n.cx = bb.x + bb.width / 2; // centro real del texto
      const bg = svg('rect', { x: n.cx - n.w / 2, y: bb.y - 3, width: n.w, height: n.h, rx: 6, fill: '#0f1529', opacity: .85 }, null);
      g.insertBefore(bg, t);
      n.cy = bb.y + bb.height / 2; // centro real del texto
    }
    n.g = g;
  });

  const cyOf = n => (n.cy !== undefined ? n.cy : n.y);
  const cxOf = n => (n.cx !== undefined ? n.cx : n.x);
  function clip(n, fx, fy) { // punto del borde de n en la dirección hacia (fx, fy)
    const cx = cxOf(n), cy = cyOf(n);
    const dx = fx - cx, dy = fy - cy;
    if (!dx && !dy) return [cx, cy];
    let t;
    if (n.k === 'comp') t = 1 / Math.sqrt((dx / n.rx) ** 2 + (dy / n.ry) ** 2);
    else t = Math.min(dx ? (n.w / 2 + 2) / Math.abs(dx) : Infinity, dy ? (n.h / 2 + 2) / Math.abs(dy) : Infinity);
    return [cx + dx * t, cy + dy * t];
  }

  const edges = [];
  GDF_EDGES.forEach(([a, b, lbl], i) => {
    const A = N[a], B = N[b];
    const [x1, y1] = clip(A, cxOf(B), cyOf(B));
    const [x2, y2] = clip(B, cxOf(A), cyOf(A));
    const len = Math.hypot(x2 - x1, y2 - y1);
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    const ex = x2 - ux * 10, ey = y2 - uy * 10;
    const d = 0.7 + i * 0.035;
    const p = svg('path', { class: 'g-edge draw', d: `M${x1.toFixed(1)} ${y1.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)}`,
      stroke: A.c, style: `--len:${(len - 10).toFixed(1)};--d:${d}s` }, edgeLayer);
    const px = -uy, py = ux;
    const head = svg('path', { class: 'g-head pop', fill: A.c, style: `--d:${d + 0.6}s`,
      d: `M${x2.toFixed(1)} ${y2.toFixed(1)} L${(x2 - ux * 12 + px * 5.5).toFixed(1)} ${(y2 - uy * 12 + py * 5.5).toFixed(1)} L${(x2 - ux * 12 - px * 5.5).toFixed(1)} ${(y2 - uy * 12 - py * 5.5).toFixed(1)} Z` }, headLayer);
    if (lbl) {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const t = svg('text', { class: 'g-lbl pop', x: mx - 8, y: my - 6, 'text-anchor': 'end', style: `--d:${d + 0.6}s` }, lblLayer);
      t.textContent = lbl;
    }
    edges.push({ a, b, p, head });
  });

  GDF_NODES.forEach(n => {
    n.g.addEventListener('mouseenter', () => {
      root.classList.add('focus');
      n.g.classList.add('hl');
      edges.forEach(e => {
        if (e.a === n.id || e.b === n.id) {
          e.p.classList.add('hl'); e.head.classList.add('hl');
          N[e.a].g.classList.add('hl'); N[e.b].g.classList.add('hl');
        }
      });
    });
    n.g.addEventListener('mouseleave', () => {
      root.classList.remove('focus');
      $$('.hl', root).forEach(x => x.classList.remove('hl'));
    });
  });
}

/* ---------- Diagramas de Chen (SVG originales, animados) ---------- */
function prepChen(sel) {
  const root = $(sel); if (!root) return;
  const lines = $$('line', root);
  lines.forEach((l, i) => {
    const len = l.getTotalLength ? l.getTotalLength() : Math.hypot(l.x2.baseVal.value - l.x1.baseVal.value, l.y2.baseVal.value - l.y1.baseVal.value);
    l.classList.add('draw');
    l.style.setProperty('--len', len.toFixed(1));
    l.style.setProperty('--d', (0.55 + i * 0.035).toFixed(2) + 's');
  });
  $$('rect, polygon, circle', root).forEach((e, i) => {
    e.classList.add('pop');
    e.style.setProperty('--d', (0.35 + i * 0.03).toFixed(2) + 's');
  });
  $$('text', root).forEach((t, i) => {
    if (t.textContent.trim().startsWith('(')) t.classList.add('card');
    t.classList.add('pop');
    t.style.setProperty('--d', (0.6 + i * 0.02).toFixed(2) + 's');
  });
}

/* ---------- Escalonado automático ---------- */
function applyStagger() {
  $$('.stagger').forEach(box => {
    const base = parseFloat(box.dataset.base || '.3'), step = parseFloat(box.dataset.step || '.1');
    [...box.children].forEach((c, i) => {
      c.classList.add('anim');
      c.style.setProperty('--d', (base + i * step).toFixed(2) + 's');
    });
  });
}

/* =========================================================
   FONDO ANIMADO (red de nodos) — solo en portada y cierre
   ========================================================= */
function makeNet(canvas) {
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  const W = 1600, H = 900, DPR = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * DPR; canvas.height = H * DPR; ctx.scale(DPR, DPR);
  const P = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
  let raf = null;
  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (const p of P) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    }
    for (let i = 0; i < P.length; i++) {
      for (let j = i + 1; j < P.length; j++) {
        const dx = P[i].x - P[j].x, dy = P[i].y - P[j].y, d = dx * dx + dy * dy;
        if (d < 26000) {
          ctx.strokeStyle = `rgba(233,185,73,${(1 - d / 26000) * .35})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(P[i].x, P[i].y); ctx.lineTo(P[j].x, P[j].y); ctx.stroke();
        }
      }
    }
    ctx.fillStyle = 'rgba(246,213,138,.8)';
    for (const p of P) { ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx.fill(); }
    raf = requestAnimationFrame(frame);
  }
  return { start() { if (!raf) frame(); }, stop() { if (raf) cancelAnimationFrame(raf); raf = null; } };
}

/* =========================================================
   MOTOR DE DIAPOSITIVAS
   ========================================================= */
const stage = $('#stage');
const slides = $$('.slide', stage);
const progress = $('#progress');
const countEl = $('#count');
const notesEl = $('#notes');
const PHASE_COLORS = ['var(--f0)', 'var(--f1)', 'var(--f2)', 'var(--f3)', 'var(--f4)'];
const nets = {};
let cur = -1;

function fit() {
  const s = Math.min(window.innerWidth / 1600, window.innerHeight / 900);
  stage.style.transform = `translate(-50%, -50%) scale(${s})`;
}

function countUp(el) {
  const target = +el.dataset.count, t0 = performance.now(), dur = 1100;
  const tick = now => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = Math.round(target * e);
    if (k < 1) requestAnimationFrame(tick);
  };
  el.textContent = '0';
  setTimeout(() => requestAnimationFrame(tick), 350);
}

const hooks = {
  counters(s) { $$('[data-count]', s).forEach(countUp); }
};

function go(n, back = false) {
  n = Math.max(0, Math.min(slides.length - 1, n));
  if (n === cur) return;
  cur = n;
  slides.forEach((s, i) => {
    s.classList.toggle('active', i === n);
    s.classList.toggle('past', i < n);
    s.classList.toggle('future', i > n);
  });
  const s = slides[n];
  $$('.frag', s).forEach(f => f.classList.toggle('shown', back));
  const hk = s.dataset.hook; if (hk && hooks[hk]) hooks[hk](s);
  // color de acento del fondo según la fase
  document.documentElement.style.setProperty('--accent', PHASE_COLORS[+s.dataset.phase || 0]);
  // redes animadas
  Object.values(nets).forEach(nt => nt && nt.stop());
  const cv = $('canvas', s); if (cv && nets[cv.id]) nets[cv.id].start();
  // HUD
  countEl.textContent = `${n + 1} / ${slides.length}`;
  $$('button', progress).forEach((b, i) => { b.classList.toggle('done', i < n); b.classList.toggle('now', i === n); });
  notesEl.innerHTML = s.dataset.notes || '';
  if (history.replaceState) history.replaceState(null, '', '#' + (n + 1));
  if (n > 0) startTimerOnce();
}
function next() {
  const hidden = $$('.frag:not(.shown)', slides[cur]);
  if (hidden.length) { hidden[0].classList.add('shown'); return; }
  go(cur + 1);
}
function prev() { go(cur - 1, true); }

/* ---------- Cronómetro (objetivo 20 min) ---------- */
const timerEl = $('#timer');
let tStart = null, tAcc = 0, tRun = false, tInt = null, tTouched = false;
const fmt = ms => { const s = Math.floor(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
function renderTimer() {
  const ms = tAcc + (tRun ? Date.now() - tStart : 0);
  timerEl.textContent = `⏱ ${fmt(ms)} / 20:00`;
  timerEl.classList.toggle('run', tRun && ms < 18 * 60000);
  timerEl.classList.toggle('warn', ms >= 18 * 60000 && ms < 20 * 60000);
  timerEl.classList.toggle('over', ms >= 20 * 60000);
}
function toggleTimer() {
  tTouched = true;
  if (tRun) { tAcc += Date.now() - tStart; tRun = false; clearInterval(tInt); }
  else { tStart = Date.now(); tRun = true; tInt = setInterval(renderTimer, 500); }
  renderTimer();
}
function resetTimer() { tRun = false; clearInterval(tInt); tAcc = 0; tTouched = true; renderTimer(); }
function startTimerOnce() { if (!tTouched && !tRun) { tTouched = true; tStart = Date.now(); tRun = true; tInt = setInterval(renderTimer, 500); } }
timerEl.addEventListener('click', toggleTimer);
timerEl.addEventListener('dblclick', resetTimer);

/* ---------- Controles ---------- */
function toggleFull() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
  else document.exitFullscreen?.();
}
document.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const k = e.key;
  if (['ArrowRight', 'PageDown', ' ', 'Enter', 'ArrowDown'].includes(k)) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'PageUp', 'Backspace', 'ArrowUp'].includes(k)) { e.preventDefault(); prev(); }
  else if (k === 'Home') go(0, false);
  else if (k === 'End') go(slides.length - 1, true);
  else if (k === 'f' || k === 'F') toggleFull();
  else if (k === 'n' || k === 'N') notesEl.classList.toggle('on');
  else if (k === 't' || k === 'T') toggleTimer();
  else if (k === 'r' || k === 'R') resetTimer();
});
$('#nextBtn').addEventListener('click', next);
$('#prevBtn').addEventListener('click', prev);
$$('[data-goto]').forEach(b => b.addEventListener('click', () => go(+b.dataset.goto - 1, true)));

let tx = null, ty = null;
document.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
document.addEventListener('touchend', e => {
  if (tx === null) return;
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? next : prev)();
  tx = ty = null;
}, { passive: true });

window.addEventListener('resize', fit);
window.addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1), 10); if (n) go(n - 1, true); });

/* =========================================================
   ARRANQUE
   ========================================================= */
function init() {
  fit();
  buildObras(); buildEntCards(); buildRelRows(); buildEntRows(); buildAttrCards(); buildBars();
  buildAttrTabs(); buildMap1N(); buildSchema();
  buildEER(); buildGDF(); prepChen('#chenBasic'); prepChen('#chenExt');
  applyStagger();
  nets.net = makeNet($('#net')); nets.net2 = makeNet($('#net2'));
  slides.forEach((s, i) => {
    const b = document.createElement('button');
    b.style.setProperty('--c', PHASE_COLORS[+s.dataset.phase || 0]);
    b.dataset.label = `${i + 1}. ${s.dataset.title || ''}`;
    b.addEventListener('click', () => go(i, true));
    progress.appendChild(b);
  });
  renderTimer();
  const start = parseInt(location.hash.slice(1), 10);
  go(start ? start - 1 : 0, !!start);
}

fit();
let started = false;
const boot = () => { if (!started) { started = true; init(); } };
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(boot);
  setTimeout(boot, 2500); // por si las fuentes no cargan (sin conexión)
} else {
  window.addEventListener('load', boot);
}
})();
