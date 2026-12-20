# JEE Main Mathematics batch 7 — computed families across chapters. Each key is computed by sympy; distractors model common slips.
from itertools import product
x, y, t, k = sp.symbols("x y t k", real=True)
Rt, sq, pi, E, Mx = sp.Rational, sp.sqrt, sp.pi, sp.E, sp.Matrix
C = sp.binomial
SR, CQ, MD, PC, BT, SS = ("Sets, Relations and Functions", "Complex Numbers and Quadratic Equations", "Matrices and Determinants",
                          "Permutations and Combinations", "Binomial Theorem", "Sequences and Series")
LCD, DF, AD, DI, AI, DE = ("Limits, Continuity and Differentiability", "Differentiation", "Application of Derivatives",
                           "Definite Integrals", "Application of Integrals", "Differential Equations")
SL, CI, CS, VA, TD = "Straight Lines", "Circles", "Conic Sections", "Vector Algebra", "Three Dimensional Geometry"
TR, PR = "Trigonometric Functions and Equations", "Probability"


def S(v):
    v = sp.nsimplify(sp.simplify(v))
    neg = v.could_extract_minus_sign()
    v = -v if neg else v
    num, den = sp.fraction(sp.together(v))
    def part(e):
        if e.is_Integer: return str(e)
        cf, r = e.as_coeff_Mul()
        if r.is_Pow and r.exp == Rt(1, 2): return ("" if cf == 1 else str(cf)) + "√" + str(r.base)
        if r == pi: return ("" if cf == 1 else str(cf)) + "π"
        raise ValueError(f"S cannot format {e}")
    return ("−" if neg else "") + part(num) + ("" if den == 1 else "/" + part(den))


def QS(ch, d, q, val, wrongs, expl):
    w, seen = [], {S(val)}
    for c in list(wrongs) + [val + 1, val - 1, 2 * val, val + 2, val / 2 if val else 3]:
        try:
            s_ = S(c)
        except (ValueError, TypeError, AttributeError):
            continue
        if s_ not in seen: seen.add(s_); w.append(s_)
        if len(w) == 3: break
    Q(ch, d, q, S(val), w, expl)


def sgn(v, sym=""):
    if v == 0: return ""
    return ("+ " if v > 0 else "− ") + (str(abs(v)) if (abs(v) != 1 or not sym) else "") + sym


def poly(cs, var="x"):  # cs high→low
    n = len(cs) - 1
    terms = []
    for i, c in enumerate(cs):
        p = n - i
        if c == 0: continue
        sym = var + ("" if p == 1 else ("²" if p == 2 else "³" if p == 3 else "")) if p else ""
        terms.append(sgn(c, sym))
    s_ = " ".join(terms)
    return s_[2:] if s_.startswith("+ ") else "−" + s_[2:]


# ── Quadratics: symmetric functions of roots ──
for (p_, q_) in [(5, 3), (7, 2), (4, -3), (6, 4), (3, -5), (8, 5)]:
    a, b = sp.symbols("a b")
    r = sp.solve(x ** 2 - p_ * x + q_, x)
    v2 = sp.simplify(r[0] ** 2 + r[1] ** 2); V(v2, p_ ** 2 - 2 * q_)
    v3 = sp.simplify(r[0] ** 3 + r[1] ** 3); V(v3, p_ ** 3 - 3 * p_ * q_)
    eq = f"{poly([1, -p_, q_])} = 0"
    if p_ % 2:
        QS(CQ, "m", f"If α and β are the roots of {eq}, then α² + β² equals", v2, [p_ ** 2 + 2 * q_, p_ ** 2, p_ ** 2 - q_], "(α + β)² − 2αβ.")
        NUM(CQ, "t", f"If α and β are the roots of {eq}, then α³ + β³ equals", v3, "(α + β)³ − 3αβ(α + β).")
    else:
        QS(CQ, "t", f"If α and β are the roots of {eq}, then α³ + β³ equals", v3, [p_ ** 3 + 3 * p_ * q_, p_ ** 3 - 3 * q_, p_ ** 3 - p_ * q_], "(α + β)³ − 3αβ(α + β).")
        QS(CQ, "t", f"If α and β are the roots of {eq}, then (α − β)² equals", p_ ** 2 - 4 * q_, [p_ ** 2 + 4 * q_, p_ ** 2 - 2 * q_, 4 * q_ - p_ ** 2], "(α + β)² − 4αβ.")
for (a_, b_, c_, d_) in [(3, 4, 1, 2), (1, 7, 3, -4), (5, -12, 2, 1), (2, 11, 1, 2), (4, 3, 3, -4)]:
    z = (a_ + b_ * sp.I) / (c_ + d_ * sp.I)
    QS(CQ, "t", f"The modulus of ({a_} {'+' if b_ > 0 else '−'} {abs(b_)}i)/({c_} {'+' if d_ > 0 else '−'} {abs(d_)}i) is", sp.Abs(z),
       [sq(a_ ** 2 + b_ ** 2) * sq(c_ ** 2 + d_ ** 2), Rt(a_ ** 2 + b_ ** 2, c_ ** 2 + d_ ** 2), sp.Abs(a_ + b_ * sp.I) - sp.Abs(c_ + d_ * sp.I)], "|z₁/z₂| = |z₁|/|z₂|.")

# ── Binomial: coefficients and constant terms ──
for (a_, b_, n_, kp) in [(2, 1, 6, 2), (1, 2, 8, 2), (3, -1, 5, 1), (1, -3, 7, 3), (2, -1, 9, 3), (1, 1, 10, 4)]:
    expr = sp.expand((a_ * x + b_ / x) ** n_)
    cf = expr.coeff(x, kp if (n_ - kp) % 2 == 0 else kp - 1)
    pw = kp if (n_ - kp) % 2 == 0 else kp - 1
    r_ = (n_ - pw) // 2
    bt = f"{b_}/x" if b_ > 0 else f"{abs(b_)}/x"
    q = f"The coefficient of x{'' if pw == 1 else '^' + str(pw)} in the expansion of ({a_ if a_ != 1 else ''}x {'+' if b_ > 0 else '−'} {bt})^{n_} is"
    if cf == 0: continue
    if abs(cf) > 5000 or kp == 4:
        NUM(BT, "t", q, cf, f"Tᵣ₊₁ = ⁿCᵣ (ax)ⁿ⁻ʳ (b/x)ʳ with n − 2r = {pw} → r = {r_}.")
    else:
        QS(BT, "t", q, cf, [C(n_, r_), abs(cf) if cf < 0 else -cf, C(n_, r_ + 1) * a_ ** (n_ - r_ - 1) * b_ ** (r_ + 1)], f"Tᵣ₊₁ = ⁿCᵣ (ax)ⁿ⁻ʳ (b/x)ʳ with n − 2r = {pw} → r = {r_}.")
for (n_,) in [(8,), (10,), (12,), (9,)]:
    s_ = sum(C(n_, r) ** 2 for r in range(n_ + 1)); V(s_, C(2 * n_, n_))
    NUM(BT, "m" if n_ < 10 else "t", f"The value of ΣᵣC(n, r)² for n = {n_} (r = 0 to n) equals", s_, "Vandermonde: Σ (ⁿCᵣ)² = ²ⁿCₙ.")
for n_ in (7, 9, 11):
    V(sum(r * C(n_, r) for r in range(n_ + 1)), n_ * 2 ** (n_ - 1))
    QS(BT, "t", f"Σ r·⁽{n_}⁾Cᵣ for r = 0 to {n_} equals", n_ * 2 ** (n_ - 1), [2 ** n_, n_ * 2 ** n_, (n_ - 1) * 2 ** (n_ - 1)], "Σ r ⁿCᵣ = n·2ⁿ⁻¹.")

# ── Sequences and series ──
for (a_, d_, n_) in [(3, 4, 20), (-5, 3, 15), (7, -2, 12), (2, 5, 25), (10, -3, 18)]:
    Sn = sp.Rational(n_, 2) * (2 * a_ + (n_ - 1) * d_)
    QS(SS, "m", f"Sum of the first {n_} terms of the AP with first term {a_} and common difference {d_} is", Sn,
       [Rt(n_, 2) * (2 * a_ + n_ * d_), Rt(n_, 2) * (a_ + (n_ - 1) * d_), n_ * (a_ + (n_ - 1) * d_)], "Sₙ = (n/2)[2a + (n − 1)d].")
for n_ in (10, 15, 20, 12):
    v = sum(k_ * (k_ + 1) for k_ in range(1, n_ + 1)); V(v, n_ * (n_ + 1) * (n_ + 2) / 3)
    NUM(SS, "t", f"The sum 1·2 + 2·3 + 3·4 + … up to {n_} terms equals", v, "Σk(k + 1) = n(n + 1)(n + 2)/3.")
for (a_, r_) in [(Rt(3), Rt(1, 3)), (Rt(8), Rt(-1, 2)), (Rt(5), Rt(2, 5)), (Rt(12), Rt(-1, 3))]:
    s_ = a_ / (1 - r_)
    QS(SS, "m", f"Sum to infinity of the GP with first term {S(a_)} and common ratio {S(r_)} is", s_, [a_ / (1 + r_), a_ * (1 - r_), a_ / r_], "a/(1 − r), |r| < 1.")
for n_ in (5, 6, 8):
    v = sum(Rt(1, k_ * (k_ + 1)) for k_ in range(1, n_ + 1))
    QS(SS, "t", f"1/(1·2) + 1/(2·3) + … + 1/({n_}·{n_ + 1}) equals", v, [Rt(1, n_ + 1), Rt(n_ - 1, n_), Rt(n_ + 1, n_ + 2)], "Telescoping 1/k − 1/(k + 1).")

# ── Matrices and determinants ──
mats = [Mx([[1, 2, 0], [3, -1, 4], [2, 1, 1]]), Mx([[2, 1, 3], [0, 1, -1], [1, 2, 2]]), Mx([[1, -1, 2], [2, 3, 1], [-1, 1, 4]]),
        Mx([[3, 0, 1], [1, 2, -1], [2, 1, 1]]), Mx([[2, -1, 1], [1, 3, 2], [0, 1, 2]])]
for M_ in mats:
    dd = M_.det()
    rows = "; ".join(", ".join(str(v).replace("-", "−") for v in M_.row(i)) for i in range(3))
    NUM(MD, "t", f"For A = [{rows}] (rows), |adj A| equals", (M_.adjugate()).det(), f"|A| = {dd}; |adj A| = |A|² for a 3 × 3 matrix.")
    QS(MD, "t", f"For A = [{rows}] (rows), |2A| equals", (2 * M_).det(), [2 * dd, 4 * dd, dd ** 2], "|kA| = k³|A| for order 3.")
for d_ in (2, 3, -2, 5):
    NUM(MD, "t", f"If A is a 3 × 3 matrix with |A| = {d_}, then |adj(adj A)| equals", d_ ** 4, "|adj(adj A)| = |A|^{(n−1)²} = |A|⁴.")

# ── Permutations and combinations ──
for w_ in ["BANANA", "COMMITTEE", "ALGEBRA", "PARALLEL", "STATISTICS"]:
    from collections import Counter
    cnt = Counter(w_)
    tot = math.factorial(len(w_))
    for v in cnt.values(): tot //= math.factorial(v)
    NUM(PC, "t", f"The number of distinct arrangements of the letters of the word {w_} is", tot, "n!/(p!q!…) for repeated letters.")
for (m_, w_, s_, minw) in [(6, 4, 4, 2), (7, 5, 5, 3), (5, 5, 4, 1), (8, 4, 5, 2)]:
    v = sum(C(w_, j) * C(m_, s_ - j) for j in range(minw, min(w_, s_) + 1))
    QS(PC, "t", f"A committee of {s_} is chosen from {m_} men and {w_} women. The number of ways with at least {minw} women is", v,
       [C(w_, minw) * C(m_ + w_ - minw, s_ - minw), C(m_ + w_, s_), v - C(w_, minw) * C(m_, s_ - minw)], "Add the disjoint cases j = minimum, …; the 'choose minimum first' count over-counts.")
for N_ in (540, 720, 1800, 1260, 2520):
    NUM(PC, "t", f"The number of positive divisors of {N_} is", sp.divisor_count(N_), "Write N = ∏pᵃ and multiply (a + 1).")
for n_ in (6, 8, 10, 12):
    QS(PC, "m", f"The number of diagonals of a convex polygon with {n_} sides is", C(n_, 2) - n_, [C(n_, 2), n_ * (n_ - 3), C(n_, 3)], "ⁿC₂ − n.")

# ── Limits / derivatives / integrals families ──
for (a_, b_) in [(2, 3), (3, 5), (4, 7), (5, 2)]:
    V(sp.limit((1 + a_ * x) ** (Rt(b_) / x), x, 0), sp.exp(a_ * b_))
    Q(LCD, "t", f"lim_{{x→0}} (1 + {a_}x)^{{{b_}/x}} equals", f"e^{a_ * b_}", [f"e^{{{a_}/{b_}}}" if a_ != b_ else "e", f"e^{a_ + b_}", f"{a_ * b_}"], "1^∞: e^{lim (ax)(b/x)}.")
for (a_, b_) in [(3, 2), (5, 3), (4, 1), (7, 4)]:
    v = sp.limit((sp.sin(a_ * x) - sp.sin(b_ * x)) / x, x, 0); V(v, a_ - b_)
    v2 = sp.limit((sp.cos(b_ * x) - sp.cos(a_ * x)) / x ** 2, x, 0)
    QS(LCD, "t", f"lim_{{x→0}} (cos {b_}x − cos {a_}x)/x² equals", v2, [Rt(a_ ** 2 - b_ ** 2), Rt(a_ - b_, 2), Rt(b_ ** 2 - a_ ** 2, 2)], "1 − cos kx ≈ k²x²/2.")
for cs in [[1, -6, 9, 1], [2, -3, -12, 5], [1, -3, 0, 4], [-1, 3, 9, -2], [1, 0, -27, 10]]:
    f = sum(c * x ** (3 - i) for i, c in enumerate(cs))
    crit = sorted(sp.solve(sp.diff(f, x), x))
    vals = [f.subs(x, c) for c in crit]
    QS(AD, "t", f"The difference between the local maximum and local minimum values of f(x) = {poly(cs)} is", abs(vals[0] - vals[1]),
       [abs(crit[0] - crit[1]), vals[0] + vals[1], abs(vals[0])], "Evaluate f at both critical points from f′(x) = 0.")
for (cs, x0) in [([1, -2, 3], 2), ([2, 1, -5], 1), ([1, 0, -4, 1], 1), ([1, -1, 0, 2], 2)]:
    f = sum(c * x ** (len(cs) - 1 - i) for i, c in enumerate(cs)); m_ = sp.diff(f, x).subs(x, x0); y0 = f.subs(x, x0)
    NUM(AD, "t", f"The tangent to y = {poly(cs)} at x = {x0} meets the y-axis at y =", y0 - m_ * x0, "y-intercept = y₀ − m x₀ with m = f′(x₀).")
for k_ in (2, 3, 4, 6):
    QS(AI, "t", f"Area bounded by y = x² and y = {k_}x is", Rt(k_ ** 3, 6), [Rt(k_ ** 3, 3), Rt(k_ ** 2, 2), Rt(k_ ** 3, 2)], "∫₀ᵏ (kx − x²) dx = k³/6.")
    V(sp.integrate(k_ * x - x ** 2, (x, 0, k_)), Rt(k_ ** 3, 6))
for (a_, b_) in [(1, 1), (1, 2), (2, 1), (3, 1)]:
    V(sp.integrate(2 * sq(a_ * x) - x ** 2 / (4 * b_), (x, 0, 4 * sp.cbrt(a_ * b_ ** 2))), Rt(16 * a_ * b_, 3))
    QS(AI, "t", f"Area enclosed by y² = {4 * a_}x and x² = {4 * b_}y is", Rt(16 * a_ * b_, 3), [Rt(8 * a_ * b_, 3), Rt(32 * a_ * b_, 3), 16 * a_ * b_], "Standard result 16ab/3.")
for (m_, n_) in [(2, 3), (3, 2), (1, 4), (4, 1), (2, 5)]:
    v = sp.integrate(x ** m_ * (1 - x) ** n_, (x, 0, 1))
    QS(DI, "t", f"∫₀¹ x^{m_}(1 − x)^{n_} dx equals", v, [Rt(1, (m_ + 1) * (n_ + 1)), Rt(1, m_ + n_ + 1), v * (m_ + n_ + 1)], "Beta-type integral: m! n!/(m + n + 1)!.")
for k_ in (2, 3, 4):
    v = sp.integrate(x * sp.exp(-k_ * x), (x, 0, sp.oo))
    QS(DI, "t", f"∫₀^∞ x e^{{−{k_}x}} dx equals", v, [Rt(1, k_), Rt(2, k_ ** 2), Rt(1, k_ ** 3)], "By parts: 1/k².")
for (p_, q_, y0, x1) in [(2, 4, 0, sp.log(2)), (1, 3, 1, sp.log(2)), (3, 6, 0, sp.log(3)), (4, 8, 1, sp.log(2))]:
    f = sp.Function("f"); sol = sp.dsolve(sp.Eq(f(x).diff(x) + p_ * f(x), q_), f(x), ics={f(0): y0}).rhs
    QS(DE, "t", f"If dy/dx + {p_}y = {q_} and y(0) = {y0}, then y(ln {int(sp.exp(x1))}) equals", sol.subs(x, x1),
       [Rt(q_, p_), (Rt(q_, p_) - y0) * sp.exp(-p_ * x1) + y0, Rt(q_, p_) * (1 + sp.exp(-p_ * x1))], "y = q/p + (y₀ − q/p)e^{−px}.")

# ── Geometry families ──
for pts in [((0, 0), (6, 0), (0, 8)), ((1, 1), (7, 1), (1, 9)), ((2, 3), (5, 7), (8, 3)), ((-1, 0), (3, 0), (1, 4))]:
    (x1, y1), (x2, y2), (x3, y3) = pts
    g_, f_, c_ = sp.symbols("g f c")
    sol = sp.solve([x_ ** 2 + y_ ** 2 + 2 * g_ * x_ + 2 * f_ * y_ + c_ for x_, y_ in pts], [g_, f_, c_])
    r_ = sq(sol[g_] ** 2 + sol[f_] ** 2 - sol[c_])
    QS(CI, "t", f"The radius of the circle through ({x1}, {y1}), ({x2}, {y2}) and ({x3}, {y3}) is", r_, [r_ ** 2, 2 * r_, sq(sol[g_] ** 2 + sol[f_] ** 2)], "Solve for g, f, c then r = √(g² + f² − c).")
for (A1, A2) in [((1, 2, 2), (2, -1, 2)), ((2, 1, 2), (1, 2, 2)), ((1, 1, 1), (1, -1, 1)), ((3, 4, 0), (0, 4, 3)), ((6, 2, 3), (2, -1, 2))]:
    cs_ = Rt(abs(Mx(A1).dot(Mx(A2)))) / (Mx(A1).norm() * Mx(A2).norm())
    QS(TD, "t", f"The cosine of the acute angle between the planes {A1[0]}x {sgn(A1[1], 'y')} {sgn(A1[2], 'z')} = 5 and {A2[0]}x {sgn(A2[1], 'y')} {sgn(A2[2], 'z')} = 7 is".replace("  ", " "), cs_,
       [Rt(abs(Mx(A1).dot(Mx(A2)))), sq(1 - cs_ ** 2), cs_ * 2 if cs_ * 2 <= 1 else cs_ / 2], "|n₁·n₂|/(|n₁||n₂|).")
for (a2, e_) in [(25, Rt(3, 5)), (36, Rt(1, 2)), (16, Rt(3, 4)), (100, Rt(4, 5))]:
    b2 = a2 * (1 - e_ ** 2)
    QS(CS, "t", f"An ellipse has semi-major axis {sq(a2)} and eccentricity {S(e_)}. The distance between its foci is", 2 * sq(a2) * e_, [sq(a2) * e_, 2 * sq(a2) / e_, 2 * sq(b2)], "2ae.")
    QS(CS, "t", f"An ellipse has semi-major axis {sq(a2)} and eccentricity {S(e_)}. The length of its latus rectum is", 2 * b2 / sq(a2), [b2 / sq(a2), 2 * sq(b2), 2 * b2 / a2], "2b²/a with b² = a²(1 − e²).")
for (P1, P2, r1, r2) in [((1, 2), (7, 10), 2, 3), ((-3, 4), (5, -2), 1, 3), ((2, -1), (8, 7), 3, 1), ((0, 5), (9, -1), 1, 2)]:
    Pt = ((r2 * P1[0] + r1 * P2[0]) / Rt(r1 + r2), (r2 * P1[1] + r1 * P2[1]) / Rt(r1 + r2))
    Q(SL, "m", f"The point dividing the join of ({P1[0]}, {P1[1]}) and ({P2[0]}, {P2[1]}) internally in the ratio {r1} : {r2} is", f"({S(Pt[0])}, {S(Pt[1])})",
      [f"({S((r1 * P1[0] + r2 * P2[0]) / Rt(r1 + r2))}, {S((r1 * P1[1] + r2 * P2[1]) / Rt(r1 + r2))})", f"({S(Rt(P1[0] + P2[0], 2))}, {S(Rt(P1[1] + P2[1], 2))})",
       f"({S((r2 * P1[0] - r1 * P2[0]) / Rt(r2 - r1) if r2 != r1 else 0)}, {S((r2 * P1[1] - r1 * P2[1]) / Rt(r2 - r1) if r2 != r1 else 0)})"], "(mx₂ + nx₁)/(m + n).")
for (A, B) in [((2, 3, 1), (1, -1, 2)), ((1, 2, -1), (3, 0, 2)), ((4, -1, 2), (1, 1, 1)), ((2, 2, 1), (1, -2, 2))]:
    v = Mx(A).dot(Mx(B))
    NUM(VA, "m" if v >= 0 else "t", f"If a = ({A[0]}, {A[1]}, {A[2]}) and b = ({B[0]}, {B[1]}, {B[2]}), then (a + b)·(a − b) equals", Mx(A).norm() ** 2 - Mx(B).norm() ** 2, "|a|² − |b|².")

# ── Trig and probability families ──
for (sa, cb) in [(Rt(3, 5), Rt(5, 13)), (Rt(4, 5), Rt(12, 13)), (Rt(8, 17), Rt(3, 5)), (Rt(5, 13), Rt(4, 5))]:
    ca, sb = sq(1 - sa ** 2), sq(1 - cb ** 2)
    QS(TR, "t", f"If sin A = {S(sa)} and cos B = {S(cb)}, with A and B acute, then sin(A + B) equals", sa * cb + ca * sb, [sa * cb - ca * sb, sa * sb + ca * cb, ca * cb - sa * sb], "sin A cos B + cos A sin B.")
for (r_, b_, n_) in [(3, 5, 2), (4, 4, 3), (5, 3, 2), (6, 4, 3)]:
    v = Rt(C(r_, n_) + C(b_, n_), C(r_ + b_, n_))
    QS(PR, "t", f"A bag has {r_} red and {b_} blue balls. {n_} balls are drawn at random. The probability that all are of the same colour is", v,
       [Rt(C(r_, n_), C(r_ + b_, n_)), Rt(r_ ** n_ + b_ ** n_, (r_ + b_) ** n_), 1 - v], "(ʳCₙ + ᵇCₙ)/ᵗᵒᵗCₙ without replacement.")
for (n_, p_) in [(10, Rt(1, 2)), (12, Rt(1, 3)), (20, Rt(1, 4)), (9, Rt(2, 3))]:
    QS(PR, "m", f"For a binomial variable with n = {n_} and p = {S(p_)}, the variance is", n_ * p_ * (1 - p_), [n_ * p_, n_ * p_ ** 2, sq(n_ * p_ * (1 - p_))], "npq.")
