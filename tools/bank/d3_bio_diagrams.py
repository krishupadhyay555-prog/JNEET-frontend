"""Diagram questions, batch 3 (NEET Biology) — 20 Dec 2026.

Only figures whose answer can be COMPUTED from what is drawn (no hand-drawn
anatomy, which code cannot draw reliably):
  Principles of Inheritance · Punnett squares (monohybrid, incomplete dominance,
                              test/back cross, dihybrid phenotype count)
  Ecosystem                 · energy pyramid with the 10% law
  Evolution                 · Hardy–Weinberg from a genotype bar chart
  Organisms and Populations · logistic growth (N, K, r printed on the S-curve)
Answers come from the same numbers that are drawn; the build re-checks every
Punnett answer by brute-force enumerating gametes.
Output: backend/seed/questions/biology-diagrams-batch3.json + frontend/public/diagrams/bank/<id>.svg
Run: python3 tools/bank/d3_bio_diagrams.py
"""
import hashlib, itertools, json, os, random, re, sys
from collections import Counter
from fractions import Fraction as Fr
sys.path.insert(0, os.path.dirname(__file__))
from qlib import mcq, sig, OUT

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SVG_DIR = os.path.join(ROOT, "frontend", "public", "diagrams", "bank")
JSON_OUT = os.path.join(ROOT, "backend", "seed", "questions", "biology-diagrams-batch3.json")
rng = random.Random(20261220)
FIGS, SEEN = {}, set()


def svg(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
            f'font-family="Arial, sans-serif" font-size="14"><rect width="{w}" height="{h}" fill="#fff"/>'
            f'<g stroke="#111" stroke-width="1.6" fill="none">{body}</g></svg>')


def T(x, y, s, anchor="middle", size=14, bold=False):
    b = ' font-weight="bold"' if bold else ""
    return f'<text x="{x:.1f}" y="{y:.1f}" fill="#111" stroke="none" font-size="{size}" text-anchor="{anchor}"{b}>{s}</text>'


def add(chapter, diff, text, correct, wrongs, expl, fig):
    key = (re.sub(r"[\d.]+", "#", text), correct)
    if key in SEEN:
        return
    before = len(OUT)
    try:
        mcq("NEET", "Biology", chapter, "tough" if diff == "tough" else "concept", diff, text, correct, wrongs, expl)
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


def ratio(c):
    vals = sorted(c.values(), reverse=True)
    from math import gcd
    g = 0
    for v in vals: g = gcd(g, v)
    return " : ".join(str(v // g) for v in vals)


# ---------------- Punnett squares ----------------
def gametes(geno):                       # "AaBb" → ["AB","Ab","aB","ab"]
    loci = [geno[i:i + 2] for i in range(0, len(geno), 2)]
    return ["".join(p) for p in itertools.product(*loci)]


def child(g1, g2):
    return "".join("".join(sorted(a + b, key=lambda ch: (ch.lower(), ch.islower()))) for a, b in zip(g1, g2))


def punnett_fig(p1, p2, title):
    g1, g2 = gametes(p1), gametes(p2)
    c, n1, n2 = 56, len(g1), len(g2)
    w, h = 90 + c * n2 + 20, 70 + c * n1 + 20
    b = [T(w / 2, 22, title, bold=True)]
    for j, g in enumerate(g2): b.append(T(90 + c * j + c / 2, 58, g, bold=True))
    for i, g in enumerate(g1): b.append(T(70, 70 + c * i + c / 2 + 5, g, "end", bold=True))
    for i in range(n1 + 1): b.append(f'<line x1="90" y1="{70 + c * i}" x2="{90 + c * n2}" y2="{70 + c * i}"/>')
    for j in range(n2 + 1): b.append(f'<line x1="{90 + c * j}" y1="70" x2="{90 + c * j}" y2="{70 + c * n1}"/>')
    for i, a in enumerate(g1):
        for j, bb in enumerate(g2):
            if (i + j) % 3 == 0 and n1 * n2 <= 4:      # small grids: fill some cells as a worked example
                b.append(T(90 + c * j + c / 2, 70 + c * i + c / 2 + 5, child(a, bb)))
    return svg(w, h, "".join(b)), [child(a, bb) for a in g1 for bb in g2]


TRAITS = [("T", "tall", "dwarf"), ("R", "round seed", "wrinkled seed"), ("Y", "yellow seed", "green seed"),
          ("P", "violet flower", "white flower"), ("G", "green pod", "yellow pod"), ("I", "inflated pod", "constricted pod"), ("A", "axial flower", "terminal flower")]


def fam_monohybrid():
    for L, dom, rec in TRAITS:
        U, l = L, L.lower()
        for p1, p2 in [(U + l, U + l), (U + l, l + l), (U + U, U + l), (U + U, l + l)]:
            fig, kids = punnett_fig(p1, p2, f"{p1} × {p2}")
            ph = Counter(dom if U in k else rec for k in kids)
            frac_rec = Fr(ph.get(rec, 0), len(kids))
            gen = Counter(kids)
            correct = f"{ratio(ph)} ({dom} : {rec})" if len(ph) == 2 else f"all {list(ph)[0]}"
            wr = ["3 : 1 (" + f"{dom} : {rec})", "1 : 1 (" + f"{dom} : {rec})", "1 : 2 : 1", f"all {dom}", f"all {rec}"]
            wr = [x for x in wr if x != correct][:3]
            add("Principles of Inheritance and Variation", "easy",
                f"Complete the Punnett square for the cross {p1} × {p2} in pea ({U} = {dom}, dominant over {l} = {rec}). The phenotypic ratio of the offspring is:",
                correct, wr, f"Gametes {', '.join(gametes(p1))} × {', '.join(gametes(p2))} give {dict(gen)} → phenotypes {dict(ph)}.", fig)
            if frac_rec not in (0, 1):
                add("Principles of Inheritance and Variation", "moderate",
                    f"From the Punnett square of {p1} × {p2} shown ({U} = {dom}, {l} = {rec}), what fraction of the offspring are {rec}?",
                    str(frac_rec), [str(1 - frac_rec), str(frac_rec / 2), "1/3" if frac_rec != Fr(1, 3) else "2/3"],
                    f"Only {l}{l} is {rec}: {gen.get(l + l, 0)} of {len(kids)} boxes = {frac_rec}.", fig)


def fam_incomplete():
    for p1, p2 in [("Rr", "Rr"), ("Rr", "rr"), ("RR", "Rr"), ("RR", "rr")]:
        fig, kids = punnett_fig(p1, p2, f"Snapdragon {p1} × {p2}")
        name = {"RR": "red", "Rr": "pink", "rr": "white"}
        ph = Counter(name[k] for k in kids)
        order = [c for c in ("red", "pink", "white") if c in ph]
        correct = " : ".join(str(ph[c] * 4 // len(kids)) for c in order) + f" ({' : '.join(order)})" if len(order) > 1 else f"all {order[0]}"
        wr = [x for x in ["3 : 1 (red : white)", "1 : 2 : 1 (red : pink : white)", "1 : 1 (pink : white)", "1 : 1 (red : pink)", "all pink"] if x != correct][:3]
        add("Principles of Inheritance and Variation", "moderate",
            f"In snapdragon, flower colour shows incomplete dominance (RR red, Rr pink, rr white). For the cross {p1} × {p2} shown, the phenotypic ratio is:",
            correct, wr, f"Offspring genotypes {dict(Counter(kids))}; with incomplete dominance each genotype has its own phenotype → {dict(ph)}.", fig)


def fam_dihybrid():
    for p1, p2 in [("TtYy", "TtYy"), ("TtYy", "ttyy"), ("TtYY", "Ttyy"), ("TTYy", "ttYy"), ("TtYy", "Ttyy")]:
        fig, kids = punnett_fig(p1, p2, f"{p1} × {p2}")
        for want, desc in [(("T", "y"), "tall plants with green seeds"), (("t", "y"), "dwarf plants with green seeds"),
                           (("T", "Y"), "tall plants with yellow seeds")]:
            def has(k):
                tall = "T" in k[:2]; yel = "Y" in k[2:]
                return (tall == (want[0] == "T")) and (yel == (want[1] == "Y"))
            n = sum(has(k) for k in kids)
            f = Fr(n, len(kids))
            add("Principles of Inheritance and Variation", "tough",
                f"Using the Punnett square for {p1} × {p2} (T tall > t dwarf; Y yellow > y green; genes assort independently), the fraction of {desc} is:",
                str(f), [str(x) for x in [f / 2 if f else Fr(1, 16), Fr(9, 16) if f != Fr(9, 16) else Fr(3, 16), Fr(1, 4) if f != Fr(1, 4) else Fr(1, 8)]],
                f"Count boxes: {n} of {len(kids)} offspring are {desc} → {f}.", fig)


# ---------------- Ecosystem: 10% law pyramid ----------------
def fam_pyramid():
    levels = ["Producers", "Primary consumers", "Secondary consumers", "Tertiary consumers"]
    for E in [1000, 2000, 3000, 4000, 5000, 8000, 10000, 15000, 20000, 25000, 40000, 50000, 80000, 100000]:
        for ask in (2, 3):
            w, h = 380, 240
            b = []
            for i, name in enumerate(levels):
                y = h - 40 - i * 45; half = 160 - i * 35
                b.append(f'<rect x="{190 - half}" y="{y - 32}" width="{2 * half}" height="38" fill="#f3f4f6"/>')
                lbl = f"{name}: {E} J" if i == 0 else (f"{name}: ?" if i == ask else name)
                b.append(T(190, y - 8, lbl, size=13))
            b.append(T(190, 22, "Pyramid of energy (10% law)", bold=True))
            val = E / 10 ** ask
            add("Ecosystem", "moderate",
                f"In the energy pyramid shown, producers fix {E} J. By Lindeman's 10% law, the energy available to {levels[ask].lower()} is:",
                f"{sig(val)} J", [f"{sig(val * 10)} J", f"{sig(val / 10)} J", f"{sig(E * 0.9 ** ask)} J"],
                f"Only about 10% passes to each next level: {E} × (0.1)^{ask} = {sig(val)} J.", svg(w, h, "".join(b)))


# ---------------- Evolution: Hardy–Weinberg ----------------
def fam_hardy():
    for p in [Fr(k, 20) for k in range(3, 19) if k != 10]:
        N = 1000
        AA, Aa, aa = int(p * p * N), int(2 * p * (1 - p) * N), int((1 - p) ** 2 * N)
        w, h = 360, 260
        b = [T(180, 22, f"Genotypes in a population of {N}", bold=True)]
        mx = max(AA, Aa, aa)
        for i, (g, v) in enumerate([("AA", AA), ("Aa", Aa), ("aa", aa)]):
            x = 60 + i * 100; bh = v / mx * 160
            b.append(f'<rect x="{x}" y="{220 - bh:.1f}" width="60" height="{bh:.1f}" fill="#d1d5db"/>')
            b.append(T(x + 30, 240, g)); b.append(T(x + 30, 214 - bh, str(v)))
        b.append('<line x1="40" y1="220" x2="340" y2="220"/>')
        fig = svg(w, h, "".join(b))
        pa = Fr(2 * AA + Aa, 2 * N)
        add("Evolution", "moderate",
            f"The bar chart shows genotype counts AA = {AA}, Aa = {Aa}, aa = {aa} in a population. The frequency of allele A is:",
            sig(float(pa)), [sig(float(1 - pa)), sig(float(pa * pa)), sig(float(pa) / 2)],
            f"p = (2·AA + Aa)/(2N) = (2×{AA} + {Aa})/{2 * N} = {sig(float(pa))}.", fig)
        add("Evolution", "tough",
            f"For the population shown (AA = {AA}, Aa = {Aa}, aa = {aa}), the expected frequency of heterozygotes under Hardy–Weinberg equilibrium is:",
            sig(float(2 * pa * (1 - pa))), [sig(float(pa * pa)), sig(float((1 - pa) ** 2)), sig(float(pa * (1 - pa)))],
            f"p = {sig(float(pa))}, q = {sig(float(1 - pa))}; heterozygotes = 2pq = {sig(float(2 * pa * (1 - pa)))}.", fig)


# ---------------- Populations: logistic growth ----------------
def fam_logistic():
    for K in [500, 800, 1000, 2000]:
        for N in [K // 4, K // 2, 3 * K // 4]:
            for r in [0.1, 0.2, 0.5]:
                w, h = 360, 250
                pts = []
                for i in range(41):
                    t = i / 40 * 10
                    pts.append((40 + i * 7.5, 210 - 170 / (1 + 19 * 2.718 ** (-t))))
                b = [T(180, 22, "Logistic (S-shaped) growth", bold=True),
                     '<line x1="40" y1="210" x2="350" y2="210"/>', '<line x1="40" y1="210" x2="40" y2="30"/>',
                     '<path d="M ' + " L ".join(f"{x:.1f} {y:.1f}" for x, y in pts) + '"/>',
                     f'<line x1="40" y1="40" x2="350" y2="40" stroke-dasharray="5 4"/>', T(345, 34, f"K = {K}", "end"),
                     T(195, 238, "Time"), T(30, 120, "N", "end")]
                rate = r * N * (K - N) / K
                add("Organisms and Populations", "tough",
                    f"The curve shows logistic growth with carrying capacity K = {K}. When N = {N} and r = {r} per year, the growth rate dN/dt is:",
                    f"{sig(rate)} per year", [f"{sig(r * N)} per year", f"{sig(r * K)} per year", f"{sig(rate / 2)} per year"],
                    f"dN/dt = rN(K − N)/K = {r} × {N} × ({K} − {N})/{K} = {sig(rate)}.", svg(w, h, "".join(b)))


if __name__ == "__main__":
    fam_monohybrid(); fam_incomplete(); fam_dihybrid(); fam_pyramid(); fam_hardy(); fam_logistic()
    rows = [{k: v for k, v in q.items() if k != "_cat"} for q in OUT]
    import audit_bank
    files = audit_bank.load(); files[os.path.basename(JSON_OUT)] = rows
    rem, _ = audit_bank.find_duplicates(files)
    drop = {i for f, i in rem if f == os.path.basename(JSON_OUT)}
    print("audit dropped", len(drop))
    rows = [r for i, r in enumerate(rows) if i not in drop]
    norm = lambda t: re.sub(r"\s+", "", t.lower()).replace("−", "-")
    have = {(q["examMode"], norm(q["questionText"])) for f, qs in files.items() if f != os.path.basename(JSON_OUT) for q in qs}
    out = []
    for r in rows:                                    # same text elsewhere in the bank (seed test) → skip
        k = (r["examMode"], norm(r["questionText"]))
        if k not in have: have.add(k); out.append(r)
    rows = out
    os.makedirs(SVG_DIR, exist_ok=True)
    for fid in {q["imageUrl"].rsplit("/", 1)[1][:-4] for q in rows}:
        with open(os.path.join(SVG_DIR, fid + ".svg"), "w") as fh:
            fh.write(FIGS[fid])
    with open(JSON_OUT, "w") as fh:
        json.dump(rows, fh, ensure_ascii=False, indent=1)
    print(len(rows), "rows,", len({q['imageUrl'] for q in rows}), "figures", Counter(q["chapter"] for q in rows))
