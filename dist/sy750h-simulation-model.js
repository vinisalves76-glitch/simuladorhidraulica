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
   const [name, port] = point.split(':');
   const node = parts.get(name);
   const key = node && hasPort(node, port) ? node.id + ':' + port : null;
   ports.set(point, key);
   return key;
  }
  const adj = new Map();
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
  function solve(movement) {
   const colors = {supply: new Map(), exhaust: new Map()};
   const valves = new Set();
  const workContacts = new Map();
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
   for (const [role, paths] of Object.entries(colors)) {
    for (const chain of movement[role]) {
     for (let i = 0; i < chain.length; i += 2) {
      const [from, to] = [chain[i], chain[i + 1]];
      const route = trace(from, to);
      if (!route) return {error: 'Trecho aberto · ' + from + ' → ' + to};
      for (const step of route) paths.set(step.edge.id, step);
      if (i + 2 < chain.length) {
       const [valve, inlet] = to.split(':');
       const [other, outlet] = chain[i + 2].split(':');
       const cells = passages[valve];
       const position = movement.positions[valve] ?? 1;
       if (valve !== other || (cells && !cells[position].includes(inlet + '>' + outlet))) {
        return {error: 'Passagem fechada no carretel ' + valve + ' · ' + inlet + ' → ' + outlet};
       }
       if (cells && position !== 1) {
        workContacts.set(to, {valve, port: inlet, position, role, entering: true});
        workContacts.set(chain[i + 2], {valve, port: outlet, position, role, entering: false});
       }
       valves.add(valve);
      }
     }
    }
   }
   for (const id of colors.supply.keys()) {
    if (colors.exhaust.has(id)) return {error: 'As rotas de alimentação e retorno compartilham uma ligação.'};
   }
  return {...colors, valves, parts, workContacts};
  }
  return {solve, trace, parts};
 }
 return {movements, create};
})();
if (typeof module === 'object' && module.exports) module.exports = sy750SimulationModel;
