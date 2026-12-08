"""Reproduce the confirmed sheet-1 geometry and native HidroLab project.

Run from the repository root with PyMuPDF: python tools/rebuild-sy750h.py
Coordinates in the V0 tables refer to the 7× PDF crop at (289, 60) points.
"""

import json
from pathlib import Path

import fitz


ROOT = Path(__file__).resolve().parents[1]
PDF = ROOT / "dist/sy750h.pdf"
SPOOLS = {
    "QN15": ("TRAVEL STRAIGHT", (530, 247, 648, 285),
             {"P1": (557, 249), "G1": (570, 249), "G2": (557, 284), "G3": (570, 284), "R": (548, 273), "X": (647, 267)}),
    "QN16": ("TRAVEL RIGHT", (995, 251, 1300, 295),
             {"U1": (1158, 252), "U2": (1172, 252), "U3": (1184, 252), "U4": (1197, 252), "L1": (1158, 294), "L2": (1172, 294), "L3": (1184, 294), "L4": (1197, 294), "X": (997, 282), "Y": (1298, 273), "R": (1269, 285), "Aux": (1048, 292)}),
    "QN21": ("TRAVEL LEFT", (430, 449, 731, 494),
             {"U1": (532, 452), "U2": (544, 452), "U3": (557, 452), "U4": (570, 452), "L1": (532, 493), "L2": (544, 493), "L3": (557, 493), "L4": (570, 493), "X": (432, 473), "Y": (730, 481), "R": (460, 485), "Aux": (671, 491)}),
    "QN23": ("SWING", (1058, 473, 1299, 519),
             {"U1": (1158, 476), "U2": (1172, 476), "U3": (1184, 476), "U4": (1197, 476), "L1": (1158, 518), "L2": (1172, 518), "L3": (1184, 518), "L4": (1197, 518), "X": (1059, 497), "Y": (1297, 497), "R1": (1088, 508), "R2": (1269, 508)}),
    "QN28": ("BOOM 1", (431, 735, 672, 783),
             {"U1": (531, 738), "U2": (544, 738), "U3": (557, 738), "U4": (571, 738), "Bb": (531, 780), "L2": (544, 780), "L3": (557, 780), "L4": (571, 780), "X": (432, 759), "Y": (670, 758), "R1": (460, 771), "R2": (642, 771)}),
    "QN29": ("BOOM 2", (1051, 735, 1306, 783),
             {"U1": (1158, 738), "U2": (1172, 738), "U3": (1185, 738), "U4": (1198, 738), "L1": (1158, 780), "L2": (1172, 780), "L3": (1185, 780), "X": (1051, 759), "Y": (1304, 759), "R": (1275, 772)}),
    "QN34": ("BUCKET", (431, 1006, 673, 1053),
             {"U1": (531, 1009), "U2": (544, 1009), "U3": (557, 1009), "U4": (571, 1009), "Bc": (531, 1051), "Ac": (544, 1051), "L3": (557, 1051), "L4": (571, 1051), "X": (432, 1029), "Y": (671, 1029), "R1": (460, 1041), "R2": (642, 1041)}),
    "QN35": ("OPTION", (1058, 1006, 1298, 1053),
             {"U1": (1158, 1009), "U2": (1172, 1009), "U3": (1185, 1009), "U4": (1198, 1009), "L1": (1158, 1051), "L2": (1172, 1051), "Bo": (1185, 1051), "Ao": (1198, 1051), "X": (1059, 1029), "Y": (1297, 1029), "R1": (1088, 1041), "R2": (1269, 1041)}),
    "QN43": ("ARM 2", (442, 1355, 654, 1402),
             {"U1": (531, 1357), "U2": (544, 1357), "U3": (557, 1357), "Ba": (531, 1400), "L2": (544, 1400), "L3": (557, 1400), "X": (443, 1379), "Y": (652, 1379), "R1": (472, 1391), "R2": (624, 1391)}),
    "QN44": ("ARM 1", (1058, 1355, 1299, 1402),
             {"U1": (1158, 1357), "U2": (1172, 1357), "U3": (1185, 1357), "U4": (1192, 1357), "U5": (1198, 1357), "L1": (1158, 1400), "L2": (1172, 1400), "L3": (1185, 1400), "Ba1": (1198, 1400), "X": (1059, 1378), "Y": (1297, 1378), "R1": (1088, 1391), "R2": (1269, 1391)}),
    "QN14": ("Alívio principal com pilotagem", (396, 147, 435, 232),
             {"G1": (433, 167), "R": (398, 167), "X": (410, 230)}),
    "QN31": ("Seção da lança", (440, 846, 505, 884),
             {"G1": (475, 846), "G2": (503, 865), "G3": (475, 882), "X": (440, 865)}),
    "QN47": ("Seção do braço", (1213, 1567, 1278, 1605),
             {"G1": (1233, 1567), "G2": (1214, 1585), "G3": (1233, 1604), "X": (1277, 1585)}),
}
# U/L and G are editing identifiers where the drawing has no terminal code.
# Each item is the manufacturer's spring-adjusted relief with a documented setting.
RELIEFS = {
    "QN30": ((689, 805, 730, 856), (689, 837), (730, 837), 390),
    "QN36": ((412, 1124, 449, 1176), (449, 1146), (412, 1146), 390),
    "QN37": ((642, 1104, 680, 1156), (642, 1134), (680, 1134), 390),
    "QN45": ((685, 1458, 723, 1509), (686, 1480), (722, 1480), 390),
    "QN46": ((1274, 1459, 1313, 1509), (1275, 1480), (1311, 1480), 390),
}
ORIFICES = {
    "RN3": ((1328, 100, 1346, 129), (1336, 100), (1336, 128)),
    "RN4": ((948, 121, 964, 151), (955, 121), (955, 150)),
    "RN5": ((887, 121, 906, 151), (897, 121), (897, 150)),
}
CHECKS = {
    "RM10": ((502, 158, 523, 178), (521, 167), (506, 167)),
    "RM11": ((502, 188, 524, 207), (521, 197), (506, 197)),
    "RM18": ((697, 792, 718, 807), (717, 800), (698, 800)),
    "RM23": ((399, 1102, 420, 1119), (400, 1111), (420, 1111)),
    "RM25": ((649, 1172, 671, 1190), (670, 1181), (650, 1181)),
    "RM29": ((703, 1435, 727, 1454), (726, 1445), (704, 1445)),
    "RM30": ((1276, 1506, 1297, 1525), (1296, 1515), (1277, 1515)),
}


def json_file(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def xy(point, matrix):
    p = point * matrix
    return (p.x - 289) * 7, (p.y - 60) * 7


def contour(drawing, matrix, bounds, origin):
    """Keep only black vector subpaths confined to this symbol's crop."""
    paths = []
    current = []
    end = None
    for item in drawing["items"]:
        kind, *args = item
        if kind == "re":
            rect = args[0]
            corners = [rect.tl, rect.tr, rect.br, rect.bl, rect.tl]
            segments = [("l", a, b) for a, b in zip(corners, corners[1:])]
        elif kind == "qu":
            quad = args[0]
            corners = [quad.ul, quad.ur, quad.lr, quad.ll, quad.ul]
            segments = [("l", a, b) for a, b in zip(corners, corners[1:])]
        else:
            segments = [(kind, *args)]
        for kind, *args in segments:
            if kind not in ("l", "c"):
                continue
            points = [xy(p, matrix) for p in args]
            if not all(bounds.x0 <= x <= bounds.x1 and bounds.y0 <= y <= bounds.y1 for x, y in points):
                end = None
                continue
            transformed = [" ".join(f"{c - o:.2f}" for c, o in zip(p, origin)) for p in points]
            if points[0] != end or not current:
                current.append("M" + transformed[0])
            current.append(("L" if kind == "l" else "C") + " ".join(transformed[1:]))
            end = points[-1]
    if current:
        paths.append(["".join(current), drawing["fill"] == (0, 0, 0), drawing["color"] == (0, 0, 0)])
    return paths


class Project:
    def __init__(self):
        self.components = []
        self.edges = []
        self.junctions = []
        self.points = {}
        self.frames = []
        self.serial = 0

    def ident(self):
        self.serial += 1
        return self.serial

    def node(self, kind, code, center, ports, block, **options):
        node_id = self.ident()
        self.components.append(dict(id=node_id, k=kind, x=center[0], y=center[1], partName=code,
                                   blockId=block["id"], blockName=block["name"], **options))
        for name, point in ports.items():
            self.points[f"{code}:{name}"] = (f"{node_id}:{name}", point)

    def junction(self, key, point, block=None, label=None):
        ident = f"j:{self.ident()}"
        junction = dict(key=ident, x=point[0], y=point[1])
        if block is not None:
            junction["blockPort"] = dict(id=block["id"], name=label or key, role="custom")
        self.junctions.append(junction)
        self.points[key] = ident, point

    def edge(self, start, end, *via, color="work"):
        a, first = self.points[start]
        b, last = self.points[end]
        route = [first, *via, last]
        if any((x != u and y != v) for (x, y), (u, v) in zip(route, route[1:])):
            raise ValueError(f"Rota sem cotovelo ortogonal: {start} → {end}: {route}")
        self.edges.append(dict(id=self.ident(), a=a, b=b, pilot=color == "pilot",
                               route=route, sourceColor=color))

    def frame(self, ident, name, x, y, w, h):
        frame = dict(m="hydraulic", id=ident, name=name, x=x, y=y, w=w, h=h)
        self.frames.append(frame)
        return frame

    def data(self):
        empty = dict(bn=[], be=[], bj=[], bid=0, defaults={})
        sheet = dict(bn=self.components, be=self.edges, bj=self.junctions, bid=self.serial, defaults={})
        return dict(version=14, kind="hidrolab-integrated", active="hydraulic",
                    sheets=dict(hydraulic=sheet, pneumatic=empty),
                    electrical=dict(nodes=[], wires=[], junctions=[], id=0),
                    reconFrames=self.frames)


def build():
    page = fitz.open(PDF)[0]
    drawings = page.get_drawings()
    matrix = page.rotation_matrix
    black = [(d, d["rect"] * matrix) for d in drawings if d["color"] in (None, (0, 0, 0))
             and d["fill"] in (None, (0, 0, 0))]
    project = Project()
    v0 = project.frame("SY750-V0", "SY750H PRO · V0 — Comando principal", 303, 91, 1100, 1726)
    catalog = {}

    def add_symbol(code, name, kind, bounds, ports, **properties):
        l, t, r, b = bounds
        origin = (round((l + r) / 2), round((t + b) / 2))
        crop = fitz.Rect(l - 0.65, t - 0.65, r + 0.65, b + 0.65)
        page_crop = fitz.Rect(289 + crop.x0 / 7, 60 + crop.y0 / 7, 289 + crop.x1 / 7, 60 + crop.y1 / 7)
        catalog[code] = dict(name=name, kind=kind, props=properties.get("props", {}),
                             ports={key: [point[0] - origin[0], point[1] - origin[1]]
                                    for key, point in ports.items()},
                             paths=[path for drawing, area in black if area.intersects(page_crop) or page_crop.contains(area)
                                    for path in contour(drawing, matrix, crop, origin)])
        if not catalog[code]["paths"]:
            raise ValueError(f"Símbolo vazio no PDF: {code}")
        project.node(kind, code, origin, ports, v0, sy750Symbol=code,
                     partCaption=name if code in SPOOLS else "", **properties)

    for code, (name, bounds, ports) in SPOOLS.items():
        add_symbol(code, name, "sy750Spool", bounds, ports, sourceDraft=True)

    for code, (bounds, inlet, outlet, setting) in RELIEFS.items():
        add_symbol(code, "Alívio", "relief", bounds, {"P": inlet, "T": outlet}, props={"set": setting})

    for code, (bounds, inlet, outlet) in CHECKS.items():
        add_symbol(code, "Retenção", "check", bounds, {"P": inlet, "A": outlet})

    for code, (bounds, end_a, end_b) in ORIFICES.items():
        add_symbol(code, "Orifício fixo Ø 0,7 mm", "fixedOrifice", bounds, {"P": end_a, "A": end_b},
                   props={"diameter": .7}, sourceDraft=True)

    add_v0_routes(project, v0)
    add_v0_inlets(project, v0)
    add_cylinders(project)
    for terminal in ("Bc", "Ac", "Bb", "Ab", "Ba1", "Aa"):
        a, _ = project.points[terminal]
        b, _ = project.points["act-" + terminal]
        project.edges.append(dict(id=project.ident(), a=a, b=b, pilot=False,
                                  sourceColor="work", sourceReference=terminal))

    # The asset script runs before the HidroLab UI registration.
    target = ROOT / "dist/projects/sy750h-symbols.js"
    target.write_text("/* Vetores da folha 1 de sy750h.pdf. Gerado por tools/rebuild-sy750h.py. */\n"
                      "const sy750Symbols = " + json.dumps(catalog, ensure_ascii=False, separators=(",", ":"))
                      + ";\n", encoding="utf-8")
    json_file(ROOT / "dist/projects/sy750h-pro-parcial.json", project.data())


def add_v0_routes(p, f):
    port = lambda key, x, y: p.junction(key, (x, y), f)
    joint = lambda key, x, y: p.junction(key, (x, y))
    line = p.edge

    # Work lines: six named terminals continue on the C1–C4 part of the source sheet.
    for name, x, y in [
        ("Bb", 303, 800), ("Ab", 303, 835), ("Ac", 303, 1087),
        ("Bc", 303, 1181), ("Ba1", 1403, 1420), ("Aa", 1403, 1545),
        ("Ao", 1403, 1087), ("Bo", 1403, 1181), ("As", 1403, 532), ("Bs", 1403, 561)
    ]:
        port(name, x, y)

    joint("Bb-spool", 531, 800)
    joint("Bb-protect", 673, 800)
    joint("Ab-QN31", 475, 835)
    joint("Ac-protect", 481, 1087)
    joint("Ac-check", 481, 1111)
    joint("Bc-spool", 531, 1181)
    joint("Bc-protect", 618, 1181)
    joint("Ba-spool2", 531, 1420)
    joint("Ba-protect", 661, 1420)
    joint("Ba-check", 661, 1445)
    joint("Ba-spool1", 1198, 1420)
    joint("Aa-QN47", 1233, 1545)
    joint("Aa-protect", 1233, 1515)
    joint("option-A-protect", 1229, 1087)
    joint("option-B-protect", 1126, 1181)

    line("Bb", "Bb-spool")
    line("QN28:Bb", "Bb-spool")
    line("Bb-spool", "Bb-protect")
    line("Bb-protect", "RM18:A")
    line("Bb-protect", "QN30:P", (673, 837))
    line("Ab", "Ab-QN31")
    line("Ab-QN31", "QN31:G1")
    line("Ac", "Ac-protect")
    line("Ac-protect", "QN34:Ac", (544, 1087))
    line("Ac-protect", "Ac-check")
    line("Ac-check", "RM23:A")
    line("Ac-check", "QN36:P", (481, 1146))
    line("Bc", "Bc-spool")
    line("Bc-spool", "QN34:Bc")
    line("Bc-spool", "Bc-protect")
    line("Bc-protect", "RM25:A")
    line("Bc-protect", "QN37:P", (618, 1134))
    line("QN43:Ba", "Ba-spool2")
    line("Ba-spool2", "Ba-protect")
    line("Ba-protect", "Ba-spool1")
    line("Ba-spool1", "QN44:Ba1")
    line("Ba-spool1", "Ba1")
    line("Ba-protect", "Ba-check")
    line("Ba-check", "QN45:P", (661, 1480))
    line("Ba-check", "RM29:A")
    line("Aa", "Aa-QN47")
    line("Aa-QN47", "QN47:G1")
    line("Aa-QN47", "Aa-protect")
    line("Aa-protect", "RM30:A")
    line("Aa-protect", "QN46:P", (1233, 1480))
    line("QN35:Ao", "option-A-protect", (1198, 1087))
    line("option-A-protect", "Ao")
    # The right-hand Bo segment crosses the vertical feeds without joining them.
    joint("Bo-spool", 1185, 1181)
    line("QN35:Bo", "Bo-spool")
    line("Bo-spool", "option-B-protect")
    line("Bo-spool", "Bo")
    line("QN23:L4", "As", (1197, 532))
    line("QN23:L3", "Bs", (1184, 561))

    # Local relief/anti-cavitation pairs end at the verified gallery take-offs.
    # The take-offs stay open until the full manifold gallery is transcribed.
    for code, rm, tie, relief_y, check_y, extension in [
        ("QN30", "RM18", 742, 837, 800, (756, 800)),
        ("QN36", "RM23", 372, 1146, 1111, (372, 1099)),
        ("QN37", "RM25", 700, 1134, 1181, (720, 1181)),
        ("QN45", "RM29", 751, 1480, 1445, (776, 1445)),
        ("QN46", "RM30", 1331, 1480, 1515, (1331, 1470)),
    ]:
        joint(code + "-return", tie, relief_y)
        joint(rm + "-return", tie, check_y)
        p.junction(code + "-continuation", extension)
        line(code + ":T", code + "-return", color="return")
        line(code + "-return", rm + "-return", color="return")
        line(rm + ":P", rm + "-return", color="return")
        line(rm + "-return", code + "-continuation", color="return")

    for code, side, name, x, y, bends in [
        ("QN15", "X", "Piloto-QN15", 701, 267, ()),
        ("QN23", "X", "XBs", 1403, 467, ((1038, 497), (1038, 467))),
        ("QN23", "Y", "XAs", 1403, 497, ()),
        ("QN28", "X", "XBb1", 303, 759, ()),
        ("QN28", "Y", "XAb1", 303, 718, ((680, 758), (680, 718))),
        ("QN29", "X", "XAb2", 1403, 683, ((1038, 759), (1038, 683))),
        ("QN29", "Y", "XBb2", 1403, 759, ()),
        ("QN34", "X", "XAc", 303, 1029, ()),
        ("QN34", "Y", "XBc", 303, 994, ((680, 1029), (680, 994))),
        ("QN35", "Y", "XAo", 1403, 1029, ()),
        ("QN43", "X", "XBa2", 303, 1379, ()),
        ("QN43", "Y", "XAa2", 303, 1338, ((662, 1379), (662, 1338))),
        ("QN44", "X", "XAa1", 1403, 1338, ((1045, 1378), (1045, 1338))),
        ("QN44", "Y", "XBa1", 1403, 1378, ()),
    ]:
        if name == "Piloto-QN15":
            joint(name, x, y)
        else:
            port(name, x, y)
        line(code + ":" + side, name, *bends, color="pilot")


def add_v0_inlets(p, frame):
    def border(key, x, y):
        p.junction(key, (x, y), frame)

    def junction(key, x, y):
        p.junction(key, (x, y))

    line = p.edge
    for key, x, y in [
        ("P1", 557, 91), ("P2", 1172, 91), ("PG", 897, 91), ("PH", 1336, 91),
        ("Pz", 303, 250), ("PTa", 303, 273), ("Py", 1403, 144),
        ("Atr", 1403, 314), ("Btr", 1403, 344), ("BtL", 303, 508), ("AtL", 303, 543)
    ]:
        border(key, x, y)

    for key, x, y in [
        ("P1-QN14", 557, 197), ("P1-RM12", 557, 221), ("P1-feed-extension", 610, 221),
        ("QN14-selector", 481, 167), ("QN14-return-extension", 372, 215),
        ("QN15-G1-QN16", 570, 197), ("QN15-G2-QN21", 557, 414),
        ("QN15-G3-extension", 964, 338), ("QN16-L2-extension", 1076, 338),
        ("PG-fork", 897, 114), ("RN5-extension", 897, 167),
        ("RN4-extension", 955, 157), ("RN3-Py", 1336, 144), ("Py-extension", 1057, 242)
    ]:
        junction(key, x, y)

    # Red working feeds and the two checks feeding QN14's inlet.
    line("P1", "P1-QN14")
    line("P1-QN14", "P1-RM12")
    line("P1-RM12", "QN15:P1")
    line("P1-RM12", "P1-feed-extension")
    line("P1-QN14", "RM11:P")
    line("P2", "QN16:U2")
    line("QN14:G1", "QN14-selector")
    line("QN14-selector", "RM10:A")
    line("QN14-selector", "RM11:A", (481, 197))
    line("RM10:P", "QN15-G1-QN16", (570, 167))
    line("QN15-G1-QN16", "QN15:G1")
    line("QN15-G1-QN16", "QN16:U3", (1184, 197))
    line("QN15:G2", "QN15-G2-QN21")
    line("QN15-G2-QN21", "QN21:U3")
    line("QN15-G2-QN21", "QN21:U2", (544, 414))
    line("QN15:G3", "QN15-G3-extension", (570, 338))
    line("QN16:L2", "QN16-L2-extension", (1172, 338))

    line("QN14:R", "QN14-return-extension", (372, 167), color="return")
    line("QN14:X", "Pz", (410, 250), color="return")
    line("QN15:R", "PTa", color="return")
    line("QN16:L4", "Atr", (1197, 314), color="return")
    line("QN16:L3", "Btr", (1184, 344), color="return")
    line("QN21:L1", "BtL", (532, 508), color="return")
    line("QN21:L2", "AtL", (544, 543), color="return")

    line("PG", "PG-fork", color="pilot")
    line("PG-fork", "RN5:P", color="pilot")
    line("PG-fork", "RN4:P", (955, 114), color="pilot")
    line("RN5:A", "RN5-extension", color="pilot")
    line("RN4:A", "RN4-extension", color="pilot")
    line("PH", "RN3:P", color="pilot")
    line("RN3:A", "RN3-Py", color="pilot")
    line("RN3-Py", "Py", color="pilot")
    line("RN3-Py", "Py-extension", (1057, 144), color="pilot")


def add_cylinders(p):
    f = p.frame("SY750-C", "SY750H PRO · C1–C4", 1980, 2620, 860, 310)
    y = 2793
    # Model of the four symbols, with work-port elevations measured independently.
    for code, x, top, bottom in [("C1", 2020, -54, 46), ("C2", 2270, -58, 49),
                                 ("C3", 2416, -58, 49), ("C4", 2559, -54, 46)]:
        p.node("cylinder", code, (x, y), {"A": (x + 20, y + top), "B": (x + 20, y + bottom)},
               f, sy750Cylinder=code, sy750Measured=True, sourceDraft=True, stroke=.25)

    for name, x in [("Bc", 2075), ("Ac", 2146), ("Bb", 2313), ("Ab", 2374), ("Ba1", 2614), ("Aa", 2684)]:
        p.junction("act-" + name, (x, 2620), f, label=name)
    p.junction("act-Ab-tee", (2374, y - 58))
    p.junction("act-Bb-tee", (2313, y + 49))
    p.edge("C1:A", "act-Bc", (2075, y - 54))
    p.edge("C1:B", "act-Ac", (2146, y + 46))
    p.edge("C2:A", "act-Ab-tee")
    p.edge("act-Ab-tee", "C3:A")
    p.edge("act-Ab-tee", "act-Ab")
    p.edge("C2:B", "act-Bb-tee")
    p.edge("act-Bb-tee", "C3:B")
    p.edge("act-Bb-tee", "act-Bb")
    p.edge("C4:A", "act-Ba1", (2614, y - 54))
    p.edge("C4:B", "act-Aa", (2684, y + 46))


if __name__ == "__main__":
    build()
