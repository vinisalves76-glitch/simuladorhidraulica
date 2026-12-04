/* Editable drawing model of the SY750H PRO source sheet. */
const sy750SheetTitle = 'SANY SY750H PRO — Esquema hidráulico';
let sy750SheetCatalog = null;
let sy750SheetRequest = null;

async function loadSy750SheetCatalog() {
 if (sy750SheetCatalog) return sy750SheetCatalog;
 if (!sy750SheetRequest) {
  sy750SheetRequest = fetch('/projects/sy750h-sheet-symbols.json').then(response => {
   if (!response.ok) throw Error('catálogo de símbolos indisponível');
   return response.json();
  }).then(data => sy750SheetCatalog = data).finally(() => { sy750SheetRequest = null; });
 }
 return sy750SheetRequest;
}

function sy750SheetDefinition(node) {
 const key = node?.sy750SheetSymbol;
 const item = sy750SheetCatalog && Object.hasOwn(sy750SheetCatalog, key) && sy750SheetCatalog[key];
 return item && item.kind === node.k ? item : null;
}

const sy750InkCache = new WeakMap();
function sy750InkMarkup(ink) {
 const cached = sy750InkCache.get(ink);
 if (cached !== undefined) return cached;
 const paths = new Map();
 for (const [d, f, s, w] of ink) {
  const key = f + '|' + s + '|' + w;
  paths.set(key, (paths.get(key) || '') + d);
 }
 const markup = [...paths].map(([key, d]) => {
  const [fill, stroke, width] = key.split('|');
  return '<path d="' + tagEscape(d) + '" fill="' + tagEscape(fill) + '" stroke="' +
   tagEscape(stroke) + '" stroke-width="' + (+width || 0) + '" stroke-linecap="round" stroke-linejoin="round"/>';
 }).join('');
 sy750InkCache.set(ink, markup);
 return markup;
}

function sy750OriginalRoute(edge, a, b) {
 return !!(edge.route?.length >= 2 && (edge.sy750Ink || edge.sy750Join) &&
  samePoint(edge.route[0], a) && samePoint(edge.route.at(-1), b));
}

function sy750WireMarkup(edge, points) {
 if (!edge.sy750Ink && !edge.sy750Join) return null;
 const start = bport(edge.a), end = bport(edge.b);
 if (!start || !end || !sy750OriginalRoute(edge, start, end)) return null;
 const selected = bsel?.edge === edge.id;
 const painted = edge.sy750Ink ? sy750InkMarkup(edge.sy750Ink) : '';
 const target = routeD(points);
 return '<g data-edge="' + edge.id + '"><title>Linha do esquema SY750H PRO</title>' +
  '<g pointer-events="none">' + painted + '</g>' +
  (selected ? '<path d="' + target + '" stroke="#315a87" stroke-width="5" fill="none" pointer-events="none"/>' : '') +
  routeControls(points, edge.id, selected) + '</g>';
}

function sy750ActiveSheet() {
 return medium === 'hydraulic' && bn.some(node => node.sy750SheetSymbol && sy750SheetDefinition(node));
}

function sy750AnnotationMarkup() {
 return '<image href="/projects/sy750h-annotations.svg" width="8420" height="5952.2" pointer-events="none"/>';
}

function sy750BoundsZoom(left, top, right, bottom) {
 const {w, h, base} = camSize();
 cam.x = (right + left) / 2;
 cam.y = (top + bottom) / 2;
 cam.z = clamp(Math.min(w / (right - left + 85), h / (bottom - top + 85)) / base, camMin, camMax);
 camApply();
}

function sy750ShowFrame(id) {
 const frame = reconFrames.find(f => f.id === id);
 if (!frame || !sy750ActiveSheet() || !studioSelectFrame('hydraulic', id)) return;
 sy750BoundsZoom(frame.x, frame.y, frame.x + frame.w, frame.y + frame.h);
}

function sy750SourceTools() {
 if (!sy750ActiveSheet()) return '';
 const frameNames = [['V0','Comando V0'],['GP','Bombas'],['V1','Pilotagem PPC'],
  ['LE','Joystick esquerdo'],['LD','Joystick direito'],['PED','Pedais'],['AL4','Translação direita'],
  ['AL5','Translação esquerda'],['AL2','Giro'],['CM','Tanque'],['C','Atuadores']];
 return '<div class="partGroup">Enquadrar no esquema</div>' +
  '<button type="button" data-sy750-fit>Toda a folha</button>' +
  frameNames.map(([id, name]) => '<button type="button" data-sy750-frame="SY750-' + id + '">' + name + '</button>').join('');
}

const sy750SheetPortsBase = bports;
bports = function(node) { return sy750SheetDefinition(node)?.ports || sy750SheetPortsBase(node); };

const sy750SheetShapeBase = bshape;
bshape = function(node) {
 const def = sy750SheetDefinition(node);
 if (!def) return sy750SheetShapeBase(node);
 const [left, top, right, bottom] = def.bounds;
 return '<title>' + tagEscape(def.code + ' · ' + def.title) + '</title>' +
  '<rect x="' + left + '" y="' + top + '" width="' + (right - left) +
  '" height="' + (bottom - top) + '" fill="transparent" stroke="none" pointer-events="all"/>' +
  sy750InkMarkup(def.paths);
};

const sy750SheetOpenPartBase = openPart;
openPart = function(node) {
 sy750SheetOpenPartBase(node);
 const def = sy750SheetDefinition(node);
 if (!def || !$('partDialog').open) return;
 $('partTitle').textContent = def.code + ' · ' + def.title;
 let terminals = Object.keys(def.ports);
 if (terminals.length) {
  $('partFields').insertAdjacentHTML('beforeend', '<p class="small muted">Terminais no desenho ' +
   terminals.map(tagEscape).join(' · ') + '</p>');
 }
 $('partFields').insertAdjacentHTML('beforeend',
  '<p class="small muted">Componente transcrito da folha original. As características hidráulicas da máquina aguardam validação.</p>');
 for (const field of $('partFields').querySelectorAll('[data-property]')) {
  if (Number.isFinite(node.props?.[field.dataset.property])) continue;
  field.value = '';
  field.placeholder = 'A confirmar no equipamento';
  field.disabled = true;
  field.removeAttribute('data-property');
 }
};

const sy750SheetProjectBase = integratedProject;
integratedProject = function() {
 const project = sy750SheetProjectBase();
 if (project.sheets.hydraulic.bn.some(n => n.sy750SheetSymbol)) project.sy750Sheet = true;
 return project;
};

const sy750SheetFitBase = camFit;
camFit = function() {
 if (sy750ActiveSheet()) sy750BoundsZoom(230, 280, 7960, 5700);
 else sy750SheetFitBase();
};
$('camFit').onclick = camFit;

const sy750SheetStartBase = integratedStart;
integratedStart = function() {
 if (!multiRun && fluidNodes('hydraulic').some(n => n.sy750SheetSymbol)) {
  const msg = 'O desenho está disponível para edição. A simulação da SY750H PRO aguarda validação dos carretéis e reguladores.';
  $('runFeedback').textContent = msg;
  $('runFeedback').hidden = false;
  bmsg(msg);
  return;
 }
 sy750SheetStartBase();
};
$('buildRun').onclick = integratedStart;

function sy750InsertSheetSymbol(key) {
 const item = sy750SheetCatalog && Object.hasOwn(sy750SheetCatalog, key) && sy750SheetCatalog[key];
 if (!item || multiRun || brun || medium !== 'hydraulic' || elVisible || bn.length >= 500) return;
 const prior = historyBegin();
 const id = badd(item.kind, ...camInsert());
 const node = bnode(id);
 if (!node) return;
 Object.assign(node, {partName: item.code, sy750SheetSymbol: key, sourceDraft: true});
 if (Object.keys(item.props).length) node.props = {...item.props};
 historyCommit(prior);
 drawBuilder();
 bmsg(item.code + ' · ' + item.title);
}
