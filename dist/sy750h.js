/* Source-specific components and native project for the SY750H PRO, sheet 1. */
const sy750ProjectUrl = '/projects/sy750h-pro.json';
const sy750ProjectTitle = sy750SheetTitle;
const sy750LibraryEntry = '<button type="button" data-sy750-project><strong>SY750 PRO</strong>' +
 '<small>Esquema hidráulico completo</small></button>';

const sy750V0Type = 'sy750Spool';
buildTypes[sy750V0Type] = {ports: {}};
byId[sy750V0Type] = [sy750V0Type, 'Seção de comando V0 · referência', 'SANY'];
hydNames[sy750V0Type] = byId[sy750V0Type];
hydKeys.add(sy750V0Type);
drawOnly.add(sy750V0Type);

function sy750Definition(n) {
 const def = Object.hasOwn(sy750Symbols, n.sy750Symbol) && sy750Symbols[n.sy750Symbol];
 return def && def.kind === n.k ? def : null;
}

const sy750BasePorts = bports;
bports = function(n) {
 const def = sy750Definition(n);
 if (def) return def.ports;
 if (n.k === 'cylinder' && n.sy750Measured && /^C[1-4]$/.test(n.sy750Cylinder)) {
  const boom = n.sy750Cylinder === 'C2' || n.sy750Cylinder === 'C3';
  return {A: [20, boom ? -58 : -54], B: [20, boom ? 49 : 46]};
 }
 return sy750BasePorts(n);
};

const sy750BaseShape = bshape;
bshape = function(n) {
 const def = sy750Definition(n);
 if (def) {
  return def.paths.map(([d, fill, stroke]) =>
   '<path d="' + d + '" fill="' + (fill ? 'currentColor' : 'none') +
   '" stroke="' + (stroke ? 'currentColor' : 'none') + '" stroke-width="1.2"/>'
  ).join('');
 }
 if (n.k === 'cylinder' && n.sy750Measured && /^C[1-4]$/.test(n.sy750Cylinder)) {
  const pistonY = -73 + clamp(n.stroke ?? .25, 0, 1) * 132;
  return '<rect x="-20" y="-68" width="40" height="126" fill="white"/>' +
   '<rect x="-20" y="' + pistonY + '" width="40" height="10" fill="white"/>' +
   '<rect x="-11" y="' + (pistonY + 10) + '" width="22" height="13" fill="white"/>' +
   '<rect x="-7" y="' + (pistonY + 23) + '" width="14" height="107" fill="white"/>' +
   (n.sy750Cylinder === 'C4' ? '<rect x="-11" y="' + (pistonY - 13) + '" width="22" height="13" fill="white"/>' : '');
 }
 return sy750BaseShape(n);
};

const sy750BaseOpenPart = openPart;
openPart = function(n) {
 sy750BaseOpenPart(n);
 if (!n || !$('partDialog').open) return;
 const def = sy750Definition(n);
 if (!def) return;
 $('partTitle').textContent = n.sy750Symbol + ' · ' + def.name;
 if (n.k === 'fixedOrifice' && n.sourceDraft) {
  for (const field of $('partFields').querySelectorAll('[data-property="discharge"],[data-property="density"]')) {
   field.value = '';
   field.placeholder = 'A confirmar no equipamento';
   field.disabled = true;
   field.removeAttribute('data-property');
  }
 }
 if (n.k === sy750V0Type) {
  $('partFields').insertAdjacentHTML('beforeend',
   '<p class="small muted">Folha 1 do esquema SY750H PRO. Portas U/L e G identificam posições de edição. ' +
   'As passagens internas e os dados de pilotagem aguardam validação.</p>');
 }
};

const sy750BaseValidate = validateFluidFile;
validateFluidFile = function(m, sheet) {
 if (Array.isArray(sheet?.bn) && sheet.bn.some(n =>
   n?.sy750SheetSymbol ? !sy750SheetDefinition(n) : n?.k === sy750V0Type && !sy750Definition(n))) {
  throw Error('Símbolo SY750H PRO não reconhecido no projeto.');
 }
 if (Array.isArray(sheet?.be)) {
  for (const edge of sheet.be) {
   if (!Array.isArray(edge?.sy750Ink) && !edge?.sy750Join) continue;
   const route = edge.route;
   if (route !== undefined && (!Array.isArray(route) || route.length > 1000 ||
       route.some(p => !Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite)))) {
    throw Error('Coordenadas inválidas de uma linha da folha SY750H PRO.');
   }
  }
 }
 sy750BaseValidate(m, sheet);
};

const sy750BaseLoad = loadIntegrated;
loadIntegrated = function(project) {
 sy750BaseLoad(project);
 if (project.reconFrames?.some(frame => frame.id === 'SY750-V0')) {
  cadNames.hydraulic = sy750ProjectTitle;
  cadSync();
 }
};

function sy750InsertSymbol(code) {
 const def = Object.hasOwn(sy750Symbols, code) && sy750Symbols[code];
 if (!def || multiRun || brun || medium !== 'hydraulic' || elVisible || bn.length >= 100) return;
 const before = historyBegin();
 const [x, y] = camInsert();
 const id = badd(def.kind, x, y);
 const node = bnode(id);
 if (!node) return;
 Object.assign(node, {partName: code, sy750Symbol: code});
 if (def.kind === sy750V0Type) node.partCaption = def.name;
 if (def.kind !== 'relief' && def.kind !== 'check') node.sourceDraft = true;
 if (Object.keys(def.props).length) node.props = {...def.props};
 historyCommit(before);
 drawBuilder();
 bmsg(code + ' · ' + def.name + (node.sourceDraft ? ' · simulação em validação' : ''));
}

let sy750ProjectLoading = false;
async function sy750OpenProject(afterLoad) {
 if (sy750ProjectLoading || multiRun || brun) return;
 sy750ProjectLoading = true;
 try {
  bmsg('Abrindo a folha hidráulica da SY750H PRO…');
  const [response] = await Promise.all([fetch(sy750ProjectUrl), loadSy750SheetCatalog()]);
  if (!response.ok) throw Error('arquivo indisponível');
  const project = await response.json();
  if (!reconLoad(project)) return;
  studioSelectedFrame = studioInsertionFrame = null;
  studioRefresh();
  palette();
  bmsg('Folha original da SY750H PRO · ' + bn.length + ' símbolos · ' + be.length + ' ligações.');
  afterLoad?.();
 } catch (error) {
  bmsg('Não foi possível abrir a reconstrução da SY750H PRO: ' + error.message);
 } finally {
  sy750ProjectLoading = false;
 }
}

function showHydraulicLibrary() {
 const dialog = $('hydraulicLibrary');
 const running = Boolean(multiRun || brun || sy750Run);
 const list = $('hydraulicLibraryList');
 list.innerHTML = sy750LibraryEntry;
 list.querySelector('[data-sy750-project]').disabled = running;
 $('hydraulicLibraryNotice').hidden = !running;
 if (!dialog.open) dialog.showModal();
}

$('hydraulicLibraryList').addEventListener('click', event => {
 const project = event.target.closest('[data-sy750-project]');
 if (!project || project.disabled || multiRun || brun || sy750Run) return;
 $('hydraulicLibrary').close();
 sy750OpenProject(integratedStart);
});

const sy750V0PaletteBase = palette;
palette = function(...args) {
 const result = sy750V0PaletteBase(...args);
 if (medium !== 'hydraulic') return result;
 const query = $('partSearch').value.toLowerCase().trim();
 const searchMachine = /sy750|sany/.test(query);
 const root = $('buildPalette');
 if (!query || searchMachine) {
  if (searchMachine && root.firstElementChild?.tagName === 'P') root.firstElementChild.remove();
  root.insertAdjacentHTML('afterbegin',
   '<section aria-label="Esquemas hidráulicos"><div class="partGroup">Esquemas hidráulicos</div>' +
   sy750LibraryEntry + '</section>');
 }
 const parts = query && !searchMachine && Object.entries(sy750SheetCatalog || sy750Symbols)
  .filter(([code, def]) => (code + ' ' + (def.title || def.name)).toLowerCase().includes(query));
 let buttons = !query || searchMachine ? sy750SourceTools() : '';
 if (parts?.length) {
  buttons += parts.slice(0, 50).map(([code, def]) => '<button type="button" ' +
   (sy750SheetCatalog ? 'data-sy750-sheet-symbol' : 'data-sy750-symbol') + '="' + tagEscape(code) +
   '">' + tagEscape((def.code || code) + ' · ' + (def.title || def.name)) + '</button>').join('');
 }
 if (buttons) root.insertAdjacentHTML('beforeend',
  (!query || searchMachine ? '' : '<div class="partGroup">SANY SY750H PRO</div>') + buttons);
 return result;
};
$('partSearch').addEventListener('input', () => {
 if (!elVisible) palette();
});
$('buildPalette').addEventListener('click', event => {
 const button = event.target.closest('[data-sy750-project],[data-sy750-symbol],[data-sy750-sheet-symbol],[data-sy750-frame],[data-sy750-fit]');
 if (!button) return;
 event.preventDefault();
 event.stopImmediatePropagation();
 if (button.hasAttribute('data-sy750-project')) sy750OpenProject(integratedStart);
 else if (button.hasAttribute('data-sy750-fit')) {
  studioSelectedFrame = studioInsertionFrame = null;
  studioRefresh();
  camFit();
 }
 else if (button.dataset.sy750Frame) sy750ShowFrame(button.dataset.sy750Frame);
 else if (button.dataset.sy750SheetSymbol) sy750InsertSheetSymbol(button.dataset.sy750SheetSymbol);
 else sy750InsertSymbol(button.dataset.sy750Symbol);
}, true);
palette();
