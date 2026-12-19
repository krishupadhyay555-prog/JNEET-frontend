"""Diagram questions, batch 2 (Maths JEE + Chemistry NEET/JEE) — 19 Dec 2026.

Same rules as batch 1 (d1_diagrams.py): every figure is a small code-drawn SVG
(white background) and every answer is computed from the SAME numbers that are
printed on the figure. Families:
  Maths  · Straight Lines: line through 2 marked points (equation, area with axes),
           triangle from 3 marked vertices (area)
  Maths  · Conic Sections: circle (centre + point marked → equation),
           parabola y² = 4ax (focus + point marked → focal distance)
  Chem   · Chemical Kinetics: first-order ln[A]–t plot (half-life),
           zero-order [A]–t plot (rate constant), Arrhenius ln k – 1/T plot (Ea)
Output:
  backend/seed/questions/diagrams-batch2.json
  frontend/public/diagrams/bank/<id>.svg
Run: python3 tools/bank/d2_diagrams.py
"""
import hashlib, json, math, os, random, re, sys
from fractions import Fraction as Fr
sys.path.insert(0, os.path.dirname(__file__))
from qlib import mcq, sig, OUT

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SVG_DIR = os.path.join(ROOT, "frontend", "public", "diagrams", "bank")
JSON_OUT = os.path.join(ROOT, "backend", "seed", "questions", "diagrams-batch2.json")
rng = random.Random(20261219_2)
FIGS, SEEN, USED_EA = {}, set(), set()
W, H, PAD = 360, 300, 36


def svg(body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" '
            f'font-family="Arial, sans-serif" font-size="13"><rect width="{W}" height="{H}" fill="#fff"/>'
            f'<g stroke="#111" stroke-width="2" fill="none">{body}</g></svg>')


def T(x, y, s, anchor="middle", size=13):
    return f'<text x="{x:.1f}" y="{y:.1f}" fill="#111" stroke="none" font-size="{size}" text-anchor="{anchor}">{s}</text>'


class Plot:
    """Maps data coords to the SVG box and draws axes through the origin (or at the edges)."""
    def __init__(self, x0, x1, y0, y1, xl="x", yl="y", origin_axes=True):
        self.x0, self.x1, self.y0, self.y1 = x0, x1, y0, y1
        self.b = []
        ax = min(max(0, x0), x1) if origin_axes else x0
        ay = min(max(0, y0), y1) if origin_axes else y0
        X, Y = self.X, self.Y
        self.b.append(f'<line x1="{X(x0):.1f}" y1="{Y(ay):.1f}" x2="{X(x1):.1f}" y2="{Y(ay):.1f}" stroke-width="1.4"/>')
        self.b.append(f'<line x1="{X(ax):.1f}" y1="{Y(y0):.1f}" x2="{X(ax):.1f}" y2="{Y(y1):.1f}" stroke-width="1.4"/>')
        self.b.append(T(X(x1) - 2, Y(ay) + 16, xl, "end"))
        self.b.append(T(X(ax) + 6, Y(y1) + 12, yl, "start"))
        if origin_axes and x0 <= 0 <= x1 and y0 <= 0 <= y1:
            self.b.append(T(X(0) - 8, Y(0) + 14, "O"))

    def X(self, x): return PAD + (x - self.x0) / (self.x1 - self.x0) * (W - 2 * PAD)
    def Y(self, y): return H - PAD - (y - self.y0) / (self.y1 - self.y0) * (H - 2 * PAD)

    def line(self, a, b, dash=False, w=2):
        d = ' stroke-dasharray="5 4"' if dash else ""
        self.b.append(f'<line x1="{self.X(a[0]):.1f}" y1="{self.Y(a[1]):.1f}" x2="{self.X(b[0]):.1f}" y2="{self.Y(b[1]):.1f}" stroke-width="{w}"{d}/>')

    def dot(self, p, label, dx=8, dy=-8, anchor="start"):
        x = self.X(p[0])
        if x + dx + 7 * len(label) > W - 4:            # keep the label inside the figure
            dx, anchor = -8, "end"
        if self.Y(p[1]) + dy < 14:
            dy = 18
        self.b.append(f'<circle cx="{self.X(p[0]):.1f}" cy="{self.Y(p[1]):.1f}" r="3.5" fill="#111"/>')
        self.b.append(T(self.X(p[0]) + dx, self.Y(p[1]) + dy, label, anchor))

    def path(self, pts):
        self.b.append('<path d="M ' + " L ".join(f"{self.X(x):.1f} {self.Y(y):.1f}" for x, y in pts) + '"/>')

    def svg(self): return svg("".join(self.b))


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


def P(x, y): return f"({x}, {y})".replace("-", "−")


def lin(a, b, c):
    """a x + b y + c = 0 → readable text, e.g. 3x − 2y + 5 = 0."""
    s = ""
    for coef, v in ((a, "x"), (b, "y")):
        if coef == 0: continue
        sign = "−" if coef < 0 else ("+" if s else "")
        mag = "" if abs(coef) == 1 else str(abs(coef))
        s += (f" {sign} " if s else sign) + f"{mag}{v}"
    if c: s += f" {'−' if c < 0 else '+'} {abs(c)}"
    return s.strip() + " = 0"


def frac(f):
    f = Fr(f)
    return str(f.numerator) if f.denominator == 1 else f"{f.numerator}/{f.denominator}"


# ---------------- Maths: Straight Lines ----------------
def fam_line(k):
    for _ in range(k):
        x1, y1 = rng.randint(-4, 2), rng.randint(-3, 3)
        x2, y2 = rng.randint(x1 + 1, 5), rng.randint(-3, 5)
        if y2 == y1: continue
        a, b = y2 - y1, x1 - x2
        c = -(a * x1 + b * y1)
        g = math.gcd(math.gcd(abs(a), abs(b)), abs(c)) or 1
        a, b, c = a // g, b // g, c // g
        if a < 0: a, b, c = -a, -b, -c
        p = Plot(-6, 6, -5, 6)
        ex = 2.5
        dx, dy = x2 - x1, y2 - y1
        p.line((x1 - ex * dx / max(abs(dx), abs(dy)), y1 - ex * dy / max(abs(dx), abs(dy))),
               (x2 + ex * dx / max(abs(dx), abs(dy)), y2 + ex * dy / max(abs(dx), abs(dy))))
        p.dot((x1, y1), "A" + P(x1, y1)); p.dot((x2, y2), "B" + P(x2, y2))
        fig = p.svg()
        add("JEE", "Mathematics", "Straight Lines", "moderate",
            f"The figure shows a straight line through the marked points A{P(x1, y1)} and B{P(x2, y2)}. Its equation is:",
            lin(a, b, c), [lin(a, b, -c) if c else lin(a, -b, 1), lin(b if b > 0 else -b, a if b > 0 else -a, c), lin(a, -b, c)],
            f"Slope = ({y2} − ({y1}))/({x2} − ({x1})) = {frac(Fr(dy, dx))}. Using y − y₁ = m(x − x₁) through A{P(x1, y1)} and clearing fractions: {lin(a, b, c)}.", fig)
        if a and b and c:
            area = abs(Fr(-c, a) * Fr(-c, b)) / 2
            add("JEE", "Mathematics", "Straight Lines", "tough",
                f"The line through the marked points A{P(x1, y1)} and B{P(x2, y2)} (see figure) cuts the coordinate axes. The area (in square units) of the triangle it forms with the axes is:",
                frac(area), [frac(area * 2), frac(area / 2), frac(abs(Fr(-c, a)) + abs(Fr(-c, b)))],
                f"Line: {lin(a, b, c)}. x-intercept = {frac(Fr(-c, a))}, y-intercept = {frac(Fr(-c, b))}. Area = ½·|x-int|·|y-int| = {frac(area)}.", fig)


def fam_triangle(k):
    for _ in range(k):
        pts = [(rng.randint(-5, 5), rng.randint(-4, 5)) for _ in range(3)]
        (ax, ay), (bx, by), (cx, cy) = pts
        det = ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)
        if det == 0: continue
        area = Fr(abs(det), 2)
        p = Plot(-6, 6, -5, 6)
        p.path(pts + [pts[0]])
        for n, q in zip("ABC", pts): p.dot(q, n + P(*q))
        add("JEE", "Mathematics", "Straight Lines", "moderate",
            f"Find the area (in square units) of triangle ABC with vertices A{P(ax, ay)}, B{P(bx, by)} and C{P(cx, cy)}, as marked in the figure.",
            frac(area), [frac(area * 2), frac(area + 1), frac(area / 2) if area / 2 != area + 1 else frac(area + 2)],
            f"Area = ½|x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)| = ½|{det}| = {frac(area)}.", p.svg())


# ---------------- Maths: Conic Sections ----------------
def circ_eq(h, k, r2):
    a, b, c = -2 * h, -2 * k, h * h + k * k - r2
    s = "x² + y²"
    if a: s += f" {'−' if a < 0 else '+'} {abs(a)}x"
    if b: s += f" {'−' if b < 0 else '+'} {abs(b)}y"
    if c: s += f" {'−' if c < 0 else '+'} {abs(c)}"
    return s + " = 0"


def fam_circle(k):
    for _ in range(k):
        h, kk = rng.randint(-2, 2), rng.randint(-2, 2)
        dx, dy = rng.choice([(3, 4), (4, 3), (-3, 4), (4, -3), (5, 0), (0, 5), (-4, -3)])
        if (h, kk) == (0, 0): continue
        r2 = dx * dx + dy * dy
        px, py = h + dx, kk + dy
        p = Plot(-8, 8, -7, 8)
        r = math.sqrt(r2)
        p.path([(h + r * math.cos(t / 60 * 2 * math.pi), kk + r * math.sin(t / 60 * 2 * math.pi)) for t in range(61)])
        p.dot((h, kk), "C" + P(h, kk)); p.dot((px, py), "P" + P(px, py))
        p.line((h, kk), (px, py), dash=True, w=1.4)
        add("JEE", "Mathematics", "Conic Sections", "moderate",
            f"The figure shows a circle with centre C{P(h, kk)} passing through the point P{P(px, py)}. The equation of the circle is:",
            circ_eq(h, kk, r2), [circ_eq(-h, -kk, r2), circ_eq(h, kk, r2 + 2 * abs(dx)), circ_eq(h, kk, int(r))],
            f"Radius² = CP² = ({px} − ({h}))² + ({py} − ({kk}))² = {r2}. (x − h)² + (y − k)² = r² expands to {circ_eq(h, kk, r2)}.", p.svg())


def fam_parabola(k):
    for _ in range(k):
        a = rng.choice([1, 2])
        t = rng.choice([-3, -2, -1, 1, 2, 3])
        px, py = a * t * t, 2 * a * t
        if px > 18: continue
        p = Plot(-3, 20, -14, 14)
        ys = [y / 4 for y in range(-56, 57)]
        p.path([(y * y / (4 * a), y) for y in ys if y * y / (4 * a) <= 20])
        p.dot((a, 0), f"S({a}, 0)", dx=6, dy=16); p.dot((px, py), "P" + P(px, py))
        p.line((a, 0), (px, py), dash=True, w=1.4)
        d = a * (1 + t * t)
        add("JEE", "Mathematics", "Conic Sections", "moderate",
            f"The figure shows the parabola y² = {4 * a}x with focus S and the point P{P(px, py)} on it. The focal distance SP is:",
            str(d), [str(px), str(d + a), str(abs(py))] if abs(py) not in (d, px, d + a) else [str(px), str(d + a), str(d + 2 * a)],
            f"For y² = 4ax, a = {a}. Focal distance of P(x, y) = x + a = {px} + {a} = {d}.", p.svg())


# ---------------- Chemistry: Chemical Kinetics ----------------
def fam_first_order(k):
    for _ in range(k):
        kk = rng.choice([0.0125, 0.02, 0.025, 0.04, 0.05, 0.08, 0.1])
        y0 = rng.choice([2.0, 2.4, 3.0, 3.2, 4.0])
        t1 = rng.choice([10, 15, 20, 25, 30])
        y1 = round(y0 - kk * t1, 2)
        if y1 <= 0.2: continue
        kd = (y0 - y1) / t1                    # from the printed numbers
        p = Plot(0, t1 * 1.4, 0, y0 * 1.25, "t (min)", "ln[A]", origin_axes=False)
        p.line((0, y0), (t1 * 1.35, y0 - kd * t1 * 1.35))
        p.dot((0, y0), f"{y0:.2f}", dx=8, dy=-6); p.dot((t1, y1), f"({t1} min, {y1:.2f})", dx=6, dy=-10)
        half = 0.693 / kd
        add("BOTH", "Chemistry", "Chemical Kinetics", "moderate",
            f"For a reaction, ln[A] versus time gives the straight line shown (ln[A] = {y0:.2f} at t = 0 and {y1:.2f} at t = {t1} min). The half-life of the reaction is:",
            f"{sig(half)} min", [f"{sig(1 / kd)} min", f"{sig(2.303 / kd)} min", f"{sig(0.693 * kd)} min"],
            f"A straight ln[A]–t line means first order with slope −k. k = ({y0:.2f} − {y1:.2f})/{t1} = {sig(kd)} min⁻¹. t½ = 0.693/k = {sig(half)} min.", p.svg())


def fam_zero_order(k):
    for _ in range(k):
        a0 = rng.choice([0.4, 0.5, 0.6, 0.8, 1.0, 1.2])
        T0 = rng.choice([20, 25, 40, 50, 80, 100])
        kd = a0 / T0
        p = Plot(0, T0 * 1.25, 0, a0 * 1.3, "t (s)", "[A] (mol/L)", origin_axes=False)
        p.line((0, a0), (T0, 0))
        p.dot((0, a0), f"{a0} M", dx=8, dy=-6); p.dot((T0, 0), f"{T0} s", dx=-4, dy=-10, anchor="end")
        add("BOTH", "Chemistry", "Chemical Kinetics", "moderate",
            f"The concentration of reactant A falls linearly with time as shown, from {a0} M at t = 0 to zero at t = {T0} s. The rate constant of the reaction is:",
            f"{sig(kd)} mol L⁻¹ s⁻¹", [f"{sig(kd)} s⁻¹", f"{sig(kd / 2)} mol L⁻¹ s⁻¹", f"{sig(0.693 / T0)} s⁻¹"],
            f"A straight [A]–t line means zero order: [A] = [A]₀ − kt. k = {a0}/{T0} = {sig(kd)} mol L⁻¹ s⁻¹ (unit of a zero-order k).", p.svg())


def fam_arrhenius(k):
    for _ in range(k):
        Ea = rng.choice([40, 50, 60, 75, 80, 90, 100])          # kJ/mol
        x1 = rng.choice([2.8, 3.0, 3.1])
        x2 = round(x1 + rng.choice([0.2, 0.3, 0.4]), 1)          # 1/T in 10⁻³ K⁻¹
        y1 = round(rng.choice([2.0, 3.0, 4.0]), 2)
        y2 = round(y1 - Ea * 1000 / 8.314 * (x2 - x1) * 1e-3, 2)
        slope = (y2 - y1) / ((x2 - x1) * 1e-3)                  # from the printed numbers
        Ed = -slope * 8.314 / 1000
        if round(Ed) in USED_EA:                         # 90 vs 90.1 kJ would share options → audit clone
            continue
        USED_EA.add(round(Ed))
        p = Plot(x1 - 0.2, x2 + 0.2, min(y1, y2) - 1.5, max(y1, y2) + 1.5, "1/T (×10^−3 K^−1)", "ln k", origin_axes=False)
        p.line((x1 - 0.15, y1 + (y2 - y1) / (x2 - x1) * -0.15), (x2 + 0.15, y2 + (y2 - y1) / (x2 - x1) * 0.15))
        p.dot((x1, y1), f"({x1}, {y1:.2f})".replace("-", "−"), dx=6, dy=-10); p.dot((x2, y2), f"({x2}, {y2:.2f})".replace("-", "−"), dx=-6, dy=-10, anchor="end")
        add("BOTH", "Chemistry", "Chemical Kinetics", "tough",
            f"The Arrhenius plot (ln k against 1/T, with 1/T in units of 10⁻³ K⁻¹) for a reaction passes through ({x1}, {y1:.2f}) and ({x2}, {y2:.2f}) as shown. Its activation energy is (R = 8.314 J mol⁻¹ K⁻¹):".replace("-", "−"),
            f"{sig(Ed)} kJ mol⁻¹", [f"{sig(Ed * 2.303)} kJ mol⁻¹", f"{sig(Ed / 2.303)} kJ mol⁻¹", f"{sig(-slope / 1000)} kJ mol⁻¹"],
            f"ln k = ln A − Ea/(RT), so slope = −Ea/R. Slope = ({y2:.2f} − {y1:.2f})/(({x2} − {x1}) × 10⁻³) = {sig(slope)} K. Ea = −slope × R = {sig(Ed)} kJ mol⁻¹.", p.svg())


if __name__ == "__main__":
    fam_line(60); fam_triangle(40); fam_circle(45); fam_parabola(30)
    fam_first_order(45); fam_zero_order(40); fam_arrhenius(40)
    rows = [{k: v for k, v in q.items() if k != "_cat"} for q in OUT]
    seen_qa = set()                                   # same text + same answer = clone for audit_bank
    rows = [r for r in rows if not ((r["examMode"], r["questionText"], r["options"][r["correctIndex"]]) in seen_qa or seen_qa.add((r["examMode"], r["questionText"], r["options"][r["correctIndex"]])))]
    # Drop anything audit_bank would call a clone (vs the whole bank), before writing.
    import audit_bank
    files = audit_bank.load(); files[os.path.basename(JSON_OUT)] = rows
    rem, _ = audit_bank.find_duplicates(files)
    drop = {i for f, i in rem if f == os.path.basename(JSON_OUT)}
    rows = [r for i, r in enumerate(rows) if i not in drop]
    os.makedirs(SVG_DIR, exist_ok=True)
    for fid in {q["imageUrl"].rsplit("/", 1)[1][:-4] for q in rows}:
        with open(os.path.join(SVG_DIR, fid + ".svg"), "w") as fh:
            fh.write(FIGS[fid])
    with open(JSON_OUT, "w") as fh:
        json.dump(rows, fh, ensure_ascii=False, indent=1)
    from collections import Counter
    print(len(rows), "rows,", len({q['imageUrl'] for q in rows}), "figures")
    print(Counter((q["examMode"], q["chapter"]) for q in rows))
