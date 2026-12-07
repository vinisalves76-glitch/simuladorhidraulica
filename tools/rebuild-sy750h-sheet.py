"""Draw the full SY750H PRO document as an editable HidroLab sheet.

Run from the repository root with PyMuPDF. Shapes are transcribed from source
vectors. The geometry audit is separate from validation of hydraulic behavior.
"""
from collections import defaultdict
from itertools import count
import json
import math
from pathlib import Path
import runpy
import xml.etree.ElementTree as ET

import fitz

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist/projects"
PDF = ROOT / "dist/sy750h.pdf"
SCALE = 10
EPSILON = .12
PILOT_GAP = .84
LEGACY = runpy.run_path(str(ROOT / "tools/rebuild-sy750h.py"))
PAGE = fitz.open(PDF)[0]
MATRIX = PAGE.rotation_matrix
COLORS = {
    (1, 0, 0): "work", (0, .749, 1): "return", (.8, .4, 0): "pilot",
    (1, 0, .251): "signal", (0, .4, .4): "suction", (0, 0, 1): "drain"
}
PALETTE = {"work", "return", "pilot", "signal", "suction", "drain", "black"}
FRAMES = {
    "LE": ("Joystick esquerdo", (163, 57, 188, 128)),
    "LD": ("Joystick direito", (163, 139, 188, 211)),
    "PED": ("Pedais de translação", (157, 224, 189, 297)),
    "K3": ("K3 · Coletor do joystick esquerdo", (212, 73, 230, 111)),
    "K4": ("K4 · Coletor do joystick direito", (212, 157, 230, 197)),
    "K5": ("K5 · Sensores da translação", (207, 221, 224, 233)),
    "K7": ("K7 · Sensor de pressão", (126, 545, 142, 558)),
    "GP": ("GP · Bombas principais e reguladores", (79, 387, 237, 474)),
    "GP0": ("GP0 · Bomba auxiliar e regulador", (61, 487, 119, 545)),
    "F1": ("F1 · Filtro piloto", (187, 480, 205, 498)),
    "V1": ("V1 · Controle e bloqueio piloto", (341, 387, 499, 427)),
    "PPC": ("PPC · Acumulador", (422, 364, 439, 386)),
    "RM39": ("RM39 · Retenção", (282, 388, 299, 402)),
    "EP": ("EP · Arrefecimento hidráulico", (300, 433, 327, 486)),
    "CM": ("CM · Tanque e filtragem", (359, 442, 490, 514)),
    "F2": ("F2 · Filtro de retorno", (412.8, 501, 433, 513)),
    "V0": ("V0 · Comando hidráulico principal", (296, 72, 493, 320)),
    "AL2": ("AL2 · Motor de giro", (601, 226, 665, 313)),
    "AL3": ("AL3 · Motor de giro", (680, 226, 743, 313)),
    "AL4": ("AL4 · Translação direita", (655, 123, 724, 181)),
    "AL5": ("AL5 · Translação esquerda", (655, 58, 724, 115)),
    "C": ("C1–C4 · Atuadores de trabalho", (572, 437, 785, 515)),
    "QN": ("QN · União giratória", (596, 101, 633, 138)),
    "K1": ("K1 · Coletor de alimentação piloto", (92, 306, 112, 334)),
    "K2": ("K2 · Coletor de dreno piloto", (131, 306, 150, 334)),
    "K6": ("K6 · Coletor dos pedais", (206, 277, 223, 299)),
}


def point(value):
    position = value * MATRIX
    return position.x, position.y


def canvas(p):
    return [round(x * SCALE) for x in p]


def color(value):
    if value is None:
        return None
    return tuple(round(x, 3) for x in value)


def svg_color(value):
    return "none" if value is None else "#" + "".join(f"{round(x * 255):02x}" for x in value)


def distance(a, b):
    return math.dist(a, b)


def bounds(points):
    xs, ys = zip(*points)
    return min(xs), min(ys), max(xs), max(ys)


def within(p, box, margin=0):
    x, y = p
    left, top, right, bottom = box
    return left - margin <= x <= right + margin and top - margin <= y <= bottom + margin


def vector_commands(drawing):
    for kind, *args in drawing["items"]:
        if kind in ("l", "c"):
            yield kind.upper(), tuple(point(p) for p in args)
            continue
        if kind == "re":
            shape, _ = args
            points = (shape.tl, shape.tr, shape.br, shape.bl)
        elif kind == "qu":
            shape, = args
            points = (shape.ul, shape.ur, shape.lr, shape.ll)
        else:
            raise ValueError(f"Tipo de vetor desconhecido: {kind}")
        coordinates = tuple(map(point, points))
        for a, b in zip(coordinates, (*coordinates[1:], coordinates[0])):
            yield "L", (a, b)


def subpaths(commands):
    group = []
    for kind, coordinates in commands:
        if group and distance(group[-1][1][-1], coordinates[0]) > .012:
            yield group
            group = []
        group.append((kind, coordinates))
    if group:
        yield group


def path_d(commands, origin=(0, 0)):
    parts = []
    end = None

    def format_point(p):
        return " ".join(f"{(value - offset) * SCALE:.2f}".rstrip("0").rstrip(".")
                        for value, offset in zip(p, origin))

    for kind, pts in commands:
        if end is None or distance(end, pts[0]) > .012:
            parts.append("M" + format_point(pts[0]))
        parts.append(kind + " ".join(map(format_point, pts[1:])))
        end = pts[-1]
    return "".join(parts)


def add_art(commands, drawing, origin=(0, 0)):
    return [path_d(commands, origin), svg_color(color(drawing["fill"])),
            svg_color(color(drawing["color"])), round((drawing["width"] or 0) * SCALE, 2)]


def projected(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    denominator = dx * dx + dy * dy
    if not denominator:
        return a, 0
    t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / denominator
    t = min(1, max(0, t))
    return (a[0] + t * dx, a[1] + t * dy), t


def rounded_path(points):
    out = []
    for p in map(canvas, points):
        if out and out[-1] == p:
            continue
        if len(out) >= 2:
            a, b = out[-2:]
            for axis in (0, 1):
                if a[axis] == b[axis] == p[axis] and min(a[1-axis], p[1-axis]) <= b[1-axis] <= max(a[1-axis], p[1-axis]):
                    out.pop()
                    break
        out.append(p)
    return out


def legacy_bounds(raw):
    return tuple(origin + value / 7 for value, origin in zip(raw, (289, 60, 289, 60)))


def read_layout():
    out = {}
    for row in (ROOT / "tools/sy750h-layout.txt").read_text().splitlines():
        if not row or row.startswith("#"):
            continue
        group, code, name, box = map(str.strip, row.split("|"))
        out[f"{group}-{code}"] = dict(group=group, code=code, name=name,
                                      box=tuple(map(float, box.split())), kind="sy750Spool")
    for code, (name, raw, _) in LEGACY["SPOOLS"].items():
        out[f"V0-{code}"] = dict(group="V0", code=code, name=name, box=legacy_bounds(raw), kind="sy750Spool")
    for code, (raw, _, _, pressure) in LEGACY["RELIEFS"].items():
        out[f"V0-{code}"] = dict(group="V0", code=code, name="Proteção", box=legacy_bounds(raw),
                                 kind="relief", props={"set": pressure})
    for code, (raw, _, _) in LEGACY["CHECKS"].items():
        out[f"V0-{code}"] = dict(group="V0", code=code, name="Retenção", box=legacy_bounds(raw), kind="check")
    for code, (raw, _, _) in LEGACY["ORIFICES"].items():
        out[f"V0-{code}"] = dict(group="V0", code=code, name="Orifício fixo Ø 0,7 mm", box=legacy_bounds(raw),
                                 kind="fixedOrifice", props={"diameter": .7})
    kind_by_symbol = {
        "GP-GP1": "variable", "GP-GP2": "variable", "GP-GP3": "pump",
        "GP0-GP4": "variable", "PPC-PPC": "accumulator",
        "AL2-MM2": "motor", "AL3-MM3": "motor",
        "AL4-MM5": "motor", "AL5-MM4": "motor", "EP-MM1": "motor"
    }
    kind_by_symbol.update({f"C-C{i}": "cylinder" for i in range(1, 5)})
    for key, kind in kind_by_symbol.items():
        out[key]["kind"] = kind
    return out


def fitting_black_line(a, b):
    # Hydraulic continuity through the original black instrument branches.
    # Black mechanical links on the pump, drive and servo symbols stay graphic.
    return any(within(a, box, .04) and within(b, box, .04) for box in (
        (213.8, 75, 229.9, 109), (213.8, 158, 229.9, 194),
        (131, 549.4, 147.3, 555.3),
    ))


class Network:
    def __init__(self):
        self.vertices = []
        self.index = defaultdict(list)
        self.adjacent = defaultdict(set)
        self.links = []
        self.open_gaps = []

    def vertex(self, p, medium, tolerance=EPSILON):
        cx, cy = (math.floor(value / EPSILON) for value in p)
        potential = [i for x in range(cx - 1, cx + 2) for y in range(cy - 1, cy + 2)
                     for i in self.index[x, y, medium]
                     if distance(p, self.vertices[i][0]) <= tolerance]
        if potential:
            return min(potential, key=lambda i: distance(p, self.vertices[i][0]))
        key = len(self.vertices)
        self.vertices.append((p, medium))
        self.index[cx, cy, medium].append(key)
        return key

    def connect(self, a, b, ink, anchors=None):
        if a == b:
            return
        link = len(self.links)
        self.links.append((a, b, ink, anchors))
        self.adjacent[a].add(link)
        self.adjacent[b].add(link)

    def other(self, link, v):
        a, b, _, _ = self.links[link]
        return b if a == v else a

    def direction(self, v):
        if len(self.adjacent[v]) != 1:
            return None
        neighbor = self.other(next(iter(self.adjacent[v])), v)
        a, b = self.vertices[v][0], self.vertices[neighbor][0]
        length = distance(a, b)
        if length <= .08:
            return None
        return (a[0] - b[0]) / length, (a[1] - b[1]) / length

    def paths(self, protected):
        used = set()

        def trace(start, link):
            v = start
            pts = [self.vertices[v][0]]
            inks = []
            while link not in used:
                used.add(link)
                a, _, ink, anchors = self.links[link]
                if ink:
                    inks.extend(ink)
                if anchors:
                    pts.extend(anchors if a == v else reversed(anchors))
                v = self.other(link, v)
                pts.append(self.vertices[v][0])
                follow = self.adjacent[v] - used
                if v in protected or len(self.adjacent[v]) != 2 or len(follow) != 1:
                    break
                link = next(iter(follow))
            return v, pts, inks

        for v, links in self.adjacent.items():
            if v not in protected and len(links) == 2:
                continue
            for link in sorted(links - used):
                yield v, trace(v, link)
        for link, (v, _, _, _) in enumerate(self.links):
            if link in used:
                continue
            target = self.other(link, v)
            # A closed geometric ring needs two endpoints in the editor.
            used.add(link)
            yield v, (target, [self.vertices[v][0], self.vertices[target][0]], self.links[link][2] or [])
            rest = self.adjacent[v] - used
            if rest:
                yield v, trace(v, next(iter(rest)))


def pilot_axis(commands):
    pts = [p for _, segment in commands for p in segment]
    x0, y0, x1, y1 = bounds(pts)
    w, h = x1 - x0, y1 - y0
    # PDF dash caps have radius 0.173 pt. For a hop/corner keep its original
    # painted vector and infer its long axis only where it is unambiguous.
    if w >= h * 1.3:
        axis_y = (y0 + y1) / 2
        return (x0 + min(.173, w / 5), axis_y), (x1 - min(.173, w / 5), axis_y)
    if h >= w * 1.3:
        axis_x = (x0 + x1) / 2
        return (axis_x, y0 + min(.173, h / 5)), (axis_x, y1 - min(.173, h / 5))
    return None


def dash_continuity(net, medium):
    # Same vector color, small measured gaps, outward endpoints. Requiring
    # mutual nearest partners prevents tying adjacent parallel pilot lines.
    candidates = [v for v in net.adjacent if net.vertices[v][1] == medium and len(net.adjacent[v]) == 1]
    directions = {v: net.direction(v) for v in candidates}
    cells = defaultdict(list)
    for v in candidates:
        x, y = net.vertices[v][0]
        cells[math.floor(x / PILOT_GAP), math.floor(y / PILOT_GAP)].append(v)
    best = {}
    for a in candidates:
        pa = net.vertices[a][0]
        cx, cy = (math.floor(p / PILOT_GAP) for p in pa)
        neighbors = (v for x in range(cx - 1, cx + 2) for y in range(cy - 1, cy + 2)
                     for v in cells[x, y] if v > a)
        for b in neighbors:
            pb = net.vertices[b][0]
            if abs(pa[0] - pb[0]) > PILOT_GAP or abs(pa[1] - pb[1]) > PILOT_GAP:
                continue
            gap = distance(pa, pb)
            if not .025 < gap <= PILOT_GAP or a == net.other(next(iter(net.adjacent[b])), b):
                continue
            u, v = directions[a], directions[b]
            if not u or not v:
                continue
            vx, vy = (pb[0] - pa[0]) / gap, (pb[1] - pa[1]) / gap
            parallel = abs(u[0] * v[0] + u[1] * v[1]) > .97
            if parallel and abs(vx * u[1] - vy * u[0]) * gap > .16:
                continue
            if vx * u[0] + vy * u[1] < -.075 or -vx * v[0] - vy * v[1] < -.075:
                continue
            if gap < best.get(a, (math.inf, 0))[0]:
                best[a] = gap, b
            if gap < best.get(b, (math.inf, 0))[0]:
                best[b] = gap, a
    for a, (_, b) in best.items():
        if a < b and best.get(b, (0, None))[1] == a:
            net.connect(a, b, [])


def compact_dump(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


def extract(layout):
    art, wires, dots = [], [], []
    for d in PAGE.get_drawings():
        stroke, fill = color(d["color"]), color(d["fill"])
        route = COLORS.get(stroke)
        for chain in subpaths(vector_commands(d)):
            points = [p for _, pts in chain for p in pts]
            box = bounds(points)
            left, top, right, bottom = box
            width, height = right - left, bottom - top
            if fill == (0, 0, 0) and .18 < width < .9 and abs(width - height) < .10 and all(
                    cmd == "C" for cmd, _ in chain):
                dots.append(((left + right) / 2, (top + bottom) / 2))
                art.append(add_art(chain, d))
                continue
            if route:
                for kind, pts in chain:
                    if distance(pts[0], pts[-1]) < .015:
                        continue
                    wires.append((route, pts, add_art([(kind, pts)], d)))
                continue
            if fill == (.8, .4, 0) and width < 9 and height < 9:
                axis = pilot_axis(chain)
                if axis:
                    wires.append(("pilot", axis, add_art(chain, d)))
                else:
                    art.append(add_art(chain, d))
                continue
            if stroke in ((0, 0, 0), (.137, .094, .082)) or fill == (0, 0, 0):
                # A rectangle may contain a valve with a separate adjacent check.
                # Assign each contained subpath to the smallest named symbol.
                candidates = [item for item in layout.values()
                              if within((left, top), item["box"], .045) and within((right, bottom), item["box"], .045)]
                if candidates:
                    item = min(candidates, key=lambda v: (v["box"][2] - v["box"][0]) * (v["box"][3] - v["box"][1]))
                    item.setdefault("paths", []).append(add_art(chain, d, item["origin"]))
                    item.setdefault("parts", []).extend(chain)
                    continue
                if stroke == (0, 0, 0) and all(k == "L" and fitting_black_line(p[0], p[-1]) for k, p in chain):
                    for k, pts in chain:
                        wires.append(("black", pts, add_art([(k, pts)], d)))
                    continue
            art.append(add_art(chain, d))
    return art, wires, dots


def build_network(wires, dots):
    net = Network()
    dot_vertices = defaultdict(set)
    # Printed T contacts whose branches are separate PDF vectors.
    tees = {
        "signal": [(678.9, 107.6), (678.94, 94.235)],  # AL5/QN53, both work lines
        "work": [(434.41, 240.20), (377.294, 228.765)],  # QN41 and QN37 inlet
        "return": [(479.060, 179.308)],  # QN33 outlet after the RM19 branch
    }
    for medium, pts, ink in wires:
        a, b = pts[0], pts[-1]
        if len(pts) == 2 and distance(a, b) > .3:
            stops = []
            for j, dot in enumerate(dots):
                candidate, t = projected(dot, a, b)
                if distance(candidate, dot) <= .095:
                    stops.append((t, candidate, j))
            for tee in tees.get(medium, ()):
                candidate, t = projected(tee, a, b)
                if .01 < t < .99 and distance(candidate, tee) <= EPSILON:
                    stops.append((t, candidate, None))
            if stops:
                trace = [(0, a, None), *sorted(stops), (1, b, None)]
                for (_, u, dot1), (_, v, dot2) in zip(trace, trace[1:]):
                    aa, bb = net.vertex(u, medium), net.vertex(v, medium)
                    if dot1 is not None:
                        dot_vertices[dot1].add(aa)
                    if dot2 is not None:
                        dot_vertices[dot2].add(bb)
                    if medium == "pilot":
                        # Keep the dash's original shape as one piece of ink.
                        fields = [ink] if u == a else []
                    else:
                        fields = [[path_d([("L", (u, v))]), *ink[1:]]]
                    net.connect(aa, bb, fields)
                continue
        net.connect(net.vertex(a, medium), net.vertex(b, medium), [ink],
                    anchors=pts[1:-1] if len(pts) > 2 else None)

    dash_continuity(net, "pilot")
    dash_continuity(net, "signal")

    # AL5/QN54 outlet and the shared travel work line use different PDF red tones.
    qn54_return = (689.616, 102.552)
    net.connect(net.vertex(qn54_return, "signal"), net.vertex(qn54_return, "work"), [])

    # On this sheet the QN22 outlet is painted as filled red vectors, not
    # strokes. Its two raised crossings stay separate from the bypass lines.
    swing_outlet = [(440.22, 123.94), (440.22, 125.03), (454, 125.03),
                    (454.23, 125.41), (454.49, 125.50), (454.76, 125.41),
                    (454.96, 125.03), (455.90, 125.03), (456.1, 125.41),
                    (456.39, 125.50), (456.65, 125.41), (456.87, 125.03),
                    (458.25, 125.03), (458.25, 127.94)]
    net.connect(net.vertex(swing_outlet[0], "work"), net.vertex(swing_outlet[-1], "work"),
                [], anchors=swing_outlet[1:-1])
    # QN40 outlet: the original red horizontal line ends at the elbow to
    # U3. Join the two red ends across their measured printing gap.
    net.connect(net.vertex((457.873, 244.108), "work"), net.vertex((458.374, 244.108), "work"), [])

    # Laser-cut crossings are arcs and do not join. A printed circular node
    # explicitly identifies a connection and can bridge different ink colors.
    for ids in dot_vertices.values():
        if len(ids) > 1:
            a, *rest = sorted(ids)
            for b in rest:
                net.connect(a, b, [])
    # Through K3/K4/K7 the same original hose continues in black ink.
    for a, (pa, tone) in enumerate(net.vertices):
        if tone != "black" or len(net.adjacent[a]) != 1:
            continue
        options = [(distance(pa, pb), b) for b, (pb, col) in enumerate(net.vertices)
                   if col in ("pilot", "work") and len(net.adjacent[b]) == 1 and distance(pa, pb) <= .34]
        if options:
            net.connect(a, min(options)[1], [])
    return net


# Coordinates point to the printed arrows in the rotated source page.
# References are wired individually and keep the PDF's duplicated labels.
REFERENCES = {
    "P1": ((368.6, 69.5), (149.2, 383.0)),
    "P2": ((456.4, 69.5), (166.9, 383.0)),
    "Bc": ((321.0, 228.7), (605.6, 446.2)),
    "Ac": ((321.0, 215.3), (625.7, 446.2)),
    "Bb": ((321.0, 174.3), (673.4, 447.4)),
    "Ab": ((300.4, 179.3), (690.7, 447.4)),
    "Ba1": ((493.7, 262.8), (759.4, 446.2)),
    "Aa": ((494.6, 280.7), (779.6, 446.2)),
    "As": ((500.5, 136.0), (685.7, 211)),
    "Bs": ((500.5, 140.2), (652, 211)),
    "Atr": ((500.5, 104.9), (592.2, 123.0)),
    "Btr": ((500.5, 109.1), (598.4, 129.8)),
    "AtL": ((321.0, 137.6), (599.2, 108.0)),
    "BtL": ((321.0, 132.6), (594.1, 114.7)),
    "XBs": ((500.5, 126.7), (241.2, 70.2)),
    "XAs": ((500.5, 131.1), (241.2, 88.2)),
    "XAtR": ((500.5, 99.0), (223.6, 255.2)),
    "XBtR": ((500.5, 93.1), (223.6, 279.9)),
    "XAtL": ((321.0, 127.5), (223.6, 265.6)),
    "XBtL": ((321.0, 122.5), (223.6, 288.2)),
    "XAc": ((321.0, 207.0), (241.2, 155.3)),
    "XBc": ((321.0, 201.9), (241.2, 167.7)),
    "XBb1": ((321.0, 168.4), (238.0, 173.5)),
    "XAb1": ((321.0, 162.6), (237.1, 195.2)),
    "XBb2": ((500.5, 168.4), (228.3, 184.0)),
    "XAa1": ((493.7, 251.1), (233.6, 96.5)),
    "XAa2": ((321.0, 251.1), (228, 100.7)),
    "XBa1": ((493.7, 256.9), (233.6, 112.4)),
    "XBa2": ((321.0, 256.9), (233.6, 117.3)),
    "PbL": ((321.0, 190.7), (238.0, 183.6)),
    "PaL": ((494.5, 294.8), (233.6, 107.3)),
    "Pna1": ((493.6, 238.3), (258.5, 83.9)),
    "Pna2": ((321.0, 245.9), (237.1, 200.2)),
    "XBp2": ((321.0, 298.2), (228.5, 163.4)),
    "Pv1": ((391.3, 433.7), (228.3, 175.2)),
    "Pv2": ((370.3, 433.7), (233.8, 190.1)),
    "RS1": ((479.2, 320.4), (650.2, 277.1)),
    "RS2": ((471.0, 320.4), (694.6, 277.1)),
    "Md2": ((302.7, 95.7), (351, 478.1)),
    "Md3": ((507, 401.8), (351, 484.4)),
    "Md5": ((500.5, 192.4), (351, 494.2)),
    "Sd1": ((748.1, 287.9), (447.5, 507.6)),
    "Sd2": ((596.8, 288), (447.5, 519.5)),
    "Sd3": ((588.7, 118.9), (447.5, 531.5)),
}


def select_references(net):
    result = {}
    ends = [v for v, paths in net.adjacent.items() if len(paths) == 1]
    claimed = {}
    for label, places in REFERENCES.items():
        pair = []
        gaps = []
        for xy in places:
            hits = [(distance(xy, net.vertices[v][0]), v) for v in ends if v not in claimed or distance(xy, claimed[v]) <= .4]
            gap, v = min(hits)
            gaps.append(round(gap, 2))
            pair.append(v)
        if max(gaps) <= 3.1 and pair[0] != pair[1]:
            result[label] = pair
            claimed.update(zip(pair, places))
        else:
            net.open_gaps.append([label, *gaps])
    return result


def contour_segments(commands):
    for kind, pts in commands:
        if kind == "L":
            yield pts[0], pts[-1]
            continue
        previous = pts[0]
        for i in range(1, 9):
            t = i / 8
            x = 1 - t
            p = tuple(x ** 3 * a + 3 * x * x * t * b + 3 * x * t * t * c + t ** 3 * d
                      for a, b, c, d in zip(*pts))
            yield previous, p
            previous = p


# The K3V circles have two tangential contacts on the lower half. A colored
# suction or drain run can approach at a position missed by a contour test.
PUMP_TERMINALS = {
    "GP-GP1": {"P": ((143.7, 456.0), "work"), "S": ((143.7, 463.9), "suction"),
               "D": ((141.4, 463.2), "drain")},
    "GP-GP2": {"P": ((172.6, 456.0), "work"), "S": ((172.6, 463.9), "suction"),
               "D": ((174.8, 463.2), "drain")},
    "GP-GP3": {"P": ((184.8, 457.3), "pilot"), "S": ((184.8, 462.5), "suction")},
}

PRESSURE_CONTACTS = {
    "CM-F4": {"P": ((396.2, 476.2), "return"), "T": ((396.2, 479.6), "return")},
    "V0-QN38": {"P": ((446.463, 222.043), "work"), "T": ((441.433, 222.043), "return")},
    "V0-QN22": {"G1": ((435.42, 121.68), "work"), "G2": ((440.22, 123.94), "work")},
    "V0-QN23": {"U3": ((458.25, 127.94), "work")},
    "V0-QN27": {"G1": ((386.92, 149.83), "work"), "G2": ((384.22, 152.529), "work")},
    "V0-QN40": {"G1": ((436.864, 240.202), "work"), "G2": ((439.467, 242.636), "work")},
}


def terminal_points(net, layout, references):
    outlines = {key: list(contour_segments(item.get("parts", []))) for key, item in layout.items()}
    blocked = {v for pair in references.values() for v in pair}
    by_symbol = defaultdict(list)
    for v, (p, _) in enumerate(net.vertices):
        if v in blocked or len(net.adjacent[v]) != 1:
            continue
        options = []
        for key, item in layout.items():
            if not item.get("parts") or not within(p, item["box"], .72):
                continue
            gap = min(distance(p, projected(p, a, b)[0]) for a, b in outlines[key])
            if gap <= .64:
                options.append((gap, key))
        if options:
            by_symbol[min(options)[1]].append(v)
    for key, nameds in (PUMP_TERMINALS | PRESSURE_CONTACTS).items():
        for point_name, (point_xy, medium) in nameds.items():
            candidates = [(distance(p, point_xy), v) for v, (p, tone) in enumerate(net.vertices)
                          if (tone == medium or tone == "signal" and medium == "work")
                          and net.adjacent[v] and v not in blocked
                          and (key not in PUMP_TERMINALS or len(net.adjacent[v]) == 1)]
            gap, v = min(candidates)
            if gap > (.82 if key in PUMP_TERMINALS else .13):
                raise ValueError(f"Contato {key}:{point_name} não localizado a {gap:.2f} pt")
            if v not in by_symbol[key]:
                for previous in by_symbol.values():
                    if v in previous:
                        previous.remove(v)
                by_symbol[key].append(v)
    return by_symbol


def frame_data():
    frames = []
    for key, (title, box) in FRAMES.items():
        x1, y1, x2, y2 = box
        frames.append(dict(m="hydraulic", id="SY750-" + key, name=title, x=round(x1 * SCALE), y=round(y1 * SCALE),
                           w=max(160, round((x2 - x1) * SCALE)), h=max(120, round((y2 - y1) * SCALE)),
                           sy750SourceFrame=True))
    return frames


def block_reference_ports(references):
    """Give the two ends of named continuities their original block owners."""
    pairs = {}
    for names, group in [
        ("P1 P2", "GP"), ("Bc Ac Bb Ab Ba1 Aa", "C"),
        ("Atr Btr AtL BtL", "QN"), ("XBs XAs XAa1 XAa2 XBa1 XBa2 PaL Pna1", "K3"),
        ("XAc XBc XBb1 XAb1 XBb2 PbL Pna2 XBp2", "K4"),
        ("XAtR XAtL", "PED"), ("XBtR XBtL", "K6"), ("Md2 Md5", "CM"),
        ("RS1", "AL2"), ("RS2", "AL3")
    ]:
        pairs.update({name: ("V0", group) for name in names.split()})
    pairs.update(As=("V0", None), Bs=("V0", None), Pv1=("V1", "K4"), Pv2=("V1", "K4"),
                 Md3=("V1", "CM"), Sd1=("AL3", "F2"), Sd2=("AL2", "F2"), Sd3=("QN", "F2"))

    ports = {}
    for name, anchor_pair in references.items():
        role = "custom"
        if name in {"P1", "P2"}:
            role = "P"
        elif name.startswith("RS"):
            role = "T"
        elif name.startswith(("Md", "Sd")):
            role = "D"
        elif name.startswith(("X", "Pv", "Pna")) or name in {"PaL", "PbL"}:
            role = "X"
        elif name.startswith(("A", "B")):
            role = name[0]
        for v, group in zip(anchor_pair, pairs[name]):
            if group is not None:
                ports.setdefault(v, dict(id="SY750-" + group, name=name, role=role))
    return ports


def graph_project(net, layout, references, terminals):
    catalog = {}
    nodes, edges, joints = [], [], []
    serial = count(1)
    bindings = {}
    for key, item in layout.items():
        origin, group = item["origin"], item["group"]
        x, y = canvas(origin)
        component = next(serial)
        ports = {}
        contact_points = sorted(terminals[key], key=lambda v: net.vertices[v][0])
        port_names = []
        kind = item["kind"]
        # Apply legacy port semantics only when the geometry matches the
        # transcribed position. Unmapped contacts keep stable drawing names.
        known = {}
        code = item["code"]
        if group == "V0" and code in LEGACY["SPOOLS"]:
            known = {name: legacy_bounds((*p, *p))[:2] for name, p in LEGACY["SPOOLS"][code][2].items()}
        for group_spec, names in [("RELIEFS", ("P", "T")), ("CHECKS", ("P", "A")),
                                  ("ORIFICES", ("P", "A"))]:
            if group == "V0" and code in LEGACY[group_spec]:
                spec = LEGACY[group_spec][code]
                known = {n: legacy_bounds((*p, *p))[:2] for n, p in zip(names, spec[1:3])}
        if key in PUMP_TERMINALS:
            known = {name: p for name, (p, _) in PUMP_TERMINALS[key].items()}
        if key in PRESSURE_CONTACTS:
            known.update({name: p for name, (p, _) in PRESSURE_CONTACTS[key].items()})
        if group == "C":
            ordered = sorted(contact_points, key=lambda v: net.vertices[v][0][1])
            for name, v in zip(("A", "B"), ordered):
                known[name] = net.vertices[v][0]
        used = set()
        for v in contact_points:
            p = net.vertices[v][0]
            matched = [(distance(p, pt), name) for name, pt in known.items() if name not in used]
            gap, name = min(matched, default=(math.inf, ""))
            if gap > 1.35:
                name = f"G{len(port_names) + 1}"
                while name in used or name in known:
                    name += "A"
            used.add(name)
            port_names.append(name)
            a, b = canvas(p)
            ports[name] = [a - x, b - y]
            bindings[v] = f"{component}:{name}"
        for name, p in known.items():
            if name not in ports:
                a, b = canvas(p)
                ports[name] = [a - x, b - y]
        catalog[key] = dict(code=code, title=item["name"], kind=kind, ports=ports, paths=item.get("paths", []),
                            bounds=[round((p - origin[i % 2]) * SCALE) for i, p in enumerate(item["box"])],
                            props=item.get("props", {}))
        node = dict(id=component, k=kind, x=x, y=y, partName=code, sy750SheetSymbol=key,
                    blockId="SY750-" + group, blockName=FRAMES[group][0], sourceDraft=True)
        if item.get("props"):
            node["props"] = item["props"]
        nodes.append(node)

    named = defaultdict(list)
    for name, vertices in references.items():
        for v in vertices:
            named[v].append(name)

    block_ports = block_reference_ports(references)

    def key_for(v):
        if v not in bindings:
            x, y = canvas(net.vertices[v][0])
            key = "j:" + str(next(serial))
            j = dict(key=key, x=x, y=y, sy750Junction=True)
            if len(net.adjacent[v]) == 1:
                j["sourceEnd"] = True
            if v in named:
                j["sourceLabel"] = " / ".join(named[v])
            if v in block_ports:
                j["blockPort"] = block_ports[v]
            joints.append(j)
            bindings[v] = key
        return bindings[v]

    for start, (end, shape, ink) in net.paths(set(bindings) | set(named)):
        if start == end:
            # A loop returning to its starting junction must have its own
            # intervening editable point so both sides survive moves.
            if len(shape) < 3:
                continue
            v = net.vertex(shape[len(shape) // 2], net.vertices[start][1], tolerance=0)
            middle = len(shape) // 2
            pieces = [(start, v, shape[:middle + 1], ink), (v, end, shape[middle:], [])]
        else:
            pieces = [(start, end, shape, ink)]
        for a, b, points, paint in pieces:
            use = net.vertices[a][1]
            edge = dict(id=next(serial), a=key_for(a), b=key_for(b),
                        pilot=use in ("pilot", "signal"), sourceColor=use,
                        route=rounded_path(points))
            if len(edge["route"]) < 2:
                edge.pop("route", None)
            if paint:
                edge["sy750Ink"] = paint
            else:
                edge["sy750Join"] = True
            edges.append(edge)
    for name, (a, b) in references.items():
        edges.append(dict(id=next(serial), a=key_for(a), b=key_for(b),
                          pilot=net.vertices[a][1] == "pilot", sourceColor=net.vertices[a][1],
                          sourceReference=name))
    empty = dict(bn=[], be=[], bj=[], bid=0, defaults={})
    hydraulic = dict(bn=nodes, be=edges, bj=joints, bid=next(serial) - 1, defaults={})
    project = dict(version=14, kind="hidrolab-integrated", active="hydraulic",
                   sy750Sheet=True, sheets=dict(hydraulic=hydraulic, pneumatic=empty),
                   electrical=dict(nodes=[], wires=[], junctions=[], id=0), reconFrames=frame_data())
    return catalog, project


def write_annotations(art):
    ns = "http://www.w3.org/2000/svg"
    ET.register_namespace("", ns)
    ET.register_namespace("xlink", "http://www.w3.org/1999/xlink")
    source = ET.fromstring(PAGE.get_svg_image(text_as_path=True))
    graphic = ET.Element(f"{{{ns}}}svg", {"viewBox": "0 0 8420 5952.2"})
    for child in source:
        if child.tag == f"{{{ns}}}defs":
            graphic.append(child)
    # Colored PDF remnants are context for the editable pipes. Keep reference
    # geometry visible in gray, with black labels and junction dots intact.
    style = ET.SubElement(graphic, f"{{{ns}}}style")
    style.text = (
        'svg > path[fill^="#"]:not([fill="#000000"], [fill="#231815"], [fill="#ffffff"], [fill="#555555"])'
        ' { fill: #8795a6; opacity: .45; }'
        ' svg > path[stroke^="#"]:not([stroke="#000000"], [stroke="#231815"])'
        ' { stroke: #8795a6; opacity: .45; }'
    )
    for d, fill, stroke, width in art:
        ET.SubElement(graphic, f"{{{ns}}}path", d=d, fill=fill, stroke=stroke, **{
            "stroke-width": str(width), "stroke-linecap": "round", "stroke-linejoin": "round"
        })
    letters = ET.SubElement(graphic, f"{{{ns}}}g", transform="scale(10)")
    for glyph in source.iter(f"{{{ns}}}use"):
        if glyph.get("{http://www.w3.org/1999/xlink}href", "").startswith("#font_"):
            letters.append(glyph)
    ET.ElementTree(graphic).write(DIST / "sy750h-annotations.svg", encoding="utf-8")


def main():
    layout = read_layout()
    for item in layout.values():
        x1, y1, x2, y2 = item["box"]
        item["origin"] = (x1 + x2) / 2, (y1 + y2) / 2
    art, wires, dots = extract(layout)
    net = build_network(wires, dots)
    refs = select_references(net)
    terminals = terminal_points(net, layout, refs)
    catalog, project = graph_project(net, layout, refs, terminals)
    write_annotations(art)
    compact_dump(DIST / "sy750h-pro.json", project)
    compact_dump(DIST / "sy750h-sheet-symbols.json", catalog)
    sheet = project["sheets"]["hydraulic"]
    print("Componentes, ligações, pontos:", *(len(sheet[k]) for k in ("bn", "be", "bj")))
    print("Cores das linhas:", {tone: sum(e["sourceColor"] == tone for e in sheet["be"]) for tone in PALETTE})
    print("Referências:", ", ".join(refs))
    print("Referências a localizar:", net.open_gaps)
    print("Símbolos sem contornos vetoriais:", [k for k, d in catalog.items() if not d["paths"]])
    print("Atuadores:", {k: n["ports"] for k, n in catalog.items() if k.startswith("C-")})


if __name__ == "__main__":
    main()
