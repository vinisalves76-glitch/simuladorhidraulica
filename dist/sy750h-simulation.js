/* Simulation controls and motion display for the editable SY750H PRO sheet. */
const sy750RunPanel = $('sy750RunPanel');
const sy750RunCommands = $('sy750RunCommands');
const sy750RunStatus = $('sy750RunStatus');
const sy750Course = $('sy750Course');
const sy750Playback = $('sy750Playback');
const sy750HydraulicMode = $('sy750HydraulicMode');
const sy750TestPressure = $('sy750TestPressure');
const sy750ReliefSelect = $('sy750ReliefSelect');
let sy750Run = null;
let sy750PlaybackRate = 1;

sy750Playback.oninput = () => {
 const percent = Number(sy750Playback.value);
 sy750PlaybackRate = percent / 100;
 $('sy750PlaybackValue').textContent = percent + '%';
 bc.style.setProperty('--sy750-playback', sy750PlaybackRate);
};

const sy750Groups = new Map();
for (const movement of sy750SimulationModel.movements) {
 if (!sy750Groups.has(movement.group)) sy750Groups.set(movement.group, []);
 sy750Groups.get(movement.group).push(movement);
}
const sy750OperatorNames = {LE: 'Joystick esquerdo', LD: 'Joystick direito', PED: 'Pedal'};
// Centers of the original arrow shafts for the horizontally drawn reliefs.
const sy750ReliefArrowY = {
 'V0-QN14': -41.01, 'V0-QN30': 17.48, 'V0-QN33': 21.92, 'V0-QN36': -16.98,
 'V0-QN37': 17.47, 'V0-QN38': 17.22, 'V0-QN39': 15.64, 'V0-QN45': -16.51, 'V0-QN46': -17.14,
 'AL2-QN61': 19.19, 'AL2-QN62': 19.18, 'AL3-QN67': 19.18, 'AL3-QN68': 19.19
};
// Original spool cell bounds locate the painted positions and their center.
const sy750SpoolCells = {
 'V0-QN16': {x: [-84.86, 1.33, 87.54, 173.75], y: [-24.09, 26.21],
  workX: {0: {U3: 55, L3: 55, U4: 73, L4: 73}, 2: {U3: 51, L3: 51, U4: 68, L4: 69}}},
 'V0-QN21': {x: [-172.10, -85.87, .33, 86.54], y: [-23.30, 26.99]},
 'V0-QN23': {x: [-129.13, -42.91, 43.27, 129.48], y: [-24.13, 26.17],
  workX: {0: {U3: 11, L3: 11, U4: 28, L4: 28}, 2: {U3: 7, L3: 7, U4: 25, L4: 25}}},
 'V0-QN28': {x: [-129.65, -43.44, 42.78, 128.95], y: [-24.66, 25.63]},
 'V0-QN29': {x: [-139.17, -47.24, 46.64, 138.53], y: [-24.66, 25.64]},
 'V0-QN34': {x: [-130.38, -44.17, 42.06, 128.25], y: [-24.75, 25.52],
  workX: {0: {U1: -27, Bc: -27, U2: -10, Ac: -10}, 2: {U1: -28, Bc: -28, U2: -10, Ac: -10}}},
 'V0-QN41': {x: [-53.68, -3.41, 46.89], y: [-23.84, 26.42]},
 'V0-QN43': {x: [-108.08, -38.49, 33.50, 108.06], y: [-25.11, 25.18]},
 'V0-QN44': {x: [-130.21, -44.01, 42.25, 128.46], y: [-25.09, 25.18],
  workX: {0: {U3: 1, L3: 1, U5: 28, Ba1: 28}, 2: {U4: 24, Ba1: 28}}}
 };

sy750RunCommands.innerHTML = [...sy750Groups].map(([group, movements]) =>
 '<div class="sy750RunGroup" role="group" aria-label="' + tagEscape(group) + '"><strong>' + tagEscape(group) +
 '</strong><div>' + movements.map(movement => '<button type="button" aria-pressed="false" data-sy750-command="' +
 tagEscape(movement.id) + '">' + tagEscape(movement.label) + '</button>').join('') + '</div></div>').join('');

function sy750StartSimulation() {
 const graph = sy750SimulationModel.create({bn, be, bj}, (node, port) => Object.hasOwn(bports(node), port));
 const results = new Map(sy750SimulationModel.movements.map(movement => [movement.id, graph.solve(movement)]));
 if ([...results.values()].every(result => result.error)) {
  const message = 'Nenhum percurso de trabalho está completo. Abra a folha SY750H PRO pela biblioteca ou restaure suas ligações.';
  $('runFeedback').textContent = message;
  $('runFeedback').hidden = false;
  bmsg(message);
  return;
 }
 const motion = new Map();
 for (const {work} of sy750SimulationModel.movements) {
  for (const part of work) {
   if (part.type === 'cylinder' && graph.parts.get(part.key)) motion.set(part.key, .22);
  }
 }
 const auxiliary = new Map([['V0-QN39', 'Ao', 2153], ['V0-QN38', 'Bo', 2287]].map(([key, name, y]) =>
  [key, graph.solveAuxiliaryPressure(key, name, y)]));
 sy750Run = {results, parts: graph.parts, motion, movement: null, lastMovement: null,
  route: null, auxiliary, frame: null, time: 0, elements: [], meters: [],
  atLimit: false, state: null, sequence: null, bypass: graph.bypass, tankReturn: graph.tankReturn};
 sy750HydraulicMode.value = 'work';
 sy750TestPressure.value = '32';
 $('sy750TestPressureField').hidden = true;
 for (const button of sy750RunCommands.querySelectorAll('[data-sy750-command]')) {
  const result = results.get(button.dataset.sy750Command);
  button.classList.toggle('sy750Unavailable', !!result.error);
  button.title = result.error || '';
 }
 bsel = bpending = bdrag = null;
 bjmode = false;
 cadMulti.clear();
 studioSelectedFrame = studioInsertionFrame = null;
 studioPanelSync();
 $('buildPalette').inert = $('partSearch').inert = true;
 $('runFeedback').hidden = true;
 bc.classList.add('sy750RunView');
 sy750RunPanel.hidden = false;
 sy750Neutral();
 cadSync();
 camApply();
 $('sy750Neutral').focus({preventScroll: true});
}

function sy750StopSimulation() {
 if (!sy750Run) return;
 if (sy750Run.frame !== null) cancelAnimationFrame(sy750Run.frame);
 sy750Run = null;
 sy750Course.replaceChildren();
 sy750Course.hidden = true;
 bc.classList.remove('sy750RunView');
 sy750RunPanel.hidden = true;
 $('buildPalette').inert = $('partSearch').inert = false;
 drawBuilder();
 cadSync();
 integratedSync();
 camApply();
 bmsg('Simulação encerrada. Modo edição.');
 $('cadToolbar').querySelector('[data-cad="run"]')?.focus({preventScroll: true});
}

function sy750Neutral(message) {
 if (!sy750Run) return;
 if (sy750Run.frame !== null) cancelAnimationFrame(sy750Run.frame);
 sy750Run.frame = null;
 sy750Run.movement = sy750Run.route = null;
 sy750Run.state = sy750Run.sequence = null;
 if (sy750HydraulicMode.value === 'auxiliary') {
  sy750HydraulicMode.value = 'work';
  $('sy750TestPressureField').hidden = true;
 }
 const pumps = sy750Run.bypass.filter(item => item.runs).map(item => item.pump);
 sy750RunStatus.textContent = message ?? (sy750HydraulicMode.value !== 'work' ? 'Neutro · ensaio parado.' :
  'Neutro · ' + (pumps.length ? pumps.join(' e ') + ' em circulação para o tanque' : 'Descarga em neutro indisponível') + '.');
 $('sy750FocusActuator').disabled = !sy750Run.lastMovement;
 $('sy750FocusSpools').disabled = !sy750Run.lastMovement;
 for (const button of sy750RunCommands.querySelectorAll('[aria-pressed]')) button.setAttribute('aria-pressed', 'false');
 $('sy750Neutral').setAttribute('aria-pressed', 'true');
 sy750UpdateProtectionOptions();
 sy750DrawSimulation();
}

function sy750Command(id) {
 const movement = sy750SimulationModel.movements.find(item => item.id === id);
 if (!sy750Run || !movement) return;
 const route = sy750Run.results.get(id);
 if (route.error) {
  sy750Neutral(movement.group + ' · ' + route.error);
  return;
 }
 if (sy750Run.movement?.id === id) {
  sy750Neutral();
  return;
 }
 if (sy750HydraulicMode.value === 'auxiliary') sy750HydraulicMode.value = 'external';
 if (sy750Run.frame !== null) cancelAnimationFrame(sy750Run.frame);
 sy750Run.movement = sy750Run.lastMovement = movement;
 sy750Run.route = route;
 sy750Run.sequence = null;
 sy750Run.time = 0;
 sy750Run.frame = null;
 for (const button of sy750RunCommands.querySelectorAll('[data-sy750-command]')) {
  button.setAttribute('aria-pressed', String(button.dataset.sy750Command === id));
 }
 $('sy750Neutral').setAttribute('aria-pressed', 'false');
 $('sy750FocusActuator').disabled = false;
 $('sy750FocusSpools').disabled = false;
 sy750ShowCourse(movement);
 sy750UpdateProtectionOptions();
 sy750RefreshOperation();
}

function sy750RefreshOperation() {
 const run = sy750Run;
 if (!run) return;
 const mode = sy750HydraulicMode.value;
 const auxiliary = mode === 'auxiliary' && run.auxiliary.get(sy750ReliefSelect.value);
 const movement = run.movement;
 if (!movement && !auxiliary) {
  sy750Neutral();
  return;
 }
 if (run.frame !== null) cancelAnimationFrame(run.frame);
 run.frame = null;
 run.time = 0;
 const linear = movement?.work.every(part => part.type === 'cylinder');
 run.atLimit = linear && movement.work.every(part => run.motion.get(part.key) === (part.direction > 0 ? 1 : 0));
 if (mode === 'work' && !run.sequence) {
  const missing = run.route.pilotTracks.find(track => !track.connected);
  if (missing) {
   sy750Neutral('Sinal piloto indisponível · ' + missing.ref);
   return;
  }
  run.sequence = sy750BuildSequence(run);
 } else if (mode !== 'work') run.sequence = null;
 run.state = sy750SimulationModel.operatingState(auxiliary || run.route, mode,
  clamp(Number(sy750TestPressure.value), 0, 50), run.atLimit);
 const operator = run.parts.get(movement?.operator);
 const openings = [...run.state.states].filter(([, state]) => state === 'open')
  .map(([key]) => sy750SheetDefinition(run.parts.get(key)).code);
 const status = sy750SequenceText(run) || (openings.length ? 'Em alívio · ' + openings.join(' / ') :
  mode !== 'work' ? (run.state.differential ? 'Pressurizado sem vazão' : 'Sem pressão de ensaio') :
   run.atLimit ? 'Fim de curso · sem vazão no atuador' : 'Em movimento');
 const action = auxiliary ? 'Ensaio do ramal auxiliar · ' + auxiliary.name : movement.group + ' · ' + movement.label + ' · ' +
  (operator ? sy750SheetDefinition(operator).code + ' → ' : '') + movement.pilot;
 run.action = action;
 sy750RunStatus.textContent = action + ' · ' + status;
 sy750ProtectionReadout();
 sy750DrawSimulation();
 if ((run.sequence && run.sequence.phase !== 'work') || (linear && run.state.moving)) {
  run.frame = requestAnimationFrame(sy750Advance);
 }
}

function sy750Advance(time) {
 const run = sy750Run;
 if (!run?.movement) return;
 const delta = run.time ? Math.min(80, Math.max(0, time - run.time)) * sy750PlaybackRate : 0;
 run.time = time;
 const sequence = run.sequence;
 if (sequence && sequence.phase !== 'work') {
  sy750AdvanceSequence(run, delta);
 }
 const linear = run.movement.work.every(part => part.type === 'cylinder');
 if (!linear || !run.state.moving || sequence && !['return', 'work'].includes(sequence.phase)) {
  run.frame = sequence && sequence.phase !== 'work' ? requestAnimationFrame(sy750Advance) : null;
  return;
 }
 let atLimit = true;
 for (const part of run.movement.work) {
  const position = clamp(run.motion.get(part.key) + delta * part.direction / 3200, 0, 1);
  run.motion.set(part.key, position);
  if (position !== (part.direction > 0 ? 1 : 0)) atLimit = false;
 }
 sy750MovePistons();
 if (atLimit && (!sequence || sequence.phase === 'work')) {
  run.frame = null;
  sy750RefreshOperation();
 } else run.frame = requestAnimationFrame(sy750Advance);
}

function sy750UpdateProtectionOptions() {
 const run = sy750Run;
 const current = sy750ReliefSelect.value;
 const auxiliary = sy750HydraulicMode.value === 'auxiliary';
 const relevant = run.route?.protections.map(item => item.key) || [];
 const all = (auxiliary ? [...run.auxiliary.values()].map(route => route.protections[0]) :
  sy750SimulationModel.reliefs).filter(item => run.parts.get(item.key));
 const options = list => list.map(item => '<option value="' + item.key + '">' +
  tagEscape(item.key.replace('-', ' · ')) + (auxiliary ? ' · ' + run.auxiliary.get(item.key).name : '') + ' · ' +
  fmt(item.setpoint, Number.isInteger(item.setpoint) ? 0 : 1) +
  ' MPa</option>').join('');
 const active = all.filter(item => relevant.includes(item.key));
 sy750ReliefSelect.innerHTML = (active.length ? '<optgroup label="Proteções da via acionada">' +
  options(active) + '</optgroup><optgroup label="Outras proteções">' +
  options(all.filter(item => !relevant.includes(item.key))) + '</optgroup>' : options(all));
 sy750ReliefSelect.value = relevant.includes(current) ? current : relevant[0] ?? current;
 if (!sy750ReliefSelect.value) sy750ReliefSelect.selectedIndex = 0;
 sy750ProtectionReadout();
}

function sy750ProtectionReadout() {
 const run = sy750Run;
 if (!run) return;
 const key = sy750ReliefSelect.value;
 const valve = sy750SimulationModel.reliefs.find(item => item.key === key);
 const mode = sy750HydraulicMode.value;
 const state = run.state?.states.get(key);
 const labels = {closed: 'Fechada', open: valve?.target === 'cross' ? 'Aberta · descarrega na via oposta' :
  'Aberta · descarrega para o retorno', unverified: 'Percurso incompleto'};
 const delta = run.state?.differential;
 $('sy750FocusRelief').disabled = !valve;
 $('sy750ReliefStatus').textContent = (labels[state] ?? 'Fora da via ativa') +
  (state && delta != null ? ' · Δp no ensaio ' + fmt(delta, 1) + ' MPa' : '');
 $('sy750ReliefStatus').dataset.state = state || '';
 $('sy750HydraulicHelp').textContent = mode === 'work' ?
  'O vermelho sem movimento indica pressão retida. Use um ensaio para variar a pressão e observar a abertura.' :
  mode === 'pump' ? 'Selecione o comando. O ensaio mantém o atuador bloqueado e considera o ajuste nominal do alívio principal.' :
  mode === 'auxiliary' ? 'A pressão externa entra por Ao ou Bo, conforme a válvula selecionada. A QN35 permanece em neutro.' :
   'Selecione o comando para definir a via ensaiada. A carga externa pressuriza essa via com o atuador parado e a bomba fora do ensaio.';
}

sy750HydraulicMode.onchange = () => {
 if (sy750HydraulicMode.value === 'auxiliary') {
  sy750Neutral();
  sy750HydraulicMode.value = 'auxiliary';
  $('sy750Neutral').setAttribute('aria-pressed', 'false');
  sy750UpdateProtectionOptions();
 }
 $('sy750TestPressureField').hidden = sy750HydraulicMode.value === 'work';
 sy750RefreshOperation();
};
sy750TestPressure.oninput = sy750RefreshOperation;
sy750ReliefSelect.onchange = () => {
 if (sy750HydraulicMode.value === 'auxiliary') sy750RefreshOperation();
 else sy750ProtectionReadout();
};
$('sy750FocusRelief').onclick = () => {
 const node = sy750Run?.parts.get(sy750ReliefSelect.value);
 if (node) sy750BoundsZoom(node.x - 250, node.y - 150, node.x + 250, node.y + 150);
};

function sy750MovePistons() {
 for (const {key, piston, head, rod} of sy750Run.elements) {
  const y = -191 + 249 * sy750Run.motion.get(key);
  piston.setAttribute('transform', 'translate(0 ' + y + ')');
  head.setAttribute('height', y + 231);
  rod.setAttribute('y', y + 29.7);
  rod.setAttribute('height', 127 - y - 29.7);
 }
 for (const {key, meter, value} of sy750Run.meters) {
  const percent = Math.round(100 * sy750Run.motion.get(key));
  if (meter.value === percent) continue;
  meter.value = percent;
  value.textContent = percent + '%';
 }
}

function sy750ShowCourse(movement) {
 const linear = movement.work.filter(part => part.type === 'cylinder');
 sy750Course.hidden = !linear.length;
 sy750Course.innerHTML = linear.map(({key}) => {
  const code = sy750SheetDefinition(sy750Run.parts.get(key)).code;
  return '<span class="sy750CourseMeter" data-sy750-course="' + key + '"><strong>' + code +
   '</strong><progress max="100" aria-label="Curso ilustrativo ' + code + '"></progress><span></span></span>';
 }).join('');
 sy750Run.meters = [...sy750Course.querySelectorAll('[data-sy750-course]')].map(el =>
  ({key: el.dataset.sy750Course, meter: el.querySelector('progress'), value: el.lastElementChild}));
}

function sy750CylinderView(node) {
 const id = node.sy750SheetSymbol;
 const offset = id === 'C-C3' ? -.8 : 1.2;
 // The source uses the same vertical ISO symbol for C1–C4 with mirrored ports on C3.
 return '<g stroke="#171c25" fill="#fff" stroke-width="3.5" transform="translate(' + offset + ' 0)">' +
  '<rect x="-54" y="-231" width="108" height="0" data-sy750-chamber="A" stroke="none"/>' +
  '<rect x="-54" y="0" width="108" height="0" data-sy750-chamber="B" stroke="none"/>' +
  '<path d="M-19 128H-55V-232H55V128H19" fill="none"/>' +
  '<g data-sy750-piston><path d="M-19 29.7V370H19V29.7Z"/>' +
  '<rect x="-55" y="0" width="110" height="29.7"/><rect x="-30" y="29.7" width="60" height="37"/>' +
  (id === 'C-C4' ? '<rect x="-30" y="-37" width="60" height="37"/>' : '') + '</g></g>';
}

function sy750DrawOperators(run) {
 if (!bc.querySelector('.sy750Operators')) {
  const controls = sy750SimulationModel.movements.map(movement => {
   const node = run.parts.get(movement.operator);
   const symbol = sy750SheetDefinition(node);
   if (!symbol) return '';
   const [left, top, right, bottom] = symbol.bounds;
   const label = sy750OperatorNames[movement.operator.split('-')[0]] + ' ' + symbol.code +
    ' · ' + movement.group + ' · ' + movement.label;
   return '<g role="button" tabindex="0" class="sy750Operator" aria-label="' + tagEscape(label) +
    '" data-sy750-operator="' + tagEscape(movement.id) + '" transform="translate(' + node.x + ' ' + node.y +
    ') rotate(' + (node.rot || 0) + ')"><title>' + tagEscape(label) + '</title><rect x="' + (left - 3) + '" y="' +
    (top - 3) + '" width="' + (right - left + 6) + '" height="' + (bottom - top + 6) +
    '" rx="6" vector-effect="non-scaling-stroke"/></g>';
  }).join('');
  bc.insertAdjacentHTML('beforeend', '<g class="sy750Operators">' + controls + '</g>');
 }
 for (const button of bc.querySelectorAll('[data-sy750-operator]')) {
  const id = button.dataset.sy750Operator;
  button.setAttribute('aria-pressed', String(run.movement?.id === id));
 }
}

function sy750SpoolView(node, geometry) {
 const def = sy750SheetDefinition(node);
 const [left, centerLeft, centerRight] = geometry.x;
 const right = geometry.x.at(-1);
 const [top, bottom] = geometry.y;
 const height = bottom - top;
 return '<title>' + tagEscape(def.code + ' · ' + def.title) + '</title>' +
  '<g data-sy750-spool="' + node.sy750SheetSymbol + '" data-position="1">' +
  '<rect x="' + left + '" y="' + top + '" width="' + (right - left) + '" height="' + height +
  '" fill="#fff" stroke="none"/>' + sy750InkMarkup(def.paths) + '</g>' +
  '<rect class="sy750SpoolSelectedCell" x="' + centerLeft + '" y="' + top + '" width="' +
  (centerRight - centerLeft) + '" height="' + height + '" vector-effect="non-scaling-stroke"/>';
}

function sy750PilotView(node) {
 const def = sy750SheetDefinition(node);
 // The proportional pilot valve is drawn with one cell. Its pushrod and
 // spring compress on command while the cell and hydraulic ports stay put.
 const split = node.sy750SheetSymbol.startsWith('PED-') ? -11.17 : 16.92;
 const stem = def.paths.filter(([d]) => {
  const coords = d.match(/-?\d+(?:\.\d+)?/g).map(Number);
  return coords.every((point, i) => i % 2 || point <= split + .07);
 });
 const body = def.paths.filter(path => !stem.includes(path));
 return '<title>' + tagEscape(def.code + ' · ' + def.title) + '</title>' + sy750InkMarkup(body) +
  '<g transform="translate(' + split + ' 0)"><g data-sy750-pilot-stem><g transform="translate(' +
  -split + ' 0)">' + sy750InkMarkup(stem) + '</g></g></g>';
}

function sy750UpdateValves(run) {
 const pilotArrived = run.sequence?.phase !== 'pilot';
 for (const [key, geometry] of Object.entries(sy750SpoolCells)) {
  const node = run.parts.get(key);
  const shape = node && bc.querySelector('[data-node="' + node.id + '"] .sym');
  if (!shape) continue;
  let spool = shape.querySelector('[data-sy750-spool]');
  if (!spool) {
   shape.innerHTML = sy750SpoolView(node, geometry);
   spool = shape.querySelector('[data-sy750-spool]');
  }
  const position = pilotArrived && run.route?.valves.has(key) ?
   (key === 'V0-QN41' ? 0 : run.movement.positions[key] ?? 1) : 1;
  const x = geometry.x;
  const shift = (x[1] + x[2] - x[position] - x[position + 1]) / 2;
  spool.dataset.position = position;
  spool.style.transform = 'translateX(' + shift.toFixed(2) + 'px)';
  shape.classList.toggle('sy750SpoolShifted', position !== 1);
 }
 for (const {operator} of sy750SimulationModel.movements) {
  const node = run.parts.get(operator);
  const shape = node && bc.querySelector('[data-node="' + node.id + '"] .sym');
  if (!shape) continue;
  if (!shape.querySelector('[data-sy750-pilot-stem]')) shape.innerHTML = sy750PilotView(node);
  shape.classList.toggle('sy750PilotPressed', run.movement?.operator === operator);
 }
}

function sy750FlowPath(points, role, moving = true) {
 if (points.length < 2) return '';
 const trace = ' d="' + routeD(points) + '" vector-effect="non-scaling-stroke"/>';
 return '<path class="sy750Flow sy750-' + role + '"' + trace +
  (moving ? '<path class="sy750FlowPulse"' + trace : '');
}

function sy750PassagePath(node, inlet, outlet, arrow) {
 const a = bport(bkey(node.id, inlet));
 const b = bport(bkey(node.id, outlet));
 if (!a || !b) return [];
 if (!arrow) return [a, b];
 const [x, start, end] = arrow;
 return [a, sy750LocalPoint(node, x, start), sy750LocalPoint(node, x, end), b];
}

function sy750LocalPoint(node, x, y) {
 const angle = (node.rot || 0) * Math.PI / 180;
 return [node.x + x * Math.cos(angle) - y * Math.sin(angle),
  node.y + x * Math.sin(angle) + y * Math.cos(angle)];
}

function sy750DrawAuxiliaryPassages(run, flowing) {
 const seats = {'V0-QN31': {lines: /^M(?:4\.33 -16\.48|4\.33 14\.95)/, x: -7},
  'V0-QN47': {lines: /^M(?:-27\.97 14\.86|-4\.4 (?:14\.86|-16\.58))/, x: 7}};
 const flow = new Set(flowing.map(({valve}) => valve));
 for (const [key, {lines, x}] of Object.entries(seats)) {
  const node = run.parts.get(key);
  const shape = node && bc.querySelector('[data-node="' + node.id + '"] .sym');
  if (!shape) continue;
  let seat = shape.querySelector('[data-sy750-poppet]');
  if (!seat) {
   const def = sy750SheetDefinition(node);
   const parts = def.paths.filter(([d]) => lines.test(d));
   if (!parts.length) continue;
   shape.innerHTML = '<title>' + tagEscape(def.code + ' · ' + def.title) + '</title>' +
    sy750InkMarkup(def.paths.filter(path => !parts.includes(path))) +
    '<g data-sy750-poppet>' + sy750InkMarkup(parts) + '</g>';
   seat = shape.querySelector('[data-sy750-poppet]');
  }
  seat.style.transform = 'translateX(' + (flow.has(key) ? x : 0) + 'px)';
 }
 return flowing.map(({valve, inlet, outlet, role}) => {
  const node = run.parts.get(valve);
  const points = sy750PassagePath(node, inlet, outlet);
  const [left, top, right, bottom] = sy750SheetDefinition(node).bounds;
  const inside = valve === 'V0-QN31' ? [17.8, -.76] : valve === 'V0-QN47' ? [-17.8, -.86] : null;
  if (inside) points.splice(1, 0, sy750LocalPoint(node, ...inside));
  // These assemblies have multiple internal functions. Mark the selected
  // assembly where the exact internal passage has not been mapped.
  const overlay = inside || valve === 'V0-QN41' || valve.startsWith('AL') ?
   sy750FlowPath(points, role === 'supply' ? 'feed' : 'return') :
   '<rect class="sy750AuxiliarySelected" x="' + left + '" y="' + top + '" width="' + (right - left) +
   '" height="' + (bottom - top) + '" rx="4" vector-effect="non-scaling-stroke" transform="translate(' +
   node.x + ' ' + node.y + ') rotate(' + (node.rot || 0) + ')"/>';
  return '<g data-sy750-auxiliary-flow="' + valve + '">' + overlay + '</g>';
 });
}

function sy750UpdateChecks(run, active) {
 for (const [key, direction] of Object.entries(sy750SimulationModel.checks)) {
  const node = run.parts.get(key);
  const shape = node && bc.querySelector('[data-node="' + node.id + '"] .sym');
  if (!shape) continue;
  let seat = shape.querySelector('[data-sy750-check-ball]');
  if (!seat) {
   const def = sy750SheetDefinition(node);
   const ball = def.paths.find(([d]) => (d.match(/C/g) || []).length === 4 &&
    d.match(/^M([\d. -]+)/)?.[1] === d.match(/C[\d. -]+$/)?.[0].split(' ').slice(-2).join(' '));
   if (!ball) continue;
   shape.innerHTML = '<title>' + tagEscape(def.code + ' · ' + def.title) + '</title>' +
    sy750InkMarkup(def.paths.filter(path => path !== ball)) + '<g data-sy750-check-ball>' + sy750InkMarkup([ball]) + '</g>';
   seat = shape.querySelector('[data-sy750-check-ball]');
   if (!seat) continue;
  }
  const [inlet, outlet] = direction.split('>');
  const ports = bports(node);
  if (!ports[inlet] || !ports[outlet]) continue;
  const [x, y] = ports[inlet];
  const [u, v] = ports[outlet];
  const open = active.has(key);
  seat.dataset.open = String(open);
  const amount = open ? 6 / (Math.hypot(u - x, v - y) || 1) : 0;
  seat.style.transform = 'translate(' + ((u - x) * amount).toFixed(2) + 'px, ' + ((v - y) * amount).toFixed(2) + 'px)';
 }
}

function sy750MoveReliefArrows(run) {
 for (const {key, inlet} of sy750SimulationModel.reliefs) {
  const y = sy750ReliefArrowY[key];
  const node = run.parts.get(key);
  const shape = y != null && node && bc.querySelector('[data-node="' + node.id + '"] .sym');
  if (!shape) continue;
  let arrow = shape.querySelector('[data-sy750-relief-arrow]');
  if (!arrow) {
   const def = sy750SheetDefinition(node);
   const shaftAndHead = def.paths.filter(([d]) => {
    const coords = d.match(/-?\d+(?:\.\d+)?/g).map(Number);
    const ys = coords.filter((_, i) => i % 2);
    return /^M[-\d .L]+$/.test(d) && (ys.length === 2 || ys.length === 4) &&
     ys.every(n => Math.abs(n - y) < 5.2);
   });
   if (shaftAndHead.length !== 2) continue;
   shape.innerHTML = '<title>' + tagEscape(def.code + ' · ' + def.title) + '</title>' +
    sy750InkMarkup(def.paths.filter(path => !shaftAndHead.includes(path))) +
    '<g data-sy750-relief-arrow>' + sy750InkMarkup(shaftAndHead) + '</g>';
   arrow = shape.querySelector('[data-sy750-relief-arrow]');
   if (!arrow) continue;
  }
  const open = run.state?.states.get(key) === 'open';
  arrow.style.transform = 'translateY(' + (open ? bports(node)[inlet][1] - y : 0).toFixed(2) + 'px)';
 }
}

function sy750WorkContactPath(node, contact) {
 const {port, valve, position, entering} = contact;
 const geometry = sy750SpoolCells[valve];
 const [portX, portY] = bports(node)[port];
 const x = geometry.workX?.[position]?.[port] ?? portX;
 const y = geometry.y[portY < 0 ? 0 : 1];
 const a = (node.rot || 0) * Math.PI / 180;
 const inner = [node.x + x * Math.cos(a) - y * Math.sin(a), node.y + x * Math.sin(a) + y * Math.cos(a)];
 const outer = bport(bkey(node.id, port));
 return entering ? [outer, inner] : [inner, outer];
}

function sy750EdgePath({edge, forward}) {
 if (edge.sourceReference) return [];
 const points = bedgePoints(edge);
 return forward ? points : [...points].reverse();
}

function sy750TimedTrack(pieces) {
 let length = 0;
 const parts = pieces.filter(({points}) => points.length >= 2).map(piece => {
  const distances = piece.points.slice(1).map(([x, y], i) =>
   Math.hypot(x - piece.points[i][0], y - piece.points[i][1]));
  const part = {...piece, distances, start: length};
  if (piece.check) length += 160;
  length += distances.reduce((sum, distance) => sum + distance, 0);
  return {...part, release: part.start + (piece.check ? 160 : 0), end: length};
 });
 return {parts, length};
}

function sy750BuildSequence(run) {
 const {route, parts} = run;
 const pilot = route.pilotTracks.map(track => sy750TimedTrack(track.runs.map(points =>
  ({points: points.map(([x, y]) => [x * 10, y * 10])}))));
 const prepare = role => route.ordered[role].map(chain => {
  const pieces = chain.flatMap(piece => {
   if (piece.edge) return [{points: sy750EdgePath(piece), edge: piece.edge.id}];
   const {valve, inlet, outlet, position, check} = piece;
   const geometry = sy750SpoolCells[valve];
   const node = parts.get(valve);
   if (geometry && position !== 1 && valve !== 'V0-QN41') {
    const a = sy750WorkContactPath(node, {valve, port: inlet, position, entering: true});
    const b = sy750WorkContactPath(node, {valve, port: outlet, position, entering: false});
    return [{points: a}, {points: [a.at(-1), b[0]], hidden: true}, {points: b}];
   }
   const section = route.auxiliaryContacts.get(valve + ':' + inlet);
   const hidden = ['V0-QN15', 'V0-QN22', 'V0-QN27', 'V0-QN40'].includes(valve);
   const points = sy750PassagePath(node, inlet, outlet);
   if (valve === 'V0-QN31') points.splice(1, 0, sy750LocalPoint(node, 17.8, -.76));
   if (valve === 'V0-QN47') points.splice(1, 0, sy750LocalPoint(node, -17.8, -.86));
   return [{points, valve, check, section, hidden}];
  });
  if (role === 'exhaust' && run.tankReturn) {
   pieces.push({points: sy750PassagePath(parts.get('CM-RM9'), 'G2', 'G1'), valve: 'CM-RM9', check: true},
    ...run.tankReturn.map(step => ({points: sy750EdgePath(step), edge: step.edge.id})),
    {points: sy750PassagePath(parts.get('CM-F4'), 'P', 'T')});
  }
  return sy750TimedTrack(pieces);
 });
 const supply = prepare('supply');
 const exhaust = prepare('exhaust');
 return {phase: 'pilot', elapsed: 0, drawn: -30, pilot, supply, exhaust,
  durations: {pilot: 1100, shift: 250, feed: 1250, return: 750}};
}

function sy750SequenceText(run) {
 return {pilot: 'Pressurizando a pilotagem', shift: 'Deslocando o carretel',
  feed: 'Alimentando o atuador', return: 'Movimento iniciado · retorno para o tanque'}[run.sequence?.phase];
}

function sy750AdvanceSequence(run, delta) {
 const sequence = run.sequence;
 sequence.elapsed += delta;
 if (sequence.elapsed >= sequence.durations[sequence.phase]) {
  const next = {pilot: 'shift', shift: 'feed', feed: run.atLimit ? 'work' : 'return', return: 'work'};
  sequence.phase = next[sequence.phase];
  sequence.elapsed = 0;
  sequence.drawn = -30;
  sy750RunStatus.textContent = run.action + ' · ' +
   (sy750SequenceText(run) || (run.atLimit ? 'Fim de curso · sem vazão no atuador' : 'Em movimento'));
  sy750DrawSimulation();
 } else if (sequence.elapsed - sequence.drawn >= 29) {
  sequence.drawn = sequence.elapsed;
  sy750PaintSequence(run);
 }
}

function sy750TrimTrack(part, distance) {
 if (distance >= part.end) return part.points;
 const points = [part.points[0]];
 let remaining = distance - part.release;
 for (const [i, length] of part.distances.entries()) {
  const [x, y] = part.points[i + 1];
  if (remaining < length) {
   const [ax, ay] = part.points[i];
   points.push([ax + (x - ax) * remaining / length, ay + (y - ay) * remaining / length]);
   break;
  }
  points.push([x, y]);
  remaining -= length;
 }
 return points;
}

function sy750PaintSequence(run) {
 const sequence = run.sequence;
 if (!sequence) return;
 let overlay = bc.querySelector('.sy750SequenceOverlay');
 if (!overlay) {
  bc.insertAdjacentHTML('beforeend', '<g class="sy750SequenceOverlay" aria-hidden="true"></g>');
  overlay = bc.querySelector('.sy750SequenceOverlay');
 }
 if (!overlay) return;
 const {phase, elapsed, durations} = sequence;
 const progress = clamp(elapsed / (durations[phase] || 1), 0, 1);
 const paths = [];
 const checks = new Set();
 const sections = new Map();
 const active = new Set();
 const collect = (tracks, fraction, role) => {
  for (const track of tracks) {
   const distance = track.length * fraction;
   for (const part of track.parts) {
    if (part.start >= distance) break;
    if (part.check) checks.add(part.valve);
    if (part.section) sections.set(part.section.valve + ':' + part.section.inlet, part.section);
    if (part.hidden || distance <= part.release) continue;
    const points = sy750TrimTrack(part, distance);
    const id = part.edge ?? points.map(point => point.join(',')).join(' ');
    if (active.has(role + id)) continue;
    active.add(role + id);
    paths.push(sy750FlowPath(points, role, false));
   }
  }
 };
 collect(sequence.pilot, phase === 'pilot' ? progress : 1, 'pilot');
 if (phase === 'feed' || phase === 'return') {
  collect(sequence.supply, phase === 'feed' ? progress : 1, 'feed');
  if (phase === 'return') collect(sequence.exhaust, progress, 'return');
  if (sy750BypassRoutes(run).length && run.tankReturn) checks.add('CM-RM9');
  sy750UpdateChecks(run, checks);
  // Auxiliary poppets use the same arrival point as the oil front.
  sy750DrawAuxiliaryPassages(run, [...sections.values()]);
 }
 for (const valve of checks) paths.push(sy750CheckMarker(run.parts.get(valve)));
 overlay.innerHTML = paths.join('');
}

function sy750BypassRoutes(run) {
 if (sy750HydraulicMode.value !== 'work') return [];
 const active = run.sequence && !['pilot', 'shift'].includes(run.sequence.phase);
 return (active ? run.route.bypass : run.bypass).filter(route => route.runs);
}

function sy750DrawBypass(run) {
 const paths = [];
 const seen = new Set();
 const routes = sy750BypassRoutes(run);
 for (const route of routes) {
  paths.push('<g data-sy750-bypass="' + route.pump + '">');
  for (const step of route.runs) {
   if (seen.has(step.edge.id)) continue;
   seen.add(step.edge.id);
   paths.push(sy750FlowPath(sy750EdgePath(step), 'bypass'));
  }
  for (const {valve, inlet, outlet} of route.gates) {
   paths.push(sy750FlowPath(sy750PassagePath(run.parts.get(valve), inlet, outlet), 'bypass'));
  }
  paths.push('</g>');
 }
 if (routes.length && run.tankReturn) {
  const filter = run.parts.get('CM-F4');
  const check = run.parts.get('CM-RM9');
  for (const step of run.tankReturn) paths.push(sy750FlowPath(sy750EdgePath(step), 'return'));
  paths.push(sy750FlowPath(sy750PassagePath(check, 'G2', 'G1'), 'return'),
   sy750FlowPath(sy750PassagePath(filter, 'P', 'T'), 'return'));
 }
 return {paths, tankFlow: routes.length > 0 && !!run.tankReturn};
}

function sy750CheckMarker(node) {
 const [left, top, right, bottom] = sy750SheetDefinition(node).bounds;
 return '<rect class="sy750CheckOpen" data-sy750-check-open="' + node.sy750SheetSymbol + '" x="' + (left - 3) +
  '" y="' + (top - 3) + '" width="' + (right - left + 6) + '" height="' + (bottom - top + 6) +
  '" rx="4" vector-effect="non-scaling-stroke" transform="translate(' + node.x + ' ' + node.y +
  ') rotate(' + (node.rot || 0) + ')"/>';
}

function sy750DrawSimulation() {
 const run = sy750Run;
 if (!run || elVisible || medium !== 'hydraulic') return;
 bc.querySelector('.sy750RunOverlay')?.remove();
 bc.querySelector('.sy750SequenceOverlay')?.remove();
 run.elements = [];
 const ramping = run.sequence && run.sequence.phase !== 'work';
 const pressurized = run.state && run.state.differential !== 0 && (!ramping || run.sequence.phase === 'return');
 const activeParts = new Map(pressurized && run.movement ? run.movement.work.map(part => [part.key, part.inlet]) : []);
 for (const [key] of run.motion) {
  const node = run.parts.get(key);
  const shape = node && bc.querySelector('[data-node="' + node.id + '"] .sym');
  if (!shape) continue;
  if (!shape.querySelector('[data-sy750-piston]')) shape.innerHTML = sy750CylinderView(node);
  const piston = shape.querySelector('[data-sy750-piston]');
  const head = shape.querySelector('[data-sy750-chamber="A"]');
  const rod = shape.querySelector('[data-sy750-chamber="B"]');
  if (!piston || !head || !rod) continue;
  const inlet = activeParts.get(key);
  head.setAttribute('class', inlet === 'A' ? 'sy750ChamberFeed' : inlet && run.state.moving ? 'sy750ChamberReturn' : '');
  rod.setAttribute('class', inlet === 'B' ? 'sy750ChamberFeed' : inlet && run.state.moving ? 'sy750ChamberReturn' : '');
  run.elements.push({key, piston, head, rod});
 }
 sy750MovePistons();
 sy750UpdateValves(run);
 sy750MoveReliefArrows(run);
 sy750DrawOperators(run);
 const mode = sy750HydraulicMode.value;
 const route = mode === 'auxiliary' ? run.auxiliary.get(sy750ReliefSelect.value) : run.route;
 const bypass = sy750DrawBypass(run);
 if (!route || ramping) {
  if (!route || ['pilot', 'shift'].includes(run.sequence?.phase)) {
   sy750UpdateChecks(run, new Set(bypass.tankFlow ? ['CM-RM9'] : []));
   sy750DrawAuxiliaryPassages(run, []);
  }
  bc.insertAdjacentHTML('beforeend', '<g aria-hidden="true" class="sy750RunOverlay">' + bypass.paths.join('') + '</g>');
  sy750PaintSequence(run);
  return;
 }
 const {state, movement} = run;
 const pumpConnected = mode === 'work' || mode === 'pump';
 const checks = new Set(state.moving ? route.valves : []);
 const segments = new Map();
 const append = (steps, role, moving = true) => {
  for (const step of steps) {
   if (step.edge.sourceReference) continue;
   if (moving || !segments.has(step.edge.id)) segments.set(step.edge.id, {step, role, moving});
  }
 };
 const openings = [];
 let tankFlow = state.moving;
 if (pumpConnected && pressurized) {
  append(route.supply.values(), state.moving ? 'feed' : 'pressure', state.moving);
  if (state.moving) append(route.exhaust.values(), 'return');
 }
 for (const item of [route.main, ...route.protections]) {
  if (!item) continue;
  const status = state.states.get(item.key);
  const active = status === 'open';
  if (!status || !pressurized) continue;
  if (item.target !== 'main') {
   // While running, a pressurized relief branch can share a moving section.
   append(item.feed, 'pressure', false);
  }
  if (!active) continue;
  const inlet = mode === 'pump' && item.target !== 'main' ? item.pumped : item.feed;
  append(inlet, 'feed');
  append(item.drain, 'return');
  if (mode === 'pump' && item.target === 'cross') append(route.exhaust.values(), 'return');
  if (pumpConnected) for (const key of item.checks) checks.add(key);
  tankFlow ||= item.target !== 'cross' || mode === 'pump';
  openings.push(item);
 }
 const paths = bypass.paths;
 if (bypass.tankFlow) checks.add('CM-RM9');
 if (tankFlow && route.tankReturn && !bypass.tankFlow) {
  append(route.tankReturn, 'return');
  checks.add('CM-RM9');
  paths.push(sy750FlowPath(sy750PassagePath(run.parts.get('CM-F4'), 'P', 'T'), 'return'));
 }
 for (const {step: {edge, forward}, role, moving} of segments.values()) {
  const points = bedgePoints(edge);
  paths.push(sy750FlowPath(forward ? points : [...points].reverse(), role, moving));
 }
 for (const contact of route.workContacts.values()) {
  const fed = contact.role === 'supply';
  const carriesFlow = state.moving || (mode === 'pump' && openings.some(item => item.target !== 'main' &&
   (fed || item.target === 'cross')));
  if (pumpConnected && (carriesFlow || fed && pressurized)) {
   paths.push(sy750FlowPath(sy750WorkContactPath(run.parts.get(contact.valve), contact),
    carriesFlow ? fed ? 'feed' : 'return' : 'pressure', carriesFlow));
  }
 }
 const flowing = [...route.auxiliaryContacts.values()].filter(({role}) => state.moving ||
  (mode === 'pump' && openings.some(item => item.target !== 'main' && (role === 'supply' || item.target === 'cross'))));
 paths.push(...sy750DrawAuxiliaryPassages(run, flowing));
 for (const item of openings) {
  const node = run.parts.get(item.key);
  const [left, top, right, bottom] = sy750SheetDefinition(node).bounds;
  paths.push('<g data-sy750-relief-open="' + item.key + '"><rect class="sy750ReliefOpen" x="' + (left - 4) +
   '" y="' + (top - 4) + '" width="' + (right - left + 8) + '" height="' + (bottom - top + 8) +
   '" rx="6" vector-effect="non-scaling-stroke" transform="translate(' + node.x + ' ' + node.y +
   ') rotate(' + (node.rot || 0) + ')"/>' + sy750FlowPath(sy750PassagePath(node, item.inlet, item.outlet, item.arrow), 'relief') + '</g>');
 }
 for (const key of checks) {
  const direction = sy750SimulationModel.checks[key];
  if (!direction) continue;
  const [inlet, outlet] = direction.split('>');
  const node = run.parts.get(key);
  paths.push(sy750FlowPath(sy750PassagePath(node, inlet, outlet), key === 'CM-RM9' ? 'return' : 'feed'),
   sy750CheckMarker(node));
 }
 sy750UpdateChecks(run, checks);
 for (const part of (movement?.work || []).filter(item => item.type === 'motor' && state.moving)) {
  const node = run.parts.get(part.key);
  const [, , r] = sy750SheetDefinition(node).bounds;
  const direction = /Bs|Bt/.test(run.movement.label) ? ' sy750Reverse' : '';
  paths.push('<g transform="translate(' + node.x + ' ' + node.y + ')">' +
   '<circle class="sy750MotorMoving' + direction + '" r="' + (r + 15) + '" vector-effect="non-scaling-stroke"/></g>');
 }
 bc.insertAdjacentHTML('beforeend', '<g aria-hidden="true" class="sy750RunOverlay">' + paths.join('') + '</g>');
 sy750PaintSequence(run);
}

sy750RunCommands.addEventListener('click', event => {
 const button = event.target.closest('[data-sy750-command]');
 if (button) sy750Command(button.dataset.sy750Command);
});
$('sy750Neutral').onclick = () => sy750Neutral();
$('sy750Stop').onclick = sy750StopSimulation;
function sy750FocusOperators(groups) {
 const frames = reconFrames.filter(frame => groups.includes(frame.id));
 if (!frames.length) return;
 sy750BoundsZoom(Math.min(...frames.map(f => f.x)), Math.min(...frames.map(f => f.y)),
  Math.max(...frames.map(f => f.x + f.w)), Math.max(...frames.map(f => f.y + f.h)));
}
$('sy750FocusJoysticks').onclick = () => sy750FocusOperators(['SY750-LE', 'SY750-LD']);
$('sy750FocusPedals').onclick = () => sy750FocusOperators(['SY750-PED']);
$('sy750FocusSpools').onclick = () => {
 if (!sy750Run?.lastMovement) return;
 const valves = Object.keys(sy750Run.lastMovement.positions).map(key => sy750Run.parts.get(key)).filter(Boolean);
 if (!valves.length) return;
 sy750BoundsZoom(Math.min(...valves.map(n => n.x)) - 430, Math.min(...valves.map(n => n.y)) - 170,
  Math.max(...valves.map(n => n.x)) + 430, Math.max(...valves.map(n => n.y)) + 170);
};
$('sy750FocusActuator').onclick = () => {
 const parts = new Set(sy750Run?.lastMovement?.work.map(part => part.key));
 const targets = bn.filter(node => parts.has(node.sy750SheetSymbol));
 if (!targets.length) return;
 sy750BoundsZoom(Math.min(...targets.map(n => n.x)) - 190, Math.min(...targets.map(n => n.y)) - 340,
  Math.max(...targets.map(n => n.x)) + 190, Math.max(...targets.map(n => n.y)) + 470);
};
window.addEventListener('blur', () => { if (sy750Run?.movement) sy750Neutral(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && sy750Run?.movement) sy750Neutral(); });

const sy750StartBase = integratedStart;
integratedStart = function() {
 if (sy750Run) sy750StopSimulation();
 else if (!elVisible && !multiRun && sy750ActiveSheet()) sy750StartSimulation();
 else sy750StartBase();
};
$('buildRun').onclick = integratedStart;
const sy750StopBase = integratedStop;
integratedStop = function() {
 if (sy750Run) sy750StopSimulation();
 else sy750StopBase();
};
const sy750EditBase = $('buildEdit').onclick;
$('buildEdit').onclick = () => sy750Run ? sy750StopSimulation() : sy750EditBase();
const sy750DrawBase = drawBuilder;
drawBuilder = function() {
 sy750DrawBase();
 sy750DrawSimulation();
};
const sy750BancadaActions = new Set(['run', 'edit', 'in', 'out', 'fit', 'home', 'percent', 'hand', 'full', 'library', 'guide', 'closeGuide']);
const sy750DisableBase = cadDisable;
cadDisable = function(action) {
 return sy750Run ? !sy750BancadaActions.has(action) : sy750DisableBase(action);
};
const sy750ActBase = cadAct;
cadAct = function(action) {
 if (!sy750Run || sy750BancadaActions.has(action)) sy750ActBase(action);
 else if (action === 'select') sy750Neutral();
};
const sy750StudioTargetBase = studioFrameTarget;
studioFrameTarget = function(event) {
 return sy750Run ? null : sy750StudioTargetBase(event);
};
const sy750SyncBase = integratedSync;
integratedSync = function() {
 sy750SyncBase();
 if (!sy750Run) return;
 $('cadState').textContent = '● Simulação SY750H PRO';
 $('cadState').classList.add('running');
 $('cadToolHint').textContent = 'Clique na válvula do joystick ou no pedal · Esc: neutro';
 const button = $('cadToolbar').querySelector('[data-cad="run"]');
 if (button) {
  button.dataset.runState = 'stop';
  button.classList.add('active');
  button.innerHTML = cadIcon('stop') + '<span>Parar</span>';
 }
};
const sy750SyncCadBase = cadSync;
cadSync = function() {
 sy750SyncCadBase();
 if (sy750Run) integratedSync();
};

// Keep panning and zooming while preventing edits on the simulated sheet.
let sy750OperatorPress = null;
bc.addEventListener('pointerdown', event => {
 if (!sy750Run || (event.button !== 0 && event.button !== 1)) return;
 event.stopImmediatePropagation();
 gestureHistory = cadGhost = null;
 sy750OperatorPress = null;
 const control = event.target.closest('[data-sy750-operator]');
 if (control && event.button === 0 && !camHand && !camSpace) {
  sy750OperatorPress = {control, x: event.clientX, y: event.clientY};
  return;
 }
 event.preventDefault();
 camPan = {id: event.pointerId, x: event.clientX, y: event.clientY, cx: cam.x, cy: cam.y,
  scale: camSize().base * cam.z, blank: false};
 bc.classList.add('camPanning');
 bc.setPointerCapture(event.pointerId);
}, true);
bc.addEventListener('click', event => {
 const press = sy750OperatorPress;
 sy750OperatorPress = null;
 const control = event.target.closest('[data-sy750-operator]');
 if (!sy750Run || !control || press?.control !== control ||
     Math.hypot(event.clientX - press.x, event.clientY - press.y) > 8) return;
 sy750Command(control.dataset.sy750Operator);
}, true);
bc.addEventListener('pointercancel', () => { sy750OperatorPress = null; }, true);
bc.addEventListener('keydown', event => {
 const control = event.target.closest('[data-sy750-operator]');
 if (!sy750Run || !control || !['Enter', ' '].includes(event.key)) return;
 event.preventDefault();
 event.stopImmediatePropagation();
 if (!event.repeat) sy750Command(control.dataset.sy750Operator);
}, true);
for (const type of ['dblclick', 'contextmenu', 'drop']) bc.addEventListener(type, event => {
 if (!sy750Run) return;
 event.preventDefault();
 event.stopImmediatePropagation();
}, true);

let sy750StoppedByPointer = null;
window.addEventListener('pointerdown', event => {
 sy750StoppedByPointer = null;
 const button = stopControl(event) || event.target.closest?.('#sy750Stop');
 if (!sy750Run || event.button !== 0 || !button) return;
 sy750StoppedByPointer = button;
 event.preventDefault();
 event.stopImmediatePropagation();
 sy750StopSimulation();
}, true);
window.addEventListener('click', event => {
 const button = sy750StoppedByPointer;
 sy750StoppedByPointer = null;
 if (!button || !button.contains(event.target) || event.detail === 0) return;
 event.preventDefault();
 event.stopImmediatePropagation();
}, true);
window.addEventListener('pointercancel', () => { sy750StoppedByPointer = null; }, true);
window.addEventListener('keydown', event => {
 if (!sy750Run || document.querySelector('dialog[open]')) return;
 const key = event.key.toLowerCase();
 const edits = ['delete', 'backspace'].includes(key) ||
  ((event.ctrlKey || event.metaKey) && ['a', 'c', 'd', 'n', 'o', 's', 'v', 'x', 'y', 'z'].includes(key));
 if (key !== 'escape' && key !== 'f5' && !edits) return;
 event.preventDefault();
 event.stopImmediatePropagation();
 if (key === 'escape') sy750Neutral();
 if (key === 'f5' && !event.repeat) sy750StopSimulation();
}, true);

const sy750Search = new URLSearchParams(location.search);
if (sy750Search.get('projeto') === 'sy750h-pro') {
 sy750OpenProject(sy750Search.get('simular') === '1' ? sy750StartSimulation : undefined);
}
