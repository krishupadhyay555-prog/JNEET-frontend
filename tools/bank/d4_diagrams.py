"""Diagram questions, batch 4 (all subjects) — 20 Dec 2026.

Code-drawn SVG figures; every answer computed from the numbers printed on the
figure (and repeated in the question text). Families:
  Physics   (NEET+JEE): projectile range, SHM x–t graph (v_max), Atwood machine,
                        rectangular P–V cycle (net work)
  Chemistry (NEET+JEE): galvanic cell E°cell, enthalpy/energy-profile diagram
  Maths     (JEE):      Venn diagram counts, frequency bar chart (mean),
                        y = a sin(bx) graph, area under a line
  Biology   (NEET):     ABO blood-group cross, quadrat sampling (density)
Output: backend/seed/questions/diagrams-batch4.json + frontend/public/diagrams/bank/<id>.svg
Run: python3 tools/bank/d4_diagrams.py
"""
import hashlib, itertools, json, math, os, random, re, sys
from collections import Counter
from fractions import Fraction as Fr
sys.path.insert(0, os.path.dirname(__file__))
from qlib import mcq, sig, OUT

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SVG_DIR = os.path.join(ROOT, "frontend", "public", "diagrams", "bank")
JSON_OUT = os.path.join(ROOT, "backend", "seed", "questions", "diagrams-batch4.json")
rng = random.Random(20261220_4)
FIGS, SEEN = {}, set()
W, H = 360, 260


def svg(body, w=W, h=H):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
            f'font-family="Arial, sans-serif" font-size="13"><rect width="{w}" height="{h}" fill="#fff"/>'
            f'<g stroke="#111" stroke-width="1.8" fill="none">{body}</g></svg>')


def T(x, y, s, a="middle", size=13, bold=False):
    b = ' font-weight="bold"' if bold else ""
    return f'<text x="{x:.1f}" y="{y:.1f}" fill="#111" stroke="none" font-size="{size}" text-anchor="{a}"{b}>{s}</text>'


def L(x1, y1, x2, y2, extra=""):
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}"{extra}/>'


def path(pts):
    return '<path d="M ' + " L ".join(f"{x:.1f} {y:.1f}" for x, y in pts) + '"/>'


def add(exam, subject, chapter, diff, text, correct, wrongs, expl, fig):
    key = (re.sub(r"[\d.]+", "#", text), correct)
    if key in SEEN:
        return
    before = len(OUT)
    try:
        mcq(exam, subject, chapter, "tough" if diff == "tough" else "formula", diff, text, correct, wrongs, expl)
    except AssertionError as e:
        if "options not distinct" in str(e):
            del OUT[before:]
            return
        raise
    SEEN.add(key)
    fid = hashlib.sha1((text + fig).encode()).hexdigest()[:12]
    FIGS[fid] = fig
    for q in OUT[before:]:
        q["imageUrl"] = f"/diagrams/bank/{fid}.svg"


def pick3(correct, cands, pad):
    """3 distinct wrong options (never the answer); pad from `pad` if needed."""
    out = []
    for c in list(cands) + list(pad):
        if c != correct and c not in out:
            out.append(c)
        if len(out) == 3: break
    return out


def axes(xl, yl):
    return L(40, 220, 345, 220) + L(40, 220, 40, 30) + T(340, 238, xl, "end") + T(46, 36, yl, "start")


# ======================= PHYSICS =======================
def projectile():
    for u in (10, 20, 30, 40, 50):
        for th in (30, 45, 60):
            R = u * u * math.sin(math.radians(2 * th)) / 10
            Hm = (u * math.sin(math.radians(th))) ** 2 / 20
            pts = [(40 + 280 * i / 40, 210 - 4 * 130 * (i / 40) * (1 - i / 40) * (math.tan(math.radians(th)) / math.tan(math.radians(45)))) for i in range(41)]
            fig = svg(L(30, 210, 340, 210) + path(pts) + L(40, 210, 40 + 45 * math.cos(math.radians(th)), 210 - 45 * math.sin(math.radians(th)), ' stroke-width="2.6"')
                      + T(95, 180, f"u = {u} m/s") + T(70, 205, f"{th}°") + T(185, 235, "Range R  (g = 10 m/s²)"))
            add("BOTH", "Physics", "Kinematics", "moderate",
                f"A ball is projected as shown with speed {u} m/s at {th}° to the horizontal (g = 10 m/s²). Its horizontal range is:",
                f"{sig(R)} m", [f"{sig(R / 2)} m", f"{sig(u * u / 10)} m" if th != 45 else f"{sig(2 * R)} m", f"{sig(Hm)} m"],
                f"R = u² sin 2θ / g = {u}² × sin {2 * th}° / 10 = {sig(R)} m.", fig)


def shm():
    for A in (2, 3, 4, 5, 6, 8, 10):
        for Tp in (0.2, 0.5, 1, 2, 4):
            pts = [(40 + 300 * i / 80, 125 - 80 * math.sin(2 * math.pi * 2 * i / 80)) for i in range(81)]
            fig = svg(L(40, 125, 345, 125) + L(40, 220, 40, 30) + path(pts) + T(46, 36, "x (cm)", "start") + T(340, 143, "t (s)", "end")
                      + L(35, 45, 45, 45) + T(32, 49, f"{A}", "end") + L(190, 120, 190, 130) + T(190, 145, f"{Tp}") + L(40, 205, 190, 205, ' stroke-dasharray="4 3"')
                      + T(115, 200, "one period"))
            v = 2 * math.pi * A / 100 / Tp
            add("BOTH", "Physics", "Oscillations", "moderate",
                f"The x–t graph of a particle in SHM is shown (amplitude {A} cm, period {Tp} s). Its maximum speed is:",
                f"{sig(v)} m/s", [f"{sig(v / (2 * math.pi))} m/s", f"{sig(v * 2 * math.pi / Tp)} m/s" if Tp != 1 else f"{sig(2 * v)} m/s", f"{sig(A / 100 * Tp)} m/s"],
                f"v_max = Aω = A·2π/T = {A / 100} × 2π / {Tp} = {sig(v)} m/s.", fig)


def atwood():
    for m1, m2 in [(3, 2), (4, 1), (5, 3), (6, 2), (7, 3), (8, 2), (5, 1), (9, 1), (6, 4), (10, 5)]:
        a = (m1 - m2) * 10 / (m1 + m2)
        Tn = 2 * m1 * m2 * 10 / (m1 + m2)
        fig = svg(f'<circle cx="180" cy="50" r="22"/>' + L(180, 20, 180, 28) + L(158, 50, 158, 150) + L(202, 50, 202, 120)
                  + '<rect x="138" y="150" width="40" height="40" fill="#f3f4f6"/><rect x="182" y="120" width="40" height="34" fill="#f3f4f6"/>'
                  + T(158, 175, f"{m1} kg") + T(202, 142, f"{m2} kg") + T(180, 240, "Light string, frictionless pulley, g = 10 m/s²"))
        add("BOTH", "Physics", "Laws of Motion", "moderate",
            f"In the Atwood machine shown, masses {m1} kg and {m2} kg hang over a light frictionless pulley (g = 10 m/s²). The acceleration of the masses is:",
            f"{sig(a)} m/s²", [f"{sig(a * 2)} m/s²", f"{sig((m1 - m2) * 10 / m1)} m/s²", f"{sig(10 * m2 / (m1 + m2))} m/s²"],
            f"a = (m₁ − m₂)g/(m₁ + m₂) = ({m1} − {m2}) × 10/{m1 + m2} = {sig(a)} m/s².", fig)
        add("BOTH", "Physics", "Laws of Motion", "tough",
            f"For the Atwood machine shown ({m1} kg and {m2} kg, g = 10 m/s²), the tension in the string is:",
            f"{sig(Tn)} N", [f"{sig(m1 * 10)} N", f"{sig((m1 + m2) * 10)} N", f"{sig(Tn / 2)} N"],
            f"T = 2m₁m₂g/(m₁ + m₂) = 2 × {m1} × {m2} × 10/{m1 + m2} = {sig(Tn)} N.", fig)


def pv_cycle():
    for P1, P2 in [(1, 2), (1, 3), (2, 4), (2, 5), (1, 4)]:
        for V1, V2 in [(1, 3), (2, 5), (1, 4), (2, 6)]:
            X = lambda v: 60 + v * 45
            Y = lambda p: 210 - p * 32
            fig = svg(axes("V (L)", "P (×10⁵ Pa)") + f'<rect x="{X(V1)}" y="{Y(P2)}" width="{X(V2) - X(V1)}" height="{Y(P1) - Y(P2)}"/>'
                      + T(X(V1), 236, str(V1)) + T(X(V2), 236, str(V2)) + T(34, Y(P1) + 4, str(P1), "end") + T(34, Y(P2) + 4, str(P2), "end")
                      + T((X(V1) + X(V2)) / 2, Y(P2) - 6, "→ clockwise"))
            Wj = (P2 - P1) * 1e5 * (V2 - V1) * 1e-3
            add("BOTH", "Physics", "Thermodynamics", "moderate",
                f"A gas goes clockwise round the rectangular P–V cycle shown (P from {P1} to {P2} × 10⁵ Pa, V from {V1} to {V2} L). The net work done by the gas per cycle is:",
                f"{sig(Wj)} J", [f"{sig(P2 * 1e5 * (V2 - V1) * 1e-3)} J", f"{sig(Wj * 10)} J", f"{sig(-Wj)} J"],
                f"Net work = enclosed area = ΔP × ΔV = {P2 - P1}×10⁵ Pa × {V2 - V1}×10⁻³ m³ = {sig(Wj)} J (positive for clockwise).", fig)


# ======================= CHEMISTRY =======================
E0 = {"Zn²⁺/Zn": -0.76, "Fe²⁺/Fe": -0.44, "Ni²⁺/Ni": -0.25, "Pb²⁺/Pb": -0.13, "Cu²⁺/Cu": 0.34, "Ag⁺/Ag": 0.80, "Mg²⁺/Mg": -2.37, "Al³⁺/Al": -1.66}


def plain(s):   # SVG labels: avoid superscript ions some phone fonts lack
    return s.replace("²⁺", "2+").replace("³⁺", "3+").replace("⁺", "+")


def galvanic():
    for (a, ea), (c, ec) in itertools.permutations(E0.items(), 2):
        if ec <= ea: continue
        e = round(ec - ea, 2)
        fig = svg('<rect x="40" y="110" width="100" height="90"/><rect x="220" y="110" width="100" height="90"/>'
                  + L(90, 80, 90, 180, ' stroke-width="4"') + L(270, 80, 270, 180, ' stroke-width="4"') + L(90, 80, 90, 40) + L(90, 40, 270, 40) + L(270, 40, 270, 80)
                  + '<circle cx="180" cy="40" r="14" fill="#fff"/>' + T(180, 45, "V") + path([(130, 125), (130, 95), (230, 95), (230, 125)])
                  + T(180, 90, "salt bridge") + T(90, 222, f"{plain(a)}: E° = {ea:+.2f} V".replace("-", "−")) + T(270, 222, f"{plain(c)}: E° = {ec:+.2f} V".replace("-", "−")),
                  w=360, h=240)
        add("BOTH", "Chemistry", "Redox Reactions and Electrochemistry", "moderate",
            f"For the galvanic cell shown, the standard reduction potentials are E°({a}) = {ea:+.2f} V and E°({c}) = {ec:+.2f} V. The standard EMF of the cell is:".replace("-", "−"),
            f"{e:.2f} V", [f"{abs(ec + ea):.2f} V" if abs(ec + ea) != e else f"{e / 2:.2f} V", f"{-e:.2f} V".replace("-", "−"), f"{e + 0.1:.2f} V"],
            f"E°cell = E°cathode − E°anode = {ec:+.2f} − ({ea:+.2f}) = {e:.2f} V (higher E° is reduced at the cathode).".replace("-", "−").replace("−−", "+"), fig)


def energy_profile():
    for HR, HP, HTS in [(50, 20, 120), (40, 70, 130), (30, 10, 90), (60, 25, 140), (20, 55, 110), (80, 40, 150), (10, 45, 100), (70, 30, 125)]:
        Y = lambda h: 220 - h * 1.2
        pts = [(50, Y(HR)), (110, Y(HR))] + [(110 + 100 * i / 30, Y(HR) + (Y(HTS) - Y(HR)) * math.sin(math.pi * i / 60) if i <= 30 else 0) for i in range(1, 31)]
        pts += [(210 + 100 * i / 30, Y(HTS) + (Y(HP) - Y(HTS)) * math.sin(math.pi * i / 60)) for i in range(1, 31)] + [(330, Y(HP))]
        fig = svg(axes("Reaction coordinate", "Energy (kJ/mol)") + path(pts) + T(80, Y(HR) - 6, f"R: {HR}") + T(320, Y(HP) - 6, f"P: {HP}", "end") + T(210, Y(HTS) - 8, f"TS: {HTS}"))
        dH, Ef, Eb = HP - HR, HTS - HR, HTS - HP
        add("BOTH", "Chemistry", "Chemical Kinetics", "moderate",
            f"In the energy profile shown, reactants are at {HR}, the transition state at {HTS} and products at {HP} kJ mol⁻¹. The activation energy of the BACKWARD reaction is:",
            f"{Eb} kJ mol⁻¹", [f"{Ef} kJ mol⁻¹", f"{abs(dH)} kJ mol⁻¹", f"{HTS} kJ mol⁻¹"],
            f"Ea(backward) = E(TS) − E(products) = {HTS} − {HP} = {Eb} kJ mol⁻¹. (Forward Ea = {Ef}, ΔH = {dH}.)", fig)
        add("BOTH", "Chemistry", "Thermodynamics", "easy",
            f"From the energy diagram shown (reactants {HR}, transition state {HTS}, products {HP} kJ mol⁻¹), ΔH of the reaction is:",
            f"{dH:+d} kJ mol⁻¹".replace("-", "−"), [f"{-dH:+d} kJ mol⁻¹".replace("-", "−"), f"{Ef:+d} kJ mol⁻¹", f"{HTS - HR - HP:+d} kJ mol⁻¹".replace("-", "−")],
            f"ΔH = H(products) − H(reactants) = {HP} − {HR} = {dH} kJ mol⁻¹ ({'exothermic' if dH < 0 else 'endothermic'}).".replace("-", "−"), fig)


# ======================= MATHS (JEE) =======================
def venn():
    for a_only, both, b_only, none in [(12, 5, 8, 5), (20, 10, 15, 5), (7, 3, 9, 1), (15, 6, 4, 10), (25, 12, 18, 5), (9, 9, 6, 6), (30, 5, 10, 15), (11, 4, 13, 2)]:
        N = a_only + both + b_only + none
        fig = svg(f'<rect x="20" y="20" width="320" height="210"/><circle cx="140" cy="125" r="80"/><circle cx="220" cy="125" r="80"/>'
                  + T(95, 130, str(a_only)) + T(180, 130, str(both)) + T(265, 130, str(b_only)) + T(320, 215, str(none), "end")
                  + T(90, 50, "A") + T(270, 50, "B") + T(40, 40, f"U ({N})", "start"))
        for desc, val in [("n(A ∪ B)", a_only + both + b_only), ("n(A′ ∩ B′)", none), ("n(A Δ B)", a_only + b_only), ("n(A)", a_only + both)]:
            add("JEE", "Mathematics", "Sets, Relations and Functions", "easy",
                f"The Venn diagram shows the number of elements in each region (only A = {a_only}, A ∩ B = {both}, only B = {b_only}, neither = {none}). {desc} equals:",
                str(val), pick3(str(val), [str(N - val), str(val + both), str(a_only + b_only + 2 * both), str(N)], [str(val + k) for k in (1, 2, 3, 4)]),
                f"Add the relevant regions: {desc} = {val}.", fig)


def bar_mean():
    for _ in range(14):
        xs = sorted(rng.sample(range(1, 10), 4))
        fs = [rng.randint(1, 9) for _ in xs]
        m = Fr(sum(x * f for x, f in zip(xs, fs)), sum(fs))
        mx = max(fs)
        body = axes("x", "f")
        for i, (x, f) in enumerate(zip(xs, fs)):
            X = 80 + i * 65; h = f / mx * 160
            body += f'<rect x="{X}" y="{220 - h:.1f}" width="40" height="{h:.1f}" fill="#d1d5db"/>' + T(X + 20, 236, str(x)) + T(X + 20, 214 - h, str(f))
        add("JEE", "Mathematics", "Statistics", "moderate",
            "The bar chart shows the frequency f of each value x (" + ", ".join(f"x = {x}: f = {f}" for x, f in zip(xs, fs)) + "). The mean of the data is:",
            sig(float(m)), [sig(sum(xs) / 4), sig(float(Fr(sum(x * f for x, f in zip(xs, fs)), 4))), sig(xs[1] + (xs[2] - xs[1]) / 2)],
            f"Mean = Σfx/Σf = {sum(x * f for x, f in zip(xs, fs))}/{sum(fs)} = {sig(float(m))}.", svg(body))


def sf(a, b):
    return f"y = {a if a > 1 else ''}{' ' if a > 1 else ''}sin {b if b > 1 else ''}x"


def sine_graph():
    for a in (1, 2, 3, 4, 5):
        for b in (1, 2, 3, 4):
            per = Fr(2, b)       # period = 2π/b → shown as multiple of π
            pts = [(40 + 300 * i / 100, 125 - 18 * a * math.sin(2 * math.pi * 2 * i / 100)) for i in range(101)]
            pl = "π" if per == 1 else (f"{per.numerator}π/{per.denominator}" if per.denominator > 1 else f"{per.numerator}π")
            fig = svg(L(40, 125, 345, 125) + L(40, 225, 40, 25) + path(pts) + T(340, 143, "x", "end") + T(46, 32, "y", "start")
                      + L(35, 125 - 18 * a, 45, 125 - 18 * a) + T(32, 129 - 18 * a, str(a), "end") + L(190, 120, 190, 130) + T(190, 145, pl))
            add("JEE", "Mathematics", "Trigonometric Functions and Equations", "moderate",
                f"The graph shown is of the form y = a sin(bx), a, b > 0, with maximum value {a} and period {pl}. The function is:",
                sf(a, b), pick3(sf(a, b), [sf(b, a), sf(a, b + 1), sf(a + 1, b), sf(a, 2 * b)], [sf(a + 2, b)]),
                f"Amplitude = maximum = {a}; period 2π/b = {pl} ⇒ b = {b}.", fig)


fs = lambda v: str(v) if Fr(v).denominator == 1 else f"{Fr(v).numerator}/{Fr(v).denominator}"


def area_line():
    for m, c, x1, x2 in [(1, 1, 0, 2), (2, 1, 0, 3), (1, 2, 1, 4), (3, 0, 0, 2), (2, 3, 1, 3), (1, 0, 2, 5), (2, 2, 0, 4), (4, 1, 1, 2), (3, 2, 0, 1), (1, 3, 1, 3)]:
        S = Fr(m, 2) * (x2 * x2 - x1 * x1) + c * (x2 - x1)
        X = lambda x: 50 + x * 55
        Y = lambda y: 220 - y * 10
        top = [(X(x1), Y(m * x1 + c)), (X(x2), Y(m * x2 + c))]
        fig = svg(axes("x", "y") + f'<path d="M {X(x1)} 220 L {top[0][0]} {top[0][1]} L {top[1][0]} {top[1][1]} L {X(x2)} 220 Z" fill="#e5e7eb"/>'
                  + L(X(0), Y(c), X(5.2), Y(m * 5.2 + c)) + T(X(x1), 236, str(x1)) + T(X(x2), 236, str(x2)) + T(X(4.6), Y(m * 4.6 + c) - 8, f"y = {m if m > 1 else ''}x{f' + {c}' if c else ''}", "end"))
        add("JEE", "Mathematics", "Application of Integrals", "moderate",
            f"The shaded region lies under y = {m if m > 1 else ''}x{f' + {c}' if c else ''} between x = {x1} and x = {x2}, above the x-axis. Its area is:",
            fs(S),
            pick3(fs(S), [fs(S * 2), fs(S + 1), fs(Fr(m * (x2 * x2 - x1 * x1)) + c * (x2 - x1))], [fs(S + 2), fs(S + 3), fs(S + 4)]),
            f"Area = ∫ from {x1} to {x2} of ({m}x + {c}) dx = [{m}x²/2 + {c}x] = {S}.", fig)


# ======================= BIOLOGY (NEET) =======================
def abo():
    alle = {"IAIA": "A", "IAi": "A", "IBIB": "B", "IBi": "B", "IAIB": "AB", "ii": "O"}
    gam = lambda g: [g[:2], g[2:]] if g != "ii" else ["i", "i"]
    def kid(a, b):
        s = sorted([a, b], key=lambda x: ["IA", "IB", "i"].index(x))
        return "".join(s)
    for p1, p2 in itertools.combinations_with_replacement(["IAi", "IBi", "IAIB", "ii", "IAIA", "IBIB"], 2):
        g1 = [p1[:2], p1[2:]] if p1 not in ("ii",) else ["i", "i"]
        g1 = [x for x in re.findall(r"IA|IB|i", p1)]; g2 = re.findall(r"IA|IB|i", p2)
        kids = [kid(a, b) for a in g1 for b in g2]
        ph = Counter(alle[k] for k in kids)
        c = 70
        cells = "".join(T(130 + c * j, 115 + c * i, kids[i * 2 + j].replace("IA", "Iᴬ").replace("IB", "Iᴮ")) for i in range(2) for j in range(2))
        fig = svg(T(180, 28, f"{p1} × {p2}".replace("IA", "Iᴬ").replace("IB", "Iᴮ"), bold=True)
                  + "".join(L(95, 75 + c * i, 95 + 2 * c, 75 + c * i) for i in range(3)) + "".join(L(95 + c * j, 75, 95 + c * j, 75 + 2 * c) for j in range(3))
                  + "".join(T(130 + c * j, 65, g2[j].replace("IA", "Iᴬ").replace("IB", "Iᴮ"), bold=True) for j in range(2))
                  + "".join(T(80, 115 + c * i, g1[i].replace("IA", "Iᴬ").replace("IB", "Iᴮ"), "end", bold=True) for i in range(2)) + cells)
        for grp in ("O", "AB", "A", "B"):
            f = Fr(ph.get(grp, 0), 4)
            if f in (0, 1): continue
            add("NEET", "Biology", "Principles of Inheritance and Variation", "moderate",
                f"In the cross {p1} × {p2} shown (Iᴬ and Iᴮ codominant, both dominant over i), the probability that a child has blood group {grp} is:".replace("IA", "Iᴬ").replace("IB", "Iᴮ"),
                str(f), pick3(str(f), ["1/4", "1/2", "3/4", "0"], ["1"]),
                f"Offspring: {', '.join(kids)} → blood group {grp} in {ph.get(grp, 0)} of 4 = {f}.".replace("IA", "Iᴬ").replace("IB", "Iᴮ"), fig)


def quadrat():
    for _ in range(14):
        counts = [rng.randint(0, 9) for _ in range(6)]
        side = rng.choice([1, 2])
        n_with = sum(1 for c in counts if c)
        dens = Fr(sum(counts), 6 * side * side)
        body = T(180, 24, f"6 quadrats, each {side} m × {side} m", bold=True)
        for i, c in enumerate(counts):
            x, y = 40 + (i % 3) * 100, 45 + (i // 3) * 100
            body += f'<rect x="{x}" y="{y}" width="80" height="80"/>' + T(x + 40, y + 46, f"{c} plants")
        s = lambda f: str(f) if f.denominator == 1 else sig(float(f))
        add("NEET", "Biology", "Organisms and Populations", "moderate",
            f"Plants of one species were counted in 6 quadrats of {side} m × {side} m as shown ({', '.join(map(str, counts))}). The population density is:",
            f"{s(dens)} per m²", [f"{s(Fr(sum(counts), 6))} per m²" if side > 1 else f"{s(dens * 2)} per m²", f"{s(Fr(sum(counts), 6 * side))} per m²" if side > 1 else f"{s(dens / 2)} per m²", f"{sum(counts)} per m²"],
            f"Density = total individuals / total area = {sum(counts)} / ({6} × {side * side} m²) = {s(dens)} per m².", svg(body))
        add("NEET", "Biology", "Organisms and Populations", "easy",
            f"In the 6 quadrats shown (counts {', '.join(map(str, counts))}), the percentage frequency of the species is:",
            f"{sig(n_with / 6 * 100)}%", [f"{sig(sum(counts) / 6 * 100 / 9)}%" , f"{sig((6 - n_with) / 6 * 100)}%" if n_with != 3 else "40%", f"{sig(n_with / 6 * 10)}%"],
            f"Frequency = quadrats where it occurs / total quadrats × 100 = {n_with}/6 × 100 = {sig(n_with / 6 * 100)}%.", svg(body))


if __name__ == "__main__":
    for f in (projectile, shm, atwood, pv_cycle, galvanic, energy_profile, venn, bar_mean, sine_graph, area_line, abo, quadrat):
        f()
    rows = [{k: v for k, v in q.items() if k != "_cat"} for q in OUT]
    import audit_bank
    files = audit_bank.load(); files[os.path.basename(JSON_OUT)] = rows
    rem, _ = audit_bank.find_duplicates(files)
    drop = {i for f, i in rem if f == os.path.basename(JSON_OUT)}
    rows = [r for i, r in enumerate(rows) if i not in drop]
    norm = lambda t: re.sub(r"\s+", "", t.lower()).replace("−", "-")
    have = {(q["examMode"], norm(q["questionText"])) for f, qs in files.items() if f != os.path.basename(JSON_OUT) for q in qs}
    out = []
    for r in rows:
        k = (r["examMode"], norm(r["questionText"]))
        if k not in have: have.add(k); out.append(r)
    rows = out
    os.makedirs(SVG_DIR, exist_ok=True)
    for fid in {q["imageUrl"].rsplit("/", 1)[1][:-4] for q in rows}:
        with open(os.path.join(SVG_DIR, fid + ".svg"), "w") as fh:
            fh.write(FIGS[fid])
    with open(JSON_OUT, "w") as fh:
        json.dump(rows, fh, ensure_ascii=False, indent=1)
    print(len(rows), "rows,", len({q['imageUrl'] for q in rows}), "figs; audit dropped", len(drop))
    print(Counter((q["examMode"], q["subject"]) for q in rows))
