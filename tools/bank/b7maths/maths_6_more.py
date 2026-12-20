# JEE Main Mathematics batch 7 — second set of computed families (thin chapters first). Keys from sympy.
x, y, t = sp.symbols("x y t", real=True)
Rt, sq, pi, E, Mx, C = sp.Rational, sp.sqrt, sp.pi, sp.E, sp.Matrix, sp.binomial
sin, cos, tan, log, exp, atan = sp.sin, sp.cos, sp.tan, sp.log, sp.exp, sp.atan
CQ, MD, PC, BT, SS, SR = ("Complex Numbers and Quadratic Equations", "Matrices and Determinants", "Permutations and Combinations",
                          "Binomial Theorem", "Sequences and Series", "Sets, Relations and Functions")
LCD, DF, AD, II, DI, AI, DE = ("Limits, Continuity and Differentiability", "Differentiation", "Application of Derivatives",
                               "Indefinite Integrals", "Definite Integrals", "Application of Integrals", "Differential Equations")
SL, CI, CS, VA, TD = "Straight Lines", "Circles", "Conic Sections", "Vector Algebra", "Three Dimensional Geometry"
TR, IT, STT, PR = "Trigonometric Functions and Equations", "Inverse Trigonometric Functions", "Statistics", "Probability"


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
        if r == E: return ("" if cf == 1 else str(cf)) + "e"
        raise ValueError(f"S cannot format {e}")
    return ("−" if neg else "") + part(num) + ("" if den == 1 else "/" + part(den))


def QS(ch, d, q, val, wrongs, expl):
    w, seen = [], {S(val)}
    for c in list(wrongs) + [val + 1, val - 1, 2 * val, val + 2, 3]:
        try:
            s_ = S(c)
        except (ValueError, TypeError, AttributeError):
            continue
        if s_ not in seen: seen.add(s_); w.append(s_)
        if len(w) == 3: break
    Q(ch, d, q, S(val), w, expl)


def sg(v, sym=""):
    if v == 0: return ""
    return ("+ " if v > 0 else "− ") + (str(abs(v)) if (abs(v) != 1 or not sym) else "") + sym


# ── Application of integrals ──
for (a_, b_) in [(1, 4), (2, 3), (-1, 3), (0, 6), (1, 5)]:
    f = (x - a_) * (b_ - x)
    QS(AI, "t", f"Area bounded by the curve y = (x {sg(-a_)})({b_} − x) and the x-axis is".replace("(x )", "x").replace("y = (x )", "y = x"), sp.integrate(f, (x, a_, b_)),
       [Rt((b_ - a_) ** 3, 3), Rt((b_ - a_) ** 2, 2), Rt((b_ - a_) ** 3, 12)], "∫ₐᵇ (x − a)(b − x) dx = (b − a)³/6.")
for r_ in (2, 3, 4, 5):
    v = sp.integrate(sq(r_ ** 2 - x ** 2), (x, 0, r_)) - Rt(r_ ** 2, 2); V(v, Rt(r_ ** 2, 4) * (pi - 2))
    cf = lambda q: "" if q == 1 else (f"({S(q)})" if "/" in S(q) else S(q))
    Q(AI, "t", f"Area of the smaller region cut from the circle x² + y² = {r_ ** 2} by the line x + y = {r_} is", f"{cf(Rt(r_ ** 2, 4))}(π − 2)",
      [f"{cf(Rt(r_ ** 2, 4))}π", f"{cf(Rt(r_ ** 2, 2))}(π − 2)", S(Rt(r_ ** 2, 2))], "Quarter disc minus right triangle: r²(π − 2)/4.")
for k_ in (1, 2, 3):
    v = sp.integrate(sq(x), (x, 0, k_ ** 2)) - sp.integrate(x / k_, (x, 0, k_ ** 2))
    QS(AI, "t", f"Area enclosed by y = √x and y = x/{k_}".replace("x/1", "x"), v, [Rt(k_ ** 3, 3), Rt(k_ ** 3, 2), Rt(2 * k_ ** 3, 3)], "Meet at x = k²: ∫(√x − x/k) dx = k³/6.")
for (a_, b_) in [(2, 1), (3, 2), (4, 3), (5, 2)]:
    QS(AI, "t", f"Area of the region bounded by the ellipse x²/{a_ ** 2} + y²/{b_ ** 2} = 1 in the first quadrant is", pi * a_ * b_ / 4, [pi * a_ * b_, pi * a_ * b_ / 2, Rt(a_ * b_, 2)], "πab/4.")
V(sp.integrate(sp.Abs(sin(x)), (x, 0, 2 * pi)), 4)
Q(AI, "m", "Area bounded by y = sin x and the x-axis between x = 0 and x = 2π is", "4", ["0", "2", "2π"], "Area takes |sin x|; the signed integral 0 is the trap.")
V(sp.integrate(exp(x) - 1 - x, (x, 0, 1)), E - Rt(5, 2))
Q(AI, "t", "Area between y = eˣ and y = 1 + x from x = 0 to x = 1 is", "e − 5/2", ["e − 3/2", "e − 2", "5/2 − e"], "eˣ ≥ 1 + x; ∫(eˣ − 1 − x) dx.")
V(sp.integrate(log(x), (x, 1, E)) , 1); V(E * 1 - 1, E - 1)
Q(AI, "t", "Area bounded by y = ln x, the y-axis, y = 0 and y = 1 is", "e − 1", ["1", "e", "e + 1"], "∫₀¹ eʸ dy.")
V(sp.integrate(exp(y), (y, 0, 1)), E - 1)
NUM(AI, "t", "The area bounded by y = |x − 2|, x = 0, x = 4 and the x-axis is", sp.integrate(sp.Abs(x - 2), (x, 0, 4)), "Two triangles of area 2 each.")
NUM(AI, "t", "The area enclosed by |x| + |y| = 3 is", 18, "Square with diagonals 6: d²/2.")

# ── Inverse trigonometric functions ──
for (p_, q_) in [(1, 2), (2, 3), (1, 4), (3, 5)]:
    s_ = atan(Rt(p_, q_)) + atan(Rt(q_ - p_, q_ + p_))
    V(s_, pi / 4)
for (a_, b_) in [(3, 4), (5, 12), (8, 15), (7, 24)]:
    h = sq(a_ ** 2 + b_ ** 2)
    QS(IT, "t", f"The value of cos(tan⁻¹({a_}/{b_})) is", b_ / h, [a_ / h, Rt(b_, a_), h / b_], f"Right triangle with sides {a_}, {b_}, {h}.")
    QS(IT, "t", f"The value of sin(2 tan⁻¹({a_}/{b_})) is", 2 * a_ * b_ / h ** 2, [2 * a_ / h, Rt(2 * a_, b_), (b_ ** 2 - a_ ** 2) / h ** 2], "sin 2θ = 2tan θ/(1 + tan²θ).")
for v_ in (Rt(1, 2), Rt(1, 3), Rt(2, 3), Rt(1, 5)):
    V(sp.simplify(tan(2 * atan(v_))), 2 * v_ / (1 - v_ ** 2))
    QS(IT, "t", f"tan(2 tan⁻¹({S(v_)})) equals", 2 * v_ / (1 - v_ ** 2), [2 * v_, 2 * v_ / (1 + v_ ** 2), (1 - v_ ** 2) / (2 * v_)], "tan 2θ = 2t/(1 − t²).")
Q(IT, "t", "If tan⁻¹x + tan⁻¹y + tan⁻¹z = π, then", "x + y + z = xyz", ["xy + yz + zx = 1", "x + y + z = 0", "xyz = 1"], "Numerator of tan(sum) is x + y + z − xyz = 0.")
Q(IT, "t", "If 3 sin⁻¹(2x/(1 + x²)) − 4 cos⁻¹((1 − x²)/(1 + x²)) + 2 tan⁻¹(2x/(1 − x²)) = π/3 for 0 < x < 1, then x equals", "1/√3", ["√3", "1", "1/3"], "All three reduce to 2 tan⁻¹x: 6θ − 8θ + 4θ = π/3 → θ = π/6.")
V(tan(pi / 6), 1 / sq(3))
Q(IT, "t", "The principal value of sin⁻¹(sin(2π/3)) + cos⁻¹(cos(4π/3)) is", "π", ["2π", "4π/3", "π/3"], "π/3 + 2π/3.")
V(sp.asin(sin(2 * pi / 3)) + sp.acos(cos(4 * pi / 3)), pi)

# ── Binomial ──
for (n_, r_) in [(10, 3), (12, 4), (15, 5), (9, 2)]:
    v = C(n_, r_) + C(n_, r_ + 1); V(v, C(n_ + 1, r_ + 1))
    QS(BT, "m", f"ⁿCᵣ + ⁿCᵣ₊₁ with n = {n_}, r = {r_} equals", v, [C(n_, r_ + 1) * 2, C(n_ + 1, r_), C(n_ + 2, r_ + 1)], "Pascal: ⁿ⁺¹Cᵣ₊₁.")
for n_ in (6, 7, 8, 10):
    mt = sp.expand((1 + x) ** (2 * n_)).coeff(x, n_)
    NUM(BT, "t", f"The coefficient of the middle term in the expansion of (1 + x)^{2 * n_} is", mt, f"Term T_{{n+1}} with coefficient ²ⁿCₙ.")
for (n_, m_) in [(5, 7), (6, 4), (8, 3)]:
    v = sum(C(n_, r) for r in range(0, n_ + 1, 2))
    QS(BT, "t", f"Sum of the coefficients of the even powers of x in (1 + x)^{n_} is", v, [2 ** n_, 2 ** (n_ + 1), 2 ** (n_ - 2)], "Half of 2ⁿ.")
for (b_, e_, m_) in [(2, 100, 7), (3, 50, 8), (7, 41, 48), (5, 99, 13), (9, 51, 8)]:
    NUM(BT, "t", f"The remainder when {b_}^{e_} is divided by {m_} is", pow(b_, e_, m_), "Write the base as (multiple ± 1) and expand.")

# ── Circles ──
for (h, k_, r_, a_, b_, c_) in [(1, 2, 5, 3, 4, 4), (0, 0, 5, 1, 1, -2), (2, -1, 3, 4, -3, 4), (-1, 3, 4, 1, -1, 0)]:
    p = sp.Abs(a_ * h + b_ * k_ + c_) / sq(a_ ** 2 + b_ ** 2)
    if p >= r_: continue
    ch = 2 * sq(r_ ** 2 - p ** 2)
    QS(CI, "t", f"Length of the chord intercepted by the circle (x {sg(-h)})² + (y {sg(-k_)})² = {r_ ** 2} on the line {a_}x {sg(b_, 'y')} {sg(c_)} = 0 is".replace("(x )²", "x²").replace("(y )²", "y²").replace("  ", " ").replace(" = 0", " = 0"),
       ch, [sq(r_ ** 2 - p ** 2), 2 * sq(r_ ** 2 + p ** 2), 2 * (r_ - p)], "2√(r² − p²), p = distance of centre from the line.")
for (r1, r2, d_) in [(3, 4, 5), (5, 12, 13), (6, 8, 10), (8, 15, 17)]:
    QS(CI, "t", f"Two circles of radii {r1} and {r2} have centres {d_} apart. The length of their common chord is", Rt(2 * r1 * r2, d_), [Rt(r1 * r2, d_), Rt(2 * r1 * r2, r1 + r2), sq(r1 ** 2 + r2 ** 2)], "Here r₁² + r₂² = d²: the circles are orthogonal and the half-chord is r₁r₂/d.")
for (g_, f_, c_, px, py) in [(-2, -3, 4, 6, 7), (1, -2, -4, 4, 3), (-3, 1, 1, 0, 5)]:
    pw = px ** 2 + py ** 2 + 2 * g_ * px + 2 * f_ * py + c_
    NUM(CI, "t", f"The power of the point ({px}, {py}) with respect to x² + y² {sg(2 * g_, 'x')} {sg(2 * f_, 'y')} {sg(c_)} = 0 is", pw, "S₁ = x₁² + y₁² + 2gx₁ + 2fy₁ + c.")
Q(CI, "t", "The equation of the circle concentric with x² + y² − 4x + 6y − 3 = 0 and of double its area is", "x² + y² − 4x + 6y − 19 = 0", ["x² + y² − 4x + 6y − 35 = 0", "x² + y² − 4x + 6y − 13 = 0", "x² + y² − 8x + 12y − 3 = 0"], "r² = 16 → 32 = 4 + 9 − c.")
Q(CI, "t", "The locus of the centre of a circle that touches the x-axis and passes through (0, 2) is", "x² = 4(y − 1)", ["y² = 4(x − 1)", "x² = 4y", "x² + y² = 4"], "√(h² + (k − 2)²) = |k|.")
Q(CI, "t", "The radical axis of x² + y² − 4x − 2y + 1 = 0 and x² + y² + 2x + 4y − 3 = 0 is", "3x + 3y − 2 = 0", ["x + y = 0", "6x + 6y + 4 = 0", "3x − 3y − 2 = 0"], "S₁ − S₂ = −6x − 6y + 4 = 0.")

# ── Differentiation ──
for (a_, b_) in [(2, 3), (3, 1), (1, 4), (4, 5)]:
    yy = exp(a_ * x) * sin(b_ * x)
    QS(DF, "t", f"If y = e^{{{a_}x}} sin {b_}x, then y″(0) equals".replace("{1x}", "{x}").replace("sin 1x", "sin x"), d_ := sp.diff(yy, x, 2).subs(x, 0),
       [a_ * b_, 2 * a_ * b_ + b_ ** 2, a_ ** 2 - b_ ** 2], "y″ = e^{ax}[(a² − b²)sin bx + 2ab cos bx].")
for (n_,) in [(3,), (4,), (5,)]:
    f = x ** n_ * log(x)
    NUM(DF, "t", f"If y = x^{n_} ln x, then d^{n_ + 1}y/dx^{n_ + 1} at x = 1 equals", sp.diff(f, x, n_ + 1).subs(x, 1), f"Dⁿ⁺¹(xⁿ ln x) = n!/x.")
for (a_,) in [(2,), (3,), (5,)]:
        QS(DF, "t", f"If y = (xˣ)^{a_}, then dy/dx at x = 1 equals", sp.diff((x ** x) ** a_, x).subs(x, 1), [1, a_ + 1, 0], "ln y = a x ln x → y′/y = a(1 + ln x).")
for (A_, B_) in [(2, 3), (3, 4), (5, 12)]:
    xt, yt = A_ * cos(t), B_ * sin(t)
    v = sp.simplify((sp.diff(yt, t) / sp.diff(xt, t)).subs(t, pi / 4))
    QS(DF, "t", f"For x = {A_} cos t, y = {B_} sin t, dy/dx at t = π/4 is", v, [-v, Rt(A_, B_), -Rt(A_, B_)], "dy/dx = −(b/a) cot t.")
    v2 = sp.simplify((sp.diff(sp.diff(yt, t) / sp.diff(xt, t), t) / sp.diff(xt, t)).subs(t, pi / 2))
    QS(DF, "t", f"For x = {A_} cos t, y = {B_} sin t, d²y/dx² at t = π/2 is", v2, [Rt(B_, A_ ** 2), Rt(-B_, A_), Rt(B_, A_)], "d²y/dx² = −b/(a² sin³t).")

# ── Indefinite integrals ──
for (a_,) in [(2,), (3,), (5,), (4,)]:
    F1 = sp.integrate(1 / (x ** 2 + a_ ** 2), x)
    Q(II, "m", f"∫ dx/(x² + {a_ ** 2}) equals", f"(1/{a_}) tan⁻¹(x/{a_}) + C", [f"tan⁻¹(x/{a_}) + C", f"{a_} tan⁻¹(x/{a_}) + C", f"(1/{a_}) tan⁻¹({a_}x) + C"], "(1/a) tan⁻¹(x/a).")
    V(sp.simplify(sp.diff(atan(x / a_) / a_, x) - 1 / (x ** 2 + a_ ** 2)), 0)
for (a_, b_) in [(1, 2), (2, 3), (1, 3), (3, 5)]:
    F_ = log(sp.Abs((x - b_) / (x - a_))) / (b_ - a_)
    V(sp.simplify(sp.diff(log((x - b_) / (x - a_)) / (b_ - a_), x) - 1 / ((x - a_) * (x - b_))), 0)
    Q(II, "t", f"∫ dx/((x − {a_})(x − {b_})) equals", f"(1/{b_ - a_}) ln|(x − {b_})/(x − {a_})| + C".replace("(1/1) ", ""),
      [f"(1/{b_ - a_}) ln|(x − {a_})/(x − {b_})| + C".replace("(1/1) ", ""), f"ln|(x − {a_})(x − {b_})| + C", f"(1/{a_ + b_}) ln|(x − {b_})/(x − {a_})| + C"], "Partial fractions.")
for (k_,) in [(2,), (3,), (4,)]:
    V(sp.simplify(sp.diff(exp(k_ * x) * (k_ * sin(x) - cos(x)) / (k_ ** 2 + 1), x) - exp(k_ * x) * sin(x)), 0)
    Q(II, "t", f"∫ e^{{{k_}x}} sin x dx equals", f"e^{{{k_}x}}({k_} sin x − cos x)/{k_ ** 2 + 1} + C",
      [f"e^{{{k_}x}}({k_} sin x + cos x)/{k_ ** 2 + 1} + C", f"e^{{{k_}x}}(sin x − {k_} cos x)/{k_ ** 2 + 1} + C", f"e^{{{k_}x}}({k_} sin x − cos x)/{k_ ** 2 - 1} + C"], "Standard e^{ax} sin bx result.")
V(sp.simplify(sp.diff(x * atan(x) - log(1 + x ** 2) / 2, x) - atan(x)), 0)
Q(II, "t", "∫ tan⁻¹x dx equals", "x tan⁻¹x − (1/2) ln(1 + x²) + C", ["x tan⁻¹x + (1/2) ln(1 + x²) + C", "1/(1 + x²) + C", "x tan⁻¹x − ln(1 + x²) + C"], "By parts with 1 as second function.")
V(sp.simplify(sp.diff(sq(x ** 2 + 1) + 0, x) - x / sq(x ** 2 + 1)), 0)
Q(II, "m", "∫ x/√(x² + 1) dx equals", "√(x² + 1) + C", ["2√(x² + 1) + C", "(1/2)√(x² + 1) + C", "ln(x + √(x² + 1)) + C"], "u = x² + 1.")
V(sp.simplify(sp.diff(sp.asinh(x), x) - 1 / sq(x ** 2 + 1)), 0)
Q(II, "t", "∫ dx/√(x² + 1) equals", "ln|x + √(x² + 1)| + C", ["√(x² + 1) + C", "sin⁻¹x + C", "ln|x − √(x² + 1)| + C"], "Standard form.")
V(sp.simplify(sp.diff(tan(x) ** 3 / 3, x) - tan(x) ** 2 / cos(x) ** 2), 0)
Q(II, "t", "∫ tan²x sec²x dx equals", "(tan³x)/3 + C", ["(sec³x)/3 + C", "tan x − x + C", "(tan²x)/2 + C"], "u = tan x.")
V(sp.simplify(sp.diff(-1 / (log(x)), x) - 1 / (x * log(x) ** 2)), 0)
Q(II, "t", "∫ dx/(x (ln x)²) equals", "−1/ln x + C", ["ln(ln x) + C", "1/ln x + C", "(ln x)³/3 + C"], "u = ln x.")

# ── Differential equations ──
for (k_, T_) in [(2, 3), (3, 2), (2, 5)]:
    QS(DE, "t", f"A quantity grows as dN/dt = kN and becomes {k_} times its initial value in {T_} h. Time to become {k_ ** 3} times is", 3 * T_, [k_ ** 2 * T_, k_ ** 3 * T_, 2 * T_], "N = N₀ k^{t/T}.")
for (a_,) in [(1,), (2,), (3,)]:
    f = sp.Function("f"); sol = sp.dsolve(sp.Eq(f(x).diff(x), (1 + f(x) ** 2) * a_), f(x))
    Q(DE, "t", f"The general solution of dy/dx = {a_ if a_ > 1 else ''}(1 + y²) is".replace("= (", "= (") , f"tan⁻¹y = {a_ if a_ > 1 else ''}x + C", [f"y = tan({a_ if a_ > 1 else ''}x) only", f"tan⁻¹y = x/{a_} + C" if a_ > 1 else "y = x + x³/3 + C", f"ln(1 + y²) = {a_ if a_ > 1 else ''}x + C"], "Separate variables.")
for (p_, x0, y0) in [(1, 1, 2), (2, 1, 3), (3, 1, 1)]:
    f = sp.Function("f"); sol = sp.dsolve(sp.Eq(x * f(x).diff(x) + p_ * f(x), x ** 2), f(x), ics={f(x0): y0}).rhs
    QS(DE, "t", f"If x dy/dx + {p_ if p_ > 1 else ''}y = x² and y(1) = {y0}, then y(2) equals".replace("+ y", "+ y"), sol.subs(x, 2),
       [sol.subs(x, 2) * 2, Rt(8, p_ + 2), sol.subs(x, 2) + Rt(1, 2)], f"Integrating factor x^{p_}.")
Q(DE, "t", "The order of the differential equation of all parabolas with axis parallel to the y-axis is", "3", ["2", "1", "4"], "y = ax² + bx + c has three constants.")
Q(DE, "t", "The differential equation of the family y = A cos 2x + B sin 2x is", "y″ + 4y = 0", ["y″ − 4y = 0", "y″ + 2y = 0", "y′ + 4y = 0"], "Differentiate twice.")
V(sp.simplify(sp.diff(cos(2 * x), x, 2) + 4 * cos(2 * x)), 0)
Q(DE, "t", "The curve whose subnormal is constant (= a) at every point is", "a parabola", ["a circle", "an ellipse", "a straight line"], "y dy/dx = a → y² = 2ax + C.")
Q(DE, "t", "The integrating factor of (1 + x²) dy/dx + 2xy = 4x² is", "1 + x²", ["e^{x²}", "2x", "1/(1 + x²)"], "P = 2x/(1 + x²): e^{∫P} = 1 + x².")

# ── 3D geometry ──
for (P, Q_, R_) in [((1, 0, 0), (0, 1, 0), (0, 0, 1)), ((2, 0, 0), (0, 3, 0), (0, 0, 6)), ((1, 1, 0), (0, 1, 1), (1, 0, 1)), ((1, 2, 3), (2, 3, 1), (3, 1, 2))]:
    n = (Mx(Q_) - Mx(P)).cross(Mx(R_) - Mx(P))
    QS(TD, "t", f"Area of the triangle with vertices ({P[0]}, {P[1]}, {P[2]}), ({Q_[0]}, {Q_[1]}, {Q_[2]}), ({R_[0]}, {R_[1]}, {R_[2]}) is", n.norm() / 2, [n.norm(), n.norm() ** 2 / 2, n.norm() / 4], "½|AB × AC|.")
for (A, B) in [((1, 2, 3), (4, 6, 15)), ((2, -1, 4), (5, 3, 4)), ((0, 0, 0), (2, 3, 6)), ((-1, 2, 1), (1, 4, 2))]:
    dd = (Mx(B) - Mx(A)).norm()
    QS(TD, "m", f"Distance between ({A[0]}, {A[1]}, {A[2]}) and ({B[0]}, {B[1]}, {B[2]}) is", dd, [dd ** 2, sum(abs(b - a) for a, b in zip(A, B)), dd / 2], "√(Σ(Δx)²).")
for (dr) in [(1, 2, 2), (2, 3, 6), (1, -4, 8), (4, 4, 7)]:
    nn = Mx(dr).norm()
    Q(TD, "m", f"The direction cosines of the line with direction ratios {dr[0]}, {dr[1]}, {dr[2]} are", f"({S(dr[0] / nn)}, {S(dr[1] / nn)}, {S(dr[2] / nn)})",
      [f"({dr[0]}, {dr[1]}, {dr[2]})", f"({S(Rt(dr[0], sum(map(abs, dr))))}, {S(Rt(dr[1], sum(map(abs, dr))))}, {S(Rt(dr[2], sum(map(abs, dr))))})", f"({S(dr[0] / nn ** 2)}, {S(dr[1] / nn ** 2)}, {S(dr[2] / nn ** 2)})"], "Divide by √(a² + b² + c²).")
Q(TD, "t", "The plane through (2, 1, −1) perpendicular to the line joining (1, 0, 2) and (3, 4, 1) is", "2x + 4y − z = 9", ["2x + 4y − z = 7", "x + 2y − z = 5", "2x + 4y + z = 7"], "Normal (2, 4, −1): 4 + 4 + 1 = 9.")
Q(TD, "t", "The lines (x − 1)/2 = (y − 2)/3 = (z − 3)/4 and (x − 2)/3 = (y − 4)/4 = (z − 5)/5 are", "skew", ["intersecting", "parallel", "coincident"], "Directions not parallel and [a₂ − a₁, b₁, b₂] = 1 ≠ 0.")
V(Mx([[1, 2, 2], [2, 3, 4], [3, 4, 5]]).det(), 1)
QS(TD, "t", "The distance of the origin from the plane through (1, 1, 1) perpendicular to the vector (2, 2, 1) is", Rt(5, 3), [5, Rt(5, 9), sq(3)], "Plane 2x + 2y + z = 5: 5/3.")

# ── Statistics / probability extras ──
for (n_, m_, s_, wrong_, right_) in [(20, 10, 2, 12, 8), (25, 40, 3, 50, 25), (10, 15, 4, 20, 10), (40, 30, 5, 45, 15)]:
    nm = Rt(n_ * m_ - wrong_ + right_, n_)
    QS(STT, "t", f"The mean of {n_} observations was found to be {m_}. Later it was found that one observation was recorded as {wrong_} instead of {right_}. The correct mean is", nm,
       [Rt(n_ * m_ + wrong_ - right_, n_), m_ - Rt(wrong_ - right_, n_ - 1), m_], "Correct total = old total − wrong + right.")
for (p1, p2) in [(Rt(1, 2), Rt(1, 3)), (Rt(2, 5), Rt(1, 4)), (Rt(3, 4), Rt(2, 3)), (Rt(1, 3), Rt(1, 6))]:
    v = p1 * (1 - p2) + p2 * (1 - p1)
    QS(PR, "t", f"Two independent events have probabilities {S(p1)} and {S(p2)}. The probability that exactly one occurs is", v, [p1 + p2, 1 - p1 * p2, p1 * (1 - p2)], "P(A)P(B′) + P(A′)P(B).")
for (n_,) in [(3,), (4,), (5,)]:
    import itertools
    der = sum(1 for p in itertools.permutations(range(n_)) if all(p[i] != i for i in range(n_)))
    QS(PR, "t", f"{n_} letters are put at random into {n_} addressed envelopes. The probability that no letter goes into its correct envelope is", Rt(der, math.factorial(n_)),
       [Rt(1, math.factorial(n_)), Rt(n_ - 1, n_), 1 - Rt(der, math.factorial(n_))], "Count derangements Dₙ / n!.")
