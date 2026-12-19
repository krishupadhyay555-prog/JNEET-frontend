"""Diagram questions, batch 1 (Physics, NEET + JEE) — 19 Dec 2026.

Every figure is drawn here as a small SVG (white background, readable in dark
mode) and every answer is computed in code from the same numbers that are
drawn. Output:
  backend/seed/questions/physics-diagrams-batch1.json
  frontend/public/diagrams/bank/<id>.svg   (served as /diagrams/bank/<id>.svg)
Run: python3 tools/bank/d1_diagrams.py
"""
import hashlib, json, math, os, random, re, sys
sys.path.insert(0, os.path.dirname(__file__))
import qlib
from qlib import mcq, sig, OUT

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SVG_DIR = os.path.join(ROOT, "frontend", "public", "diagrams", "bank")
JSON_OUT = os.path.join(ROOT, "backend", "seed", "questions", "physics-diagrams-batch1.json")
rng = random.Random(20261219)
FIGS = {}


def svg(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
            f'font-family="Arial, sans-serif" font-size="14">'
            f'<rect width="{w}" height="{h}" fill="#fff"/><g stroke="#111" stroke-width="2" fill="none">{body}</g></svg>')


def T(x, y, s, anchor="middle", size=14):
    return f'<text x="{x}" y="{y}" fill="#111" stroke="none" font-size="{size}" text-anchor="{anchor}">{s}</text>'


SEEN_ANS = set()


def add(exam, chapter, cat, diff, text, correct, wrongs, expl, fig):
    # audit_bank treats "same template + same answer" as a clone → keep one
    key = (re.sub(r"[\d.]+", "#", text), correct)
    if key in SEEN_ANS:
        return
    SEEN_ANS.add(key)
    before = len(OUT)
    try:
        mcq(exam, "Physics", chapter, cat, diff, text, correct, wrongs, expl)
    except AssertionError as e:
        if "options not distinct" in str(e):   # random draw gave clashing distractors → skip this variant
            del OUT[before:]
            return
        raise
    fid = hashlib.sha1((text + fig).encode()).hexdigest()[:12]
    FIGS[fid] = fig
    for q in OUT[before:]:
        q["imageUrl"] = f"/diagrams/bank/{fid}.svg"


def resistor(x1, y, x2, label):            # horizontal zig-zag resistor
    n, w = 6, (x2 - x1) / 8
    pts = [(x1, y), (x1 + w, y)]
    for i in range(n):
        pts.append((x1 + w + (i + 0.5) * (x2 - x1 - 2 * w) / n, y + (-8 if i % 2 == 0 else 8)))
    pts += [(x2 - w, y), (x2, y)]
    return f'<polyline points="{" ".join(f"{a:.1f},{b:.1f}" for a, b in pts)}"/>' + T((x1 + x2) / 2, y - 14, label)


def battery(x, y1, y2, label):             # vertical cell on the left wire
    m = (y1 + y2) / 2
    return (f'<line x1="{x}" y1="{y1}" x2="{x}" y2="{m-6}"/><line x1="{x}" y1="{m+6}" x2="{x}" y2="{y2}"/>'
            f'<line x1="{x-16}" y1="{m-6}" x2="{x+16}" y2="{m-6}"/><line x1="{x-8}" y1="{m+6}" x2="{x+8}" y2="{m+6}" stroke-width="4"/>'
            + T(x + 22, m + 5, label, "start"))


# 1) R1 in series with (R2 || R3), cell V: current from the cell
def fam_resistors(k):
    for _ in range(k):
        r1, r2, r3 = rng.choice([1, 2, 3, 4, 5, 6, 8]), rng.choice([2, 3, 4, 6, 12]), rng.choice([3, 4, 6, 12, 24])
        v = rng.choice([6, 9, 12, 18, 24])
        rp = r2 * r3 / (r2 + r3)
        req = r1 + rp
        i = v / req
        fig = svg(420, 220,
                  battery(40, 40, 180, f"{v} V") +
                  '<line x1="40" y1="40" x2="70" y2="40"/>' + resistor(70, 40, 190, f"{r1} Ω") +
                  '<line x1="190" y1="40" x2="240" y2="40"/><line x1="240" y1="40" x2="240" y2="140"/>'
                  '<line x1="240" y1="40" x2="250" y2="40"/>' + resistor(250, 40, 370, f"{r2} Ω") +
                  '<line x1="240" y1="140" x2="250" y2="140"/>' + resistor(250, 140, 370, f"{r3} Ω") +
                  '<line x1="370" y1="40" x2="390" y2="40"/><line x1="370" y1="140" x2="390" y2="140"/>'
                  '<line x1="390" y1="40" x2="390" y2="180"/><line x1="390" y1="180" x2="40" y2="180"/>')
        add("BOTH", "Current Electricity", "formula", "moderate",
            f"In the circuit shown (ideal cell of {v} V, R₁ = {r1} Ω, R₂ = {r2} Ω, R₃ = {r3} Ω), the current drawn from the cell is",
            f"{sig(i)} A", [f"{sig(v / (r1 + r2 + r3))} A", f"{sig(v / r1)} A", f"{sig(v / rp)} A"],
            f"R₂ ∥ R₃ = {r2}×{r3}/({r2}+{r3}) = {sig(rp)} Ω. R_eq = {r1} + {sig(rp)} = {sig(req)} Ω. I = {v}/{sig(req)} = {sig(i)} A.",
            fig)


# 2) Capacitors: C1 in series with (C2 + C3 in parallel) — equivalent capacitance
def fam_caps(k):
    for _ in range(k):
        c1, c2, c3 = rng.choice([2, 3, 4, 6]), rng.choice([1, 2, 3, 4]), rng.choice([2, 3, 4, 5])
        cp = c2 + c3
        ceq = c1 * cp / (c1 + cp)
        def cap(x, y, lab):
            return (f'<line x1="{x-6}" y1="{y-16}" x2="{x-6}" y2="{y+16}"/><line x1="{x+6}" y1="{y-16}" x2="{x+6}" y2="{y+16}"/>'
                    + T(x, y - 22, lab))
        fig = svg(420, 200,
                  T(20, 95, "A", "start", 16) + '<line x1="40" y1="90" x2="114" y2="90"/>' + cap(120, 90, f"{c1} μF") +
                  '<line x1="126" y1="90" x2="220" y2="90"/><line x1="220" y1="50" x2="220" y2="140"/>'
                  '<line x1="220" y1="50" x2="284" y2="50"/>' + cap(290, 50, f"{c2} μF") + '<line x1="296" y1="50" x2="360" y2="50"/>'
                  '<line x1="220" y1="140" x2="284" y2="140"/>' + cap(290, 140, f"{c3} μF") + '<line x1="296" y1="140" x2="360" y2="140"/>'
                  '<line x1="360" y1="50" x2="360" y2="140"/><line x1="360" y1="90" x2="390" y2="90"/>' + T(400, 95, "B", "start", 16))
        add("BOTH", "Electrostatics", "formula", "moderate",
            f"The equivalent capacitance between A and B in the network shown (C₁ = {c1} μF, C₂ = {c2} μF, C₃ = {c3} μF) is",
            f"{sig(ceq)} μF", [f"{sig(c1 + cp)} μF", f"{sig(1 / (1 / c1 + 1 / c2 + 1 / c3))} μF", f"{sig(c1 * c2 / (c1 + c2) + c3)} μF"],
            f"C₂ and C₃ are in parallel: {c2} + {c3} = {cp} μF. In series with C₁: {c1}×{cp}/({c1}+{cp}) = {sig(ceq)} μF.",
            fig)


# 3) Convex lens: object distance u, focal length f → image distance
def fam_lens(k):
    for _ in range(k):
        f = rng.choice([8, 10, 12, 15, 20, 25, 30])
        u = rng.choice([1.25, 1.5, 2, 2.5, 3, 4, 5]) * f
        if (u, f) == (50, 10):          # already in jee-bank-nov23 (audit clone)
            continue
        v = 1 / (1 / f - 1 / u)
        m = v / u
        sc = 140 / (u * 1.05)
        ox, cx, ax = int(220 - u * sc), 220, 110
        fig = svg(440, 200,
                  f'<line x1="10" y1="{ax}" x2="430" y2="{ax}" stroke-width="1"/>'
                  f'<ellipse cx="{cx}" cy="{ax}" rx="10" ry="70"/>'
                  f'<line x1="{ox}" y1="{ax}" x2="{ox}" y2="{ax-40}" stroke-width="3"/><polyline points="{ox-6},{ax-32} {ox},{ax-42} {ox+6},{ax-32}"/>'
                  + T(int(cx - f * sc), ax + 18, "F") + T(int(cx + f * sc), ax + 18, "F")
                  + f'<line x1="{int(cx - f*sc)}" y1="{ax-4}" x2="{int(cx - f*sc)}" y2="{ax+4}"/><line x1="{int(cx + f*sc)}" y1="{ax-4}" x2="{int(cx + f*sc)}" y2="{ax+4}"/>'
                  + T((ox + cx) / 2, ax + 40, f"{u:g} cm") + f'<line x1="{ox}" y1="{ax+28}" x2="{cx}" y2="{ax+28}" stroke-width="1"/>'
                  + T(cx, 30, f"f = {f} cm"))
        add("BOTH", "Ray Optics and Optical Instruments", "formula", "moderate",
            f"An object is placed {u:g} cm in front of a thin convex lens of focal length {f} cm, as shown. The distance of the image from the lens is",
            f"{sig(v)} cm", [f"{sig(u * f / (u + f))} cm", f"{sig(u - f)} cm", f"{sig(2 * f)} cm" if abs(v - 2 * f) > 0.5 else f"{sig(3 * f)} cm"],
            f"1/v − 1/u = 1/f with u = −{u:g} cm, f = +{f} cm: 1/v = 1/{f} − 1/{u:g} ⇒ v = {sig(v)} cm (real, magnification {sig(-m)}).",
            fig)


# 4) Velocity–time graph (trapezium) → displacement
def fam_vt(k):
    for _ in range(k):
        v0 = rng.choice([10, 12, 15, 20, 25])
        t1, t2, t3 = rng.choice([2, 3, 4, 5]), rng.choice([4, 5, 6, 8]), rng.choice([2, 3, 4, 5])
        tt = t1 + t2 + t3
        s = 0.5 * v0 * t1 + v0 * t2 + 0.5 * v0 * t3
        X = lambda t: 50 + t * 320 / tt
        Y = lambda v: 170 - v * 120 / v0
        fig = svg(420, 210,
                  '<line x1="50" y1="170" x2="390" y2="170"/><line x1="50" y1="170" x2="50" y2="30"/>'
                  + T(395, 175, "t (s)", "start", 13) + T(50, 22, "v (m/s)", "middle", 13)
                  + f'<polyline points="{X(0)},{Y(0)} {X(t1)},{Y(v0)} {X(t1+t2)},{Y(v0)} {X(tt)},{Y(0)}" stroke="#2563eb" stroke-width="3"/>'
                  + f'<line x1="50" y1="{Y(v0)}" x2="{X(t1)}" y2="{Y(v0)}" stroke-dasharray="4 4" stroke-width="1"/>'
                  + T(44, Y(v0) + 5, str(v0), "end", 13)
                  + "".join(T(X(t), 188, str(t), "middle", 13) for t in (0, t1, t1 + t2, tt)))
        add("BOTH", "Kinematics", "formula", "easy",
            f"The velocity–time graph of a body moving in a straight line is shown (speeds up to {v0} m/s in {t1} s, moves uniformly for {t2} s, stops in {t3} s). The distance covered in the whole journey is",
            f"{sig(s)} m", [f"{sig(v0 * tt)} m", f"{sig(0.5 * v0 * tt)} m", f"{sig(v0 * t2)} m"],
            f"Distance = area under v–t graph = ½·{v0}·{t1} + {v0}·{t2} + ½·{v0}·{t3} = {sig(s)} m.",
            fig)


# 5) Block on a rough incline → acceleration down the plane (g = 10 m/s²)
def fam_incline(k):
    for _ in range(k):
        th = rng.choice([30, 37, 45, 53, 60])
        mu = rng.choice([0.1, 0.15, 0.2, 0.25, 0.3, 0.4])
        s_, c_ = {37: (0.6, 0.8), 53: (0.8, 0.6)}.get(th, (math.sin(math.radians(th)), math.cos(math.radians(th))))
        a = 10 * (s_ - mu * c_)
        if a <= 0:
            continue
        r = math.radians(th)
        x2, y2 = 360, 180
        y1, top = 180, (x2, 30)                  # height 150 px for every angle
        x1 = x2 - 150 / math.tan(r)
        bx, by = (x1 + top[0]) / 2, (y1 + top[1]) / 2
        fig = svg(420, 210,
                  f'<polygon points="{x1:.0f},{y1} {x2},{y2} {top[0]:.0f},{top[1]:.0f}"/>'
                  f'<g transform="translate({bx:.0f},{by:.0f}) rotate({-th})"><rect x="-22" y="-30" width="44" height="30" fill="#e5e7eb"/></g>'
                  + T(x1 + 45, y1 - 8, f"{th}°", "middle", 13) + T(210, 205, f"μ = {mu}", "middle", 13))
        add("BOTH", "Laws of Motion", "formula", "moderate",
            f"A block is released from rest on the rough inclined plane shown (θ = {th}°, μ = {mu}, g = 10 m/s²"
            + (", sin 37° = 0.6" if th == 37 else ", sin 53° = 0.8" if th == 53 else "") + "). Its acceleration down the plane is",
            f"{sig(a)} m/s²", [f"{sig(10 * s_)} m/s²", f"{sig(10 * (s_ + mu * c_))} m/s²", f"{sig(10 * (c_ - mu * s_))} m/s²" if abs(10*(c_-mu*s_)-a) > 0.05 else f"{sig(10*mu*c_)} m/s²"],
            f"a = g(sin θ − μ cos θ) = 10({sig(s_)} − {mu}×{sig(c_)}) = {sig(a)} m/s².",
            fig)


# 6) Concave mirror: object at u, f → image distance
def fam_mirror(k):
    for _ in range(k):
        f = rng.choice([8, 10, 12, 15, 20, 25])
        u = rng.choice([1.25, 1.5, 2.5, 3, 4, 5]) * f
        if (u, f) == (50, 10):
            continue
        v = 1 / (1 / f - 1 / u)       # magnitudes (real image)
        sc = 150 / (u * 1.05)
        mx, ax = 380, 110
        ox = int(mx - u * sc)
        fig = svg(440, 200,
                  f'<line x1="10" y1="{ax}" x2="{mx}" y2="{ax}" stroke-width="1"/>'
                  f'<path d="M {mx-14} {ax-75} Q {mx+14} {ax} {mx-14} {ax+75}" stroke-width="3"/>'
                  f'<line x1="{ox}" y1="{ax}" x2="{ox}" y2="{ax-40}" stroke-width="3"/><polyline points="{ox-6},{ax-32} {ox},{ax-42} {ox+6},{ax-32}"/>'
                  + T(int(mx - f * sc), ax + 18, "F") + f'<line x1="{int(mx - f*sc)}" y1="{ax-4}" x2="{int(mx - f*sc)}" y2="{ax+4}"/>'
                  + f'<line x1="{ox}" y1="{ax+28}" x2="{mx}" y2="{ax+28}" stroke-width="1"/>' + T((ox + mx) / 2, ax + 42, f"{u:g} cm")
                  + T(mx - 30, 25, f"f = {f} cm"))
        add("BOTH", "Ray Optics and Optical Instruments", "formula", "moderate",
            f"An object is placed {u:g} cm in front of the concave mirror (focal length {f} cm) shown. The image is formed at a distance of",
            f"{sig(v)} cm in front of the mirror",
            [f"{sig(u * f / (u + f))} cm behind the mirror", f"{sig(v)} cm behind the mirror", f"{sig(u - f)} cm in front of the mirror"],
            f"1/v + 1/u = 1/f with u = −{u:g}, f = −{f}: 1/v = −1/{f} + 1/{u:g} ⇒ v = −{sig(v)} cm, i.e. {sig(v)} cm in front (real).",
            fig)


if __name__ == "__main__":
    for fam in (fam_resistors, fam_caps, fam_lens, fam_vt, fam_incline, fam_mirror):
        fam(130)
    # drop exact duplicates (same text + same figure) produced by the random draw
    seen, rows = set(), []
    for q in OUT:
        key = (q["examMode"], q["questionText"])
        if key in seen:
            continue
        seen.add(key)
        q.pop("_cat", None)
        rows.append(q)
    os.makedirs(SVG_DIR, exist_ok=True)
    used = {q["imageUrl"].rsplit("/", 1)[1][:-4] for q in rows}
    for fid in used:
        with open(os.path.join(SVG_DIR, f"{fid}.svg"), "w") as fh:
            fh.write(FIGS[fid])
    with open(JSON_OUT, "w") as fh:
        json.dump(rows, fh, ensure_ascii=False, indent=1)
    print(len(rows), "questions,", len(used), "figures")
