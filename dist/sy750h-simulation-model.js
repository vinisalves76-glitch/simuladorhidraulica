/* Qualitative operating paths for the SANY SY750H PRO source sheet. */
const sy750SimulationModel = (() => {
 const p1 = ['GP-GP1:P', 'V0-QN15:P1'];
 const p1Parallel = ['GP-GP1:P', 'V0-RM12:G1', 'V0-RM12:G2'];
 const p2Parallel = ['GP-GP2:P', 'V0-QN15:G1', 'V0-QN15:G3', 'V0-RM14:G1', 'V0-RM14:G2'];
 const left = [...p1, 'V0-QN15:G2', 'V0-QN21:U2'];
 const right = ['GP-GP2:P', 'V0-QN16:U3'];
 const boom = [...p1Parallel, 'V0-QN27:G1', 'V0-QN27:G2', 'V0-QN28:U2'];
 const bucket = [...p1Parallel, 'V0-RM21:G2', 'V0-RM21:G1', 'V0-QN34:U2'];
 const arm2 = [...p1, 'V0-QN15:G2', 'V0-QN21:U3', 'V0-QN21:L3', 'V0-QN28:U3',
  'V0-QN28:L3', 'V0-QN34:U3', 'V0-QN34:L3', 'V0-RM27:G1', 'V0-RM27:G2', 'V0-QN43:U2'];
 const swing = [...p2Parallel, 'V0-QN22:G1', 'V0-QN22:G2', 'V0-QN23:U3'];
 const arm1 = [...p2Parallel, 'V0-QN40:G1', 'V0-QN40:G2', 'V0-QN44:U3'];
 const boom2 = [...p2Parallel, 'V0-RM17:G1', 'V0-RM17:G2', 'V0-QN29:U3'];
 const returnInlet = 'CM-RM9:G2';
 const neutralChains = [
  [...p1, 'V0-QN15:G2', 'V0-QN21:U3', 'V0-QN21:L3', 'V0-QN28:U3', 'V0-QN28:L3',
   'V0-QN34:U3', 'V0-QN34:L3', 'V0-QN43:U3', 'V0-QN43:L3',
   'V0-QN49:G1', 'V0-QN49:G2', returnInlet],
  ['GP-GP2:P', 'V0-QN16:U2', 'V0-QN16:L2', 'V0-QN23:U2', 'V0-QN23:L2', 'V0-QN29:U2', 'V0-QN29:L2',
   'V0-QN35:U2', 'V0-QN35:L2', 'V0-QN44:U2', 'V0-QN44:L2', 'V0-QN50:G2', 'V0-QN50:G3', returnInlet]
 ];
 const mainRelief = {key: 'V0-QN14', inlet: 'G1', outlet: 'R', setpoint: 34.3, target: 'main'};
 // Thresholds and directions marked on the source sheet. Travel reliefs
 // discharge into the other work line; the other listed port reliefs go to R.
 const reliefs = [
  mainRelief,
  ...['QN30', 'QN33', 'QN36', 'QN37', 'QN38', 'QN39', 'QN45', 'QN46'].map(code => {
   const genericPorts = code === 'QN33' || code === 'QN39';
   return {key: 'V0-' + code, inlet: genericPorts ? 'G1' : 'P', outlet: genericPorts ? 'G2' : 'T',
    setpoint: 39, target: 'return'};
  }),
  ...[['AL2-QN61', 'G1'], ['AL2-QN62', 'G2'], ['AL3-QN67', 'G1'], ['AL3-QN68', 'G2']]
   .map(([key, inlet]) => ({key, inlet, outlet: inlet === 'G1' ? 'G2' : 'G1', setpoint: 28, target: 'return'})),
  ...[['AL5-QN53', 'G1', 'G2', [13.6, 13.04, -12.12]], ['AL5-QN54', 'G1', 'G2', [-2.46, -12.88, 12.25]],
   ['AL4-QN57', 'G2', 'G1', [11.6, -12.77, 12.37]], ['AL4-QN58', 'G1', 'G2', [-9.45, 11.66, -13.47]]]
   .map(([key, inlet, outlet, arrow]) => ({key, inlet, outlet, arrow, setpoint: 34.3, target: 'cross'}))
 ];
 const pumpChecks = {'GP-GP1:P': 'V0-RM11', 'GP-GP2:P': 'V0-RM10'};
 const checks = {
  'V0-RM10': 'P>A', 'V0-RM11': 'P>A', 'V0-RM12': 'G1>G2', 'V0-RM14': 'G1>G2',
  'V0-RM17': 'G1>G2', 'V0-RM20': 'G2>G1', 'V0-RM21': 'G2>G1', 'V0-RM27': 'G1>G2',
  'V0-RM19': 'G2>G1', 'V0-RM18': 'P>A', 'V0-RM23': 'P>A', 'V0-RM25': 'P>A',
  'V0-RM29': 'P>A', 'V0-RM30': 'P>A', 'CM-RM9': 'G2>G1'
 };
 const viaReturn = port => [port, returnInlet];
 const movements = [];
 const add = (group, entries) => entries.forEach(([label, operator, pilot, work, supply, exhaust]) =>
  movements.push({id: group + '-' + label, group, label, operator, pilot, work, supply, exhaust}));
 // Each chain alternates an external route and a prescribed internal passage.
 // The direction names refer to machine movement, not always rod extension.
 const cylinder = (ref, extension) => ({key: 'C-' + ref, type: 'cylinder', direction: extension ? 1 : -1,
  inlet: extension ? 'A' : 'B', outlet: extension ? 'B' : 'A'});
 const motor = (key, inlet, outlet) => ({key, type: 'motor', inlet, outlet});
 const to = (part, port) => part.key + ':' + part[port];
 const boomUp = [cylinder('C2', true), cylinder('C3', true)];
 const boomDown = [cylinder('C2', false), cylinder('C3', false)];

 add('Caçamba', [
  ['Escavar', 'LD-QN8', 'XBc', [cylinder('C1', true)],
   [[...bucket, 'V0-QN34:Bc', 'C-C1:A']],
   [['C-C1:B', 'V0-QN34:Ac', ...viaReturn('V0-QN34:U1')]]],
  ['Descarregar', 'LD-QN7', 'XAc', [cylinder('C1', false)],
   [[...bucket, 'V0-QN34:Ac', 'C-C1:B']],
   [['C-C1:A', 'V0-QN34:Bc', ...viaReturn('V0-QN34:U1')]]]
 ]);
 add('Lança', [
  ['Subir', 'LD-QN5', 'XAb1 / XAb2', boomUp,
   boomUp.flatMap(part => [
    [...boom, 'V0-QN28:L2', 'V0-RM20:G2', 'V0-RM20:G1', to(part, 'inlet')],
    [...boom2, 'V0-QN29:L3', 'V0-RM20:G2', 'V0-RM20:G1', to(part, 'inlet')]
   ]),
   boomUp.map(part => [to(part, 'outlet'), 'V0-QN28:Bb', ...viaReturn('V0-QN28:U1')])],
  ['Descer', 'LD-QN6', 'XBb1 / PbL', boomDown,
   boomDown.map(part => [...boom, 'V0-QN28:Bb', to(part, 'inlet')]),
   boomDown.map(part => [to(part, 'outlet'), 'V0-QN31:G1A', 'V0-QN31:G2', 'V0-QN28:L2',
    ...viaReturn('V0-QN28:U1')])]
 ]);
 add('Braço', [
  ['Estender', 'LE-QN10', 'XAa1 / XAa2', [cylinder('C4', false)],
   [[...arm1, 'V0-QN44:L3', 'V0-QN47:G2', 'V0-QN47:G1', 'C-C4:B'],
    [...arm2, 'V0-QN43:L2', 'V0-QN47:G2', 'V0-QN47:G1', 'C-C4:B']],
   [['C-C4:A', 'V0-QN44:Ba1', ...viaReturn('V0-QN44:U5')]]],
  ['Recolher', 'LE-QN9', 'XBa1 / XBa2 / PaL', [cylinder('C4', true)],
   [[...arm1, 'V0-QN44:Ba1', 'C-C4:A'], [...arm2, 'V0-QN43:Ba', 'C-C4:A']],
   [['C-C4:B', 'V0-QN47:G1', 'V0-QN47:G2', 'V0-QN44:L3', 'V0-QN44:U4', 'V0-QN41:G1',
    ...viaReturn('V0-QN41:G2')]]]
 ]);

 const swingAs = [motor('AL2-MM2', 'G4', 'G1'), motor('AL3-MM3', 'G1', 'G4')];
 const swingBs = swingAs.map(part => motor(part.key, part.outlet, part.inlet));
 const swingCommand = (line, operator, pilot, parts, inlet, outlet) => [
  line, operator, pilot, parts,
  parts.map(part => [...swing, inlet, to(part, 'inlet')]),
  parts.map(part => [to(part, 'outlet'), outlet, ...viaReturn('V0-QN23:U4')])
 ];
 add('Giro', [
  swingCommand('Via As', 'LE-QN12', 'XAs', swingAs, 'V0-QN23:L4', 'V0-QN23:L3'),
  swingCommand('Via Bs', 'LE-QN11', 'XBs', swingBs, 'V0-QN23:L3', 'V0-QN23:L4')
 ]);

 const addTravel = (side, feed, bank, ret, aux, key, a, b, suffix, operators) => {
  const lines = [
   {line: 'At' + suffix, pilot: 'XAt' + suffix, bank: bank + ':' + a, auxIn: aux + ':G2', auxOut: aux + ':G7', motor: 'G1'},
   {line: 'Bt' + suffix, pilot: 'XBt' + suffix, bank: bank + ':' + b, auxIn: aux + ':G3', auxOut: aux + ':G8', motor: 'G2'}
  ];
  add('Esteira ' + side, lines.map((line, i) => {
   const opposite = lines[1 - i];
   return ['Via ' + line.line, operators[i], line.pilot, [motor(key, line.motor, opposite.motor)],
    [[...feed, line.bank, line.auxIn, line.auxOut, key + ':' + line.motor]],
    [[key + ':' + opposite.motor, opposite.auxOut, opposite.auxIn, opposite.bank, ...viaReturn(bank + ':' + ret)]]
   ];
  }));
 };
 addTravel('esquerda', left, 'V0-QN21', 'U1', 'AL5-QN52', 'AL5-MM4', 'L2', 'L1', 'L', ['PED-QN2', 'PED-QN1']);
 addTravel('direita', right, 'V0-QN16', 'U4', 'AL4-QN56', 'AL4-MM5', 'L4', 'L3', 'R', ['PED-QN4', 'PED-QN3']);

 // Allowed work paths on the three cells of each directional valve. The
 // same pressure gallery can feed different physical ports in neutral and
 // in work (travel spools). Only a passage drawn in the current cell counts.
 const passages = {
  'V0-QN16': [['U3>L3', 'L4>U4'], ['U2>L2'], ['U3>L4', 'L3>U4']],
  'V0-QN21': [['U2>L2', 'L1>U1'], ['U3>L3'], ['U2>L1', 'L2>U1']],
  'V0-QN23': [['U3>L3', 'L4>U4'], ['U2>L2'], ['U3>L4', 'L3>U4']],
  'V0-QN28': [['U2>Bb', 'L2>U1'], ['U3>L3'], ['U2>L2', 'Bb>U1']],
  'V0-QN29': [['U3>L3'], ['U2>L2'], ['U2>L2']],
  'V0-QN34': [['U2>Ac', 'Bc>U1'], ['U3>L3'], ['U2>Bc', 'Ac>U1']],
  'V0-QN43': [['U2>Ba'], ['U3>L3'], ['U2>L2', 'Ba>U1']],
  'V0-QN44': [['U3>L3', 'Ba1>U5'], ['U2>L2'], ['U3>Ba1', 'L3>U4']]
 };
 // Auxiliary routes whose opening depends on the shown pilot / work command.
 const auxiliary = {
  'V0-QN15': {'P1>G2': '*', 'G1>G3': '*'},
  'V0-QN22': {'G1>G2': 'XAs XBs'},
  'V0-QN27': {'G1>G2': 'XAb1 XBb1'},
  'V0-QN31': {'G1A>G2': 'XBb1'},
  'V0-QN40': {'G1>G2': 'XAa1 XBa1'},
  'V0-QN41': {'G1>G2': 'XBa1'},
  'V0-QN47': {'G2>G1': 'XAa1', 'G1>G2': 'XBa1'},
  'AL4-QN56': {'G2>G7': 'XAtR', 'G8>G3': 'XAtR', 'G3>G8': 'XBtR', 'G7>G2': 'XBtR'},
  'AL5-QN52': {'G2>G7': 'XAtL', 'G8>G3': 'XAtL', 'G3>G8': 'XBtL', 'G7>G2': 'XBtL'}
 };

 // Cell indices are in the order drawn on the source sheet, with 1 in neutral.
 const positions = {
  XBc: {'V0-QN34': 2},
  XAc: {'V0-QN34': 0},
  XAb1: {'V0-QN28': 2, 'V0-QN29': 0},
  XBb1: {'V0-QN28': 0},
  XAa1: {'V0-QN44': 0, 'V0-QN43': 2},
  XBa1: {'V0-QN44': 2, 'V0-QN43': 0},
  XAs: {'V0-QN23': 2},
  XBs: {'V0-QN23': 0},
  XAtL: {'V0-QN21': 0},
  XBtL: {'V0-QN21': 2},
  XAtR: {'V0-QN16': 2},
  XBtR: {'V0-QN16': 0}
 };
 for (const movement of movements) movement.positions = positions[movement.pilot.split(' / ')[0]];

 // Centerlines measured on the PDF in page points. An off-page reference
 // separates the drawn runs. The animation never draws across that jump.
 const boomRaise = [[180.7,202.8],[180.7,207.8],[194.5,207.8],[194.5,190.2],[228.3,190.2]];
 const boomLower = [[180.7,184.4],[180.7,179.3],[238.3,179.3]];
 const armLower = [[180.7,120.1],[180.7,125.1],[194.5,125.1],[194.5,107.4],[228.3,107.4]];
 const pilotPaths = {
  XBc: [['XBc', 'G2', 'V0-QN34:Y',
   [[180.7,147.5],[180.7,142.4],[199.1,142.4],[199.1,167.7],[241.2,167.7]],
   [[320.7,201.9],[386.1,201.9],[386.1,207],[384.7,207]]]],
  XAc: [['XAc', 'G3', 'V0-QN34:X',
   [[180.7,165.9],[180.7,170.9],[192.8,170.9],[192.8,159.4],[206.8,159.4],[206.8,155.3],[241.2,155.3]],
   [[320.7,207],[350.8,207]]]],
  XAb1: [['XAb1', 'G3', 'V0-QN28:Y', [...boomRaise,[228.3,195.2],[234.7,195.2]],
   [[320.7,162.5],[386.1,162.5],[386.1,168.2],[384.7,168.2]]],
  ['Pv2', 'G3', 'V0-QN29:X', [...boomRaise,[233.8,190.2]],
   [[370.3,434.5],[370.3,405.5],[374.6,405.5],[380,404.3],[384.7,404.3],[384.7,337.7],
    [543.9,337.7],[543.9,157.5],[437.3,157.5],[437.3,168.4],[439.4,168.4]]]],
  XBb1: [['XBb1', 'G2', 'V0-QN28:X', [...boomLower,[238.3,175.2]], [[320.7,168.4],[350.8,168.4]]],
  ['PbL', 'G2', 'V0-QN32:G1', [...boomLower,[238.3,184]], [[320.7,190.7],[349.2,190.7]]]],
  XAa1: [['XAa1', 'G2', 'V0-QN44:X', [[180.7,101.6],[180.7,96.6],[233.8,96.6]],
   [[494,251.1],[438.3,251.1],[438.3,256.6],[440.3,256.6]]],
  ['XAa2', 'G2', 'V0-QN43:Y', [[180.7,101.6],[180.7,96.6],[228.3,96.6],[228.3,101.6]],
   [[320.7,251.1],[383.5,251.1],[383.5,256.9],[382.1,256.9]]]],
  XBa1: [['XBa1', 'G3', 'V0-QN44:Y', [...armLower,[228.3,112.4],[234.7,112.4]], [[494,256.9],[474.2,256.9]]],
  ['XBa2', 'G3', 'V0-QN43:X', [...armLower,[228.3,117.3],[234.7,117.3]], [[320.7,256.9],[352.5,256.9]]],
  ['PaL', 'G3', 'V0-QN48:G3', [...armLower,[233.8,107.4]], [[494.3,294.9],[475.5,294.9]]]],
  XAs: [['XAs', 'G2', 'V0-QN23:Y',
   [[180.7,64.8],[180.7,59.7],[199.1,59.7],[199.1,88.2],[241.2,88.2]], [[501,130.9],[474.3,130.9]]]],
  XBs: [['XBs', 'G3', 'V0-QN23:X',
   [[180.7,83.2],[180.7,88.2],[192.8,88.2],[192.8,79.8],[206.8,79.8],[206.8,70.2],[241.2,70.2]],
   [[501,126.7],[437.4,126.7],[437.4,131],[440.4,131]]]],
  XAtL: [['XAtL', 'G2', 'V0-QN21:X', [[175.3,271.9],[175.3,265.7],[223.5,265.7]],
   [[320.8,127.5],[350.7,127.5]]]],
  XBtL: [['XBtL', 'G3', 'V0-QN21:Y', [[175.3,289],[175.3,294.2],[202.6,294.2],[202.6,288.3],[223.5,288.3]],
   [[320.7,122.5],[394.8,122.5],[394.8,128.7],[393.4,128.7]]]],
  XAtR: [['XAtR', 'G2', 'V0-QN16:Y', [[175.3,232.3],[175.3,226.8],[202.6,226.8],[202.6,255.3],[223.5,255.3]],
   [[501,99],[474.3,99]]]],
  XBtR: [['XBtR', 'G3', 'V0-QN16:X', [[175.3,249.4],[175.3,255.3],[199.2,255.3],[199.2,279.9],[223.5,279.9]],
   [[501,93.1],[428.8,93.1],[428.8,100.3],[431.7,100.3]]]]
 };

 function create(sheet, hasPort) {
  const parts = new Map();
  for (const node of sheet.bn) {
   if (!node.sy750SheetSymbol) continue;
   const key = node.sy750SheetSymbol;
   // Several copies of a symbol cannot be resolved as machine ports.
   parts.set(key, parts.has(key) ? null : node);
  }
  const ports = new Map();
  function resolve(point) {
   if (ports.has(point)) return ports.get(point);
   if (point.startsWith('j:')) return adj.has(point) ? point : null;
   const [name, port] = point.split(':');
   const node = parts.get(name);
   const key = node && hasPort(node, port) ? node.id + ':' + port : null;
   ports.set(point, key);
   return key;
  }
  const adj = new Map();
  const references = new Set(sheet.be.filter(edge => edge.pilot).map(edge => edge.sourceReference));
  const connect = (a, b, edge) => {
   if (!adj.has(a)) adj.set(a, []);
   adj.get(a).push({to: b, edge, forward: edge.a === a});
  };
  for (const edge of sheet.be) {
   // The magenta/red tube segments in the travel assemblies retain the
   // original category "signal". Only true brown pilot wires are filtered.
   if (edge.pilot && edge.sourceColor !== 'signal') continue;
   connect(edge.a, edge.b, edge);
   connect(edge.b, edge.a, edge);
  }
  // Open end of the return pipe inside the reservoir on the source sheet.
  const tank = sheet.bj?.find(joint => joint.sourceEnd && joint.x === 3962 && joint.y === 4898);
  function trace(from, to) {
   const start = resolve(from);
   const end = resolve(to);
   if (!start || !end) return null;
   const queue = [start];
   const previous = new Map([[start, null]]);
   for (let i = 0; i < queue.length && !previous.has(end); i++) {
    const current = queue[i];
    for (const step of adj.get(current) || []) {
     if (previous.has(step.to)) continue;
     previous.set(step.to, {from: current, edge: step.edge, forward: step.forward});
     queue.push(step.to);
    }
   }
   if (!previous.has(end)) return null;
   const route = [];
   for (let step = previous.get(end); step; step = previous.get(step.from)) route.push(step);
   return route.reverse();
  }
  const filterIn = trace('CM-RM9:G1', 'CM-F4:P');
  const filterOut = tank && trace('CM-F4:T', tank.key);
  const tankReturn = filterIn && filterOut && [...filterIn, ...filterOut];
  function bypass(positions = {}) {
   return neutralChains.map((chain, i) => {
    const runs = [];
    const gates = [];
    for (let j = 0; j < chain.length; j += 2) {
     const tube = trace(chain[j], chain[j + 1]);
     if (!tube) return {pump: 'P' + (i + 1), incomplete: true};
     runs.push(...tube);
     if (j + 2 === chain.length) continue;
     const [valve, inlet] = chain[j + 1].split(':');
     const outlet = chain[j + 2].split(':')[1];
     if (positions[valve] != null && !passages[valve][positions[valve]].includes(inlet + '>' + outlet)) {
      return {pump: 'P' + (i + 1), blocked: true};
     }
     gates.push({valve, inlet, outlet});
    }
    return {pump: 'P' + (i + 1), runs, gates};
   });
  }
  function solveAuxiliaryPressure(key, name, y) {
   const valve = reliefs.find(item => item.key === key);
   const testPort = sheet.bj?.find(joint => joint.sourceEnd && joint.x === 4894 && joint.y === y);
   const inlet = valve.key + ':' + valve.inlet;
   const outlet = valve.key + ':' + valve.outlet;
   const feed = testPort && trace(testPort.key, inlet);
   const drain = feed && !trace(inlet, outlet) && trace(outlet, returnInlet);
   return {name, main: null, tankReturn, protections: [{...valve, feed: feed || [], drain}],
    valves: new Set(), workContacts: new Map(), auxiliaryContacts: new Map()};
  }
  function workProtections(movement) {
   const routes = [];
   for (const relief of reliefs) {
    if (relief.target === 'main') continue;
    const inlet = relief.key + ':' + relief.inlet;
    const outlet = relief.key + ':' + relief.outlet;
    const branch = movement.work.map(part => ({
     feed: trace(to(part, 'inlet'), inlet),
     drain: trace(outlet, relief.target === 'cross' ? to(part, 'outlet') : returnInlet)
    })).filter(path => path.feed);
    if (!branch.length) continue;
    const pumped = [];
    const pumpCheckSections = new Set();
    for (const chain of movement.supply) {
     const [lastFrom, chamber] = chain.slice(-2);
     if (!trace(chamber, inlet)) continue;
     const toRelief = trace(lastFrom, inlet);
     if (!toRelief) continue;
     pumped.push(...toRelief);
     for (let i = 0; i < chain.length - 2; i += 2) {
      pumped.push(...trace(chain[i], chain[i + 1]));
      const valve = chain[i + 1].split(':')[0];
      if (checks[valve]) pumpCheckSections.add(valve);
     }
    }
    routes.push({...relief, feed: branch.flatMap(path => path.feed), pumped, checks: [...pumpCheckSections],
     drain: branch.find(path => path.drain)?.drain ?? null});
   }
   return routes;
  }
  function mainProtection(movement) {
   const pumps = [...new Set(movement.supply.map(chain => chain[0]))];
   const outlet = trace('V0-QN14:R', returnInlet);
   const feeds = pumps.map(pump => {
    const check = pumpChecks[pump];
    if (!check) return null;
    const fromPump = trace(pump, check + ':P');
    const toRelief = trace(check + ':A', 'V0-QN14:G1');
    return fromPump && toRelief && {check, feed: [...fromPump, ...toRelief]};
   });
   return {...mainRelief, feed: feeds.filter(Boolean).flatMap(item => item.feed),
    checks: feeds.filter(Boolean).map(item => item.check),
    drain: feeds.every(Boolean) ? outlet : null};
  }
  function solve(movement) {
   const colors = {supply: new Map(), exhaust: new Map()};
   const valves = new Set();
   const workContacts = new Map();
   const auxiliaryContacts = new Map();
   const ordered = {supply: [], exhaust: []};
   for (const part of movement.work) {
    const inlet = to(part, 'inlet');
    const outlet = to(part, 'outlet');
    if (!resolve(inlet) || !resolve(outlet)) return {error: 'Portas do atuador indisponíveis · ' + part.key};
    if (trace(inlet, outlet)) return {error: 'As duas portas de trabalho estão ligadas entre si · ' + part.key};
   }
   if (trace('GP-GP1:P', 'GP-GP2:P')) return {error: 'As descargas P1 e P2 foram ligadas diretamente.'};
   for (const pump of ['GP-GP1:P', 'GP-GP2:P']) {
    if (trace(pump, returnInlet)) return {error: 'A descarga ' + pump + ' está ligada diretamente ao retorno.'};
   }
   const pilot = movement.pilot.split(' / ')[0];
   for (const [role, paths] of Object.entries(colors)) {
    for (const chain of movement[role]) {
     const pieces = [];
     for (let i = 0; i < chain.length; i += 2) {
      const [from, to] = [chain[i], chain[i + 1]];
      const route = trace(from, to);
      if (!route) return {error: 'Trecho aberto · ' + from + ' → ' + to};
      for (const step of route) paths.set(step.edge.id, step);
      pieces.push(...route);
      if (i + 2 < chain.length) {
       const [valve, inlet] = to.split(':');
       const [other, outlet] = chain[i + 2].split(':');
       const cells = passages[valve];
       const position = movement.positions[valve] ?? 1;
       const direction = inlet + '>' + outlet;
       const command = auxiliary[valve]?.[direction];
       const permitted = cells ? cells[position].includes(direction) : checks[valve] ? checks[valve] === direction :
        command === '*' || command?.split(' ').includes(pilot);
       if (valve !== other || !permitted) {
        return {error: (cells ? 'Passagem fechada no carretel ' : 'Passagem bloqueada em ') +
         valve + ' · ' + inlet + ' → ' + outlet};
       }
       if (cells && position !== 1) {
        workContacts.set(to, {valve, port: inlet, position, role, entering: true});
        workContacts.set(chain[i + 2], {valve, port: outlet, position, role, entering: false});
       }
       if (command && command !== '*') {
        auxiliaryContacts.set(to, {valve, inlet, outlet, role});
       }
       pieces.push({valve, inlet, outlet, position, role, check: !!checks[valve]});
       valves.add(valve);
      }
     }
     ordered[role].push(pieces);
    }
   }
   for (const id of colors.supply.keys()) {
    if (colors.exhaust.has(id)) return {error: 'As rotas de alimentação e retorno compartilham uma ligação.'};
   }
   const pilotTracks = pilotPaths[pilot].map(([ref, port, target, ...runs]) => ({
    ref, from: movement.operator + ':' + port, target, runs,
    connected: references.has(ref) && resolve(movement.operator + ':' + port) && resolve(target)
   }));
   return {...colors, valves, parts, workContacts, auxiliaryContacts, ordered, pilotTracks, protections: workProtections(movement),
    main: mainProtection(movement), bypass: bypass(movement.positions), tankReturn};
  }
  return {solve, solveAuxiliaryPressure, trace, parts, bypass: bypass(), tankReturn};
 }
 function operatingState(route, mode, pressure, atLimit) {
  const test = mode !== 'work';
  const states = new Map();
  const candidates = mode === 'external' || mode === 'auxiliary' ? route.protections : [route.main, ...route.protections];
  // Ideal ports share one pressure difference in this test. The lowest
  // effective setting limits it. Unmapped exits must never animate as open.
  const limit = Math.min(...candidates.map(item => item.setpoint));
  const open = test && pressure >= limit;
  for (const item of candidates) {
   const atThreshold = open && item.setpoint === limit;
   const linked = item.drain && (mode !== 'pump' || item.target === 'main' || item.pumped.length);
   states.set(item.key, !linked ? 'unverified' : atThreshold ? 'open' : 'closed');
  }
  return {states, moving: !test && !atLimit, differential: test ? Math.min(pressure, limit) : null};
 }
 return {movements, reliefs, checks, create, operatingState};
})();
if (typeof module === 'object' && module.exports) module.exports = sy750SimulationModel;
