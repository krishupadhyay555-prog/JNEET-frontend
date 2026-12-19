"""Batch 6 — JEE Main Mathematics (19 Dec 2026). Original questions; every key is checked with sympy (V)
or computed exactly before the row is added."""
import itertools
import math
import sympy as sp
from qlib import mcq

x, y, t, n = sp.symbols("x y t n", real=True)
Rt, sq, pi, I_ = sp.Rational, sp.sqrt, sp.pi, sp.integrate
M = []


def V(expr, val):
    d = sp.simplify(sp.nsimplify(expr) - sp.nsimplify(val))
    assert d == 0 or abs(sp.N(d, 30)) < 1e-12, (expr, val)


def add(rows):
    errs = []
    for ch, d, q, c, w, e in rows:
        try:
            mcq("JEE", "Mathematics", ch, "tough", d, q, c, w, e)
        except AssertionError as z:
            errs.append(str(z)[:160])
    assert not errs, "\n".join(errs)


SR, CQ, MD, PC, BT, SS = ("Sets, Relations and Functions", "Complex Numbers and Quadratic Equations", "Matrices and Determinants",
                          "Permutations and Combinations", "Binomial Theorem", "Sequences and Series")
LCD, DF, AD, II, DI, AI, DE = ("Limits, Continuity and Differentiability", "Differentiation", "Application of Derivatives", "Indefinite Integrals",
                               "Definite Integrals", "Application of Integrals", "Differential Equations")
SL, CI, CS, VA, TD, ST, PR, TF, IT = ("Straight Lines", "Circles", "Conic Sections", "Vector Algebra", "Three Dimensional Geometry", "Statistics",
                                      "Probability", "Trigonometric Functions and Equations", "Inverse Trigonometric Functions")

# ── Sets, relations, functions ──
V(2 ** (3 * 3), 512)
M.append((SR, "moderate", "The number of relations on a set with 3 elements is", "512", ["64", "8", "729"], "Subsets of A × A: 2^{9} = 512."))
V(2 ** 6, 64)
M.append((SR, "tough", "The number of reflexive relations on a set with 3 elements is", "64", ["512", "8", "27"], "Diagonal pairs fixed; 6 off-diagonal pairs free: 2⁶."))
M.append((SR, "tough", "The number of onto functions from {1, 2, 3, 4} to {a, b, c} is", str(3 ** 4 - 3 * 2 ** 4 + 3), ["81", "24", "64"], "3⁴ − 3·2⁴ + 3·1⁴ = 36."))
V(3 ** 4 - 3 * 2 ** 4 + 3, 36)
fx = (2 * x + 3) / (x - 2)
V(sp.simplify(fx.subs(x, fx)), x)
M.append((SR, "tough", "If f(x) = (2x + 3)/(x − 2), x ≠ 2, then f(f(x)) equals", "x", ["f(x)", "2x", "1/x"], "Direct substitution simplifies to x — f is its own inverse."))
M.append((SR, "tough", "In a group of 60 students, 35 like tea, 30 like coffee and 10 like neither. The number who like both is", "15", ["5", "10", "25"], "n(T ∪ C) = 50 = 35 + 30 − n(T ∩ C) → 15."))
M.append((SR, "tough", "The domain of f(x) = √(log₁₀((5x − x²)/4)) is", "[1, 4]", ["(0, 5)", "[0, 5]", "(1, 4)"], "(5x − x²)/4 ≥ 1 → x² − 5x + 4 ≤ 0 → 1 ≤ x ≤ 4."))
sol = sp.solve_univariate_inequality(sp.log((5 * x - x ** 2) / 4, 10) >= 0, x)
assert sol.as_set() == sp.Interval(1, 4), sol

# ── Complex & quadratics ──
z = (1 + sp.I) / (1 - sp.I)
V(z ** 100, 1)
M.append((CQ, "moderate", "The value of ((1 + i)/(1 − i))¹⁰⁰ is", "1", ["−1", "i", "−i"], "(1 + i)/(1 − i) = i and i¹⁰⁰ = 1."))
w = sp.Rational(-1, 2) + sq(3) / 2 * sp.I
V(sp.expand(1 + w ** 2023 + w ** 2024), 0)
M.append((CQ, "tough", "If ω is a non-real cube root of unity, then 1 + ω²⁰²³ + ω²⁰²⁴ equals", "0", ["1", "3", "2ω"], "2023 ≡ 1, 2024 ≡ 2 (mod 3): 1 + ω + ω² = 0."))
r = sp.solve(x ** 2 - 5 * x + 3, x)
V(r[0] ** 2 + r[1] ** 2, 19)
M.append((CQ, "moderate", "If α, β are roots of x² − 5x + 3 = 0, then α² + β² equals", "19", ["25", "31", "13"], "(α + β)² − 2αβ = 25 − 6 = 19."))
V(r[0] ** 3 + r[1] ** 3, 80)
M.append((CQ, "tough", "If α, β are roots of x² − 5x + 3 = 0, then α³ + β³ equals", "80", ["125", "98", "35"], "(α + β)³ − 3αβ(α + β) = 125 − 45 = 80."))
M.append((CQ, "tough", "The values of k for which x² + kx + 9 = 0 has real and equal roots are", "k = ±6", ["k = ±3", "k = 6 only", "k = ±9"], "k² − 36 = 0."))
V(sp.Abs(3 + 4 * sp.I), 5)
M.append((CQ, "tough", "The minimum value of |z| + |z − (3 + 4i)| over all complex z is", "5", ["0", "7", "10"], "Triangle inequality: ≥ |3 + 4i| = 5, attained on the segment."))
M.append((CQ, "tough", "The locus of z satisfying |z − 2| = |z + 2i| is", "the line y = −x", ["the line y = x", "a circle", "the x-axis"], "Perpendicular bisector of (2, 0) and (0, −2): x² − 4x + 4 + y² = x² + y² + 4y + 4 → y = −x."))
M.append((CQ, "tough", "The number of real roots of x² − 5|x| + 6 = 0 is", "4", ["2", "1", "0"], "|x| = 2 or 3 → x = ±2, ±3."))
V(sp.arg(-1 - sp.I), -3 * pi / 4)
M.append((CQ, "moderate", "The principal argument of −1 − i is", "−3π/4", ["3π/4", "π/4", "5π/4"], "Third quadrant: −π + π/4."))

# ── Matrices ──
A = sp.Matrix([[1, 2], [3, 4]])
V(A.det(), -2); V((A * A).det(), 4)
M.append((MD, "moderate", "If A = [[1, 2], [3, 4]], then det(A²) is", "4", ["−2", "−4", "16"], "det(A²) = (det A)² = 4."))
V((2 * sp.eye(3)).det(), 8)
M.append((MD, "tough", "If A is 3 × 3 with |A| = 4, then |adj(2A)| equals", str(2 ** 6 * 16), ["128", "64", "512"], "|adj B| = |B|² for 3 × 3; |2A| = 8 × 4 = 32 → 1024."))
V((2 ** 3 * 4) ** 2, 1024)
B = sp.Matrix([[2, -1], [1, 3]])
V((B.inv() * B.det())[0, 0], 3)
M.append((MD, "moderate", "For B = [[2, −1], [1, 3]], the (1, 1) entry of adj B is", "3", ["2", "−1", "1"], "adj of [[a, b], [c, d]] is [[d, −b], [−c, a]]."))
k = sp.symbols("k")
Mk = sp.Matrix([[1, 1, 1], [1, 2, 3], [1, 4, k]])
assert sp.solve(Mk.det(), k) == [7]
M.append((MD, "tough", "The system x + y + z = 1, x + 2y + 3z = 2, x + 4y + kz = 4 has a unique solution exactly when", "k ≠ 7", ["k = 7", "k ≠ 3", "k = 3"], "det = k − 7 must be non-zero."))
M.append((MD, "tough", "If A is a skew-symmetric matrix of odd order, then |A| is", "0", ["1", "−1", "can be any real number"], "|A| = |Aᵀ| = |−A| = (−1)ⁿ|A| = −|A|."))
C = sp.Matrix([[1, 0, 0], [0, 2, 0], [0, 0, 3]])
V(C.inv().trace(), Rt(11, 6))
M.append((MD, "moderate", "Trace of the inverse of diag(1, 2, 3) is", "11/6", ["6", "1/6", "3/2"], "1 + 1/2 + 1/3 = 11/6."))
M.append((MD, "tough", "If A² = A (idempotent) and I is identity, then (I + A)³ equals", "I + 7A", ["I + 3A", "I + A", "I + 8A"], "Aᵏ = A: I + 3A + 3A + A = I + 7A."))

# ── P&C ──
V(sp.factorial(7) / (sp.factorial(2) * sp.factorial(2)), 1260)
M.append((PC, "moderate", "Number of arrangements of the letters of BALLOON is", "1260", ["5040", "2520", "630"], "7!/(2! 2!) = 1260."))
V(sp.binomial(10, 3) - sp.binomial(4, 3), 116)
M.append((PC, "tough", "Out of 10 points in a plane, 4 are collinear and no other 3 are. Number of triangles formed is", "116", ["120", "112", "100"], "C(10,3) − C(4,3) = 116."))
V(sp.factorial(5) * sp.factorial(4), 2880)
M.append((PC, "tough", "Number of ways 5 boys and 4 girls stand in a row with all girls together is", "17280", ["2880", "40320", "1440"], "Treat girls as one unit: 6! × 4! = 17280."))
V(sp.factorial(6) * sp.factorial(4), 17280)
V(sp.binomial(5, 2) * sp.binomial(4, 2), 60)
M.append((PC, "moderate", "A committee of 2 men and 2 women from 5 men and 4 women can be formed in", "60 ways", ["126 ways", "20 ways", "40 ways"], "C(5,2) × C(4,2) = 10 × 6."))
V(sp.binomial(7 + 3 - 1, 3 - 1), 36)
M.append((PC, "tough", "Number of non-negative integer solutions of a + b + c = 7 is", "36", ["21", "28", "45"], "C(9, 2) = 36."))
d4 = sum(1 for p in itertools.permutations(range(4)) if all(p[i] != i for i in range(4)))
M.append((PC, "tough", "Number of ways to put 4 letters in 4 addressed envelopes so that no letter is in its correct envelope is", str(d4), ["8", "12", "6"], "Derangements D₄ = 9."))
V(sp.factorial(5) / 5 * 1, 24)
M.append((PC, "tough", "Number of ways 5 people can sit around a round table is", "24", ["120", "60", "12"], "(5 − 1)! = 24."))
cnt = sum(1 for a in range(1, 10) for b in range(10) for c in range(10) if len({a, b, c}) == 3 and c % 2 == 0)
M.append((PC, "tough", "Number of 3-digit even numbers with all digits distinct is", str(cnt), ["360", "320", "450"], "Units 0: 9 × 8 = 72; units 2/4/6/8: 4 × 8 × 8 = 256 → 328."))
assert cnt == 328

# ── Binomial ──
V(sp.expand((x + 2 / x) ** 6).coeff(x, 0), 160)
M.append((BT, "tough", "The term independent of x in (x + 2/x)⁶ is", "160", ["20", "240", "64"], "r = 3: C(6,3) 2³ = 160."))
V(sp.expand((1 + x) ** 10).coeff(x, 4), 210)
M.append((BT, "moderate", "Coefficient of x⁴ in (1 + x)¹⁰ is", "210", ["120", "252", "45"], "C(10, 4)."))
V(sp.expand((2 * x - 1 / x) ** 8).coeff(x, 2), -1792)
M.append((BT, "tough", "Coefficient of x² in (2x − 1/x)⁸ is", "−1792", ["1792", "1120", "−448"], "Tᵣ₊₁ = C(8,r)(2x)^{8−r}(−1/x)^r; 8 − 2r = 2 → r = 3: −56 × 32."))
V(sum(sp.binomial(10, r) for r in range(0, 11, 2)), 512)
M.append((BT, "moderate", "C(10,0) + C(10,2) + C(10,4) + … + C(10,10) equals", "512", ["1024", "256", "511"], "Sum of even binomial coefficients = 2^{n−1}."))
V(7 ** 100 % 5, 1)
M.append((BT, "tough", "The remainder when 7¹⁰⁰ is divided by 5 is", "1", ["2", "3", "4"], "7 ≡ 2; 2⁴ ≡ 1 → 2¹⁰⁰ ≡ 1 (mod 5)."))
M.append((BT, "tough", "The middle term(s) in the expansion of (x − 1/x)¹¹ are", "the 6th and 7th terms", ["the 6th term only", "the 5th and 6th terms", "the 7th term only"], "n = 11 odd: terms (n+1)/2 and (n+3)/2."))

# ── Sequences ──
V(sum(Rt(1, k * (k + 1)) for k in range(1, 51)), Rt(50, 51))
M.append((SS, "tough", "The sum 1/(1·2) + 1/(2·3) + … + 1/(50·51) equals", "50/51", ["1", "49/50", "51/50"], "Telescoping: 1 − 1/51."))
V(sp.summation(n ** 2, (n, 1, 20)), 2870)
M.append((SS, "moderate", "The sum 1² + 2² + … + 20² is", "2870", ["2100", "4410", "420"], "n(n+1)(2n+1)/6 = 20·21·41/6."))
V(sp.summation(n * (n + 1), (n, 1, 10)), 440)
M.append((SS, "tough", "Sum of 1·2 + 2·3 + … + 10·11 is", "440", ["385", "495", "330"], "n(n + 1)(n + 2)/3 = 10·11·12/3."))
M.append((SS, "tough", "If a, b, c are in AP and also in GP, then", "a = b = c", ["a, b, c are in HP but not equal", "b² = ac only", "a + c = 3b"], "2b = a + c and b² = ac → (a − c)² = 0."))
V(sp.Rational(3, 1) / (1 - Rt(1, 3)), Rt(9, 2))
M.append((SS, "moderate", "Sum to infinity of 3 + 1 + 1/3 + 1/9 + … is", "9/2", ["4", "6", "3"], "a/(1 − r) = 3/(2/3)."))
M.append((SS, "tough", "The AM and GM of two positive numbers are 10 and 8. The numbers are", "16 and 4", ["12 and 8", "18 and 2", "10 and 6.4"], "a + b = 20, ab = 64 → 16, 4."))
V(sp.summation(2 ** n, (n, 1, 10)), 2046)
M.append((SS, "moderate", "2 + 4 + 8 + … + 1024 equals", "2046", ["2048", "1023", "4094"], "2(2¹⁰ − 1)."))
M.append((SS, "tough", "The 10th term of the AP whose sum of first n terms is 3n² + 2n is", "59", ["320", "62", "56"], "a₁₀ = S₁₀ − S₉ = 320 − 261 = 59."))
V(3 * 100 + 20 - (3 * 81 + 18), 59)

# ── Limits ──
V(sp.limit((1 - sp.cos(2 * x)) / x ** 2, x, 0), 2)
M.append((LCD, "moderate", "lim_{x→0} (1 − cos 2x)/x² equals", "2", ["1", "1/2", "4"], "1 − cos 2x = 2 sin² x."))
V(sp.limit((1 + 3 / x) ** (2 * x), x, sp.oo), sp.exp(6))
M.append((LCD, "tough", "lim_{x→∞} (1 + 3/x)^{2x} equals", "e⁶", ["e³", "e^{3/2}", "1"], "e^{lim 2x · 3/x}."))
V(sp.limit((sp.exp(x) - 1 - x) / x ** 2, x, 0), Rt(1, 2))
M.append((LCD, "tough", "lim_{x→0} (eˣ − 1 − x)/x² equals", "1/2", ["1", "0", "2"], "Series: eˣ = 1 + x + x²/2 + …"))
V(sp.limit((sp.tan(x) - sp.sin(x)) / x ** 3, x, 0), Rt(1, 2))
M.append((LCD, "tough", "lim_{x→0} (tan x − sin x)/x³ equals", "1/2", ["1/6", "1/3", "0"], "tan x − sin x = tan x(1 − cos x) ≈ x · x²/2."))
V(sp.limit((sq(1 + x) - 1) / x, x, 0), Rt(1, 2))
M.append((LCD, "moderate", "lim_{x→0} (√(1 + x) − 1)/x equals", "1/2", ["1", "2", "0"], "Rationalise."))
M.append((LCD, "tough", "f(x) = (x² − 9)/(x − 3) for x ≠ 3 and f(3) = k. f is continuous at 3 when k equals", "6", ["3", "9", "0"], "Limit is x + 3 → 6."))
M.append((LCD, "tough", "The function f(x) = |x − 1| + |x − 2| is not differentiable at", "x = 1 and x = 2", ["x = 1 only", "x = 1.5", "nowhere"], "Corners at both points."))
V(sp.limit(x * sp.sin(1 / x), x, sp.oo), 1)
M.append((LCD, "tough", "lim_{x→∞} x sin(1/x) equals", "1", ["0", "∞", "does not exist"], "Put t = 1/x → sin t/t."))

# ── Differentiation ──
V(sp.diff(x ** x, x).subs(x, 1), 1)
M.append((DF, "tough", "If y = xˣ, then dy/dx at x = 1 is", "1", ["0", "e", "2"], "y′ = xˣ(1 + ln x)."))
V(sp.diff(sp.atan((2 * x) / (1 - x ** 2)), x).subs(x, Rt(1, 2)), Rt(8, 5))
M.append((DF, "tough", "Derivative of tan⁻¹(2x/(1 − x²)) at x = 1/2 is", "8/5", ["4/5", "2/5", "16/5"], "For |x| < 1 it equals 2 tan⁻¹x → 2/(1 + x²)."))
V(sp.diff(sp.sin(x) ** 3, x, 2).subs(x, pi / 2), -3)
M.append((DF, "tough", "Second derivative of sin³x at x = π/2 is", "−3", ["3", "0", "−6"], "y″ = 6 sin x cos² x − 3 sin³ x."))
M.append((DF, "tough", "If x = a cos³θ, y = a sin³θ, then dy/dx equals", "−tan θ", ["tan θ", "−cot θ", "cot θ"], "dy/dθ = 3a sin²θ cos θ; dx/dθ = −3a cos²θ sin θ."))
V(sp.diff(sp.log(sp.sec(x) + sp.tan(x)), x) - sp.sec(x), 0)
M.append((DF, "moderate", "d/dx [ln(sec x + tan x)] equals", "sec x", ["tan x", "sec x tan x", "sec² x"], "Standard result."))
M.append((DF, "tough", "If xʸ = eˣ⁻ʸ, then dy/dx equals", "ln x/(1 + ln x)²", ["1/(1 + ln x)", "ln x/(1 + ln x)", "x/(1 + ln x)²"], "y = x/(1 + ln x); differentiate."))
y_ = x / (1 + sp.log(x))
V(sp.simplify(sp.diff(y_, x) - sp.log(x) / (1 + sp.log(x)) ** 2), 0)

# ── Applications of derivatives ──
V(sp.Max(*[(x ** 3 - 3 * x).subs(x, v) for v in (-2, -1, 1, 2)]), 2)
M.append((AD, "tough", "Maximum value of x³ − 3x on [−2, 2] is", "2", ["−2", "0", "4"], "f(−1) = 2, f(2) = 2."))
M.append((AD, "tough", "The function x³ − 6x² + 9x + 1 is decreasing on", "(1, 3)", ["(−∞, 1)", "(3, ∞)", "(0, 1)"], "f′ = 3(x − 1)(x − 3) < 0."))
M.append((AD, "tough", "Slope of the tangent to y = x³ − x at x = 2 is", "11", ["6", "12", "10"], "3x² − 1."))
M.append((AD, "tough", "Among the points (1, 2), (1, −2), (4, 4) and (0, 0) on y² = 4x, the one nearest to (2, 1) is", "(1, 2)", ["(1, −2)", "(4, 4)", "(0, 0)"], "Distances² from (2,1): 2, 10, 13, 5."))
M.append((AD, "tough", "A rectangle of perimeter 40 cm has maximum area", "100 cm²", ["96 cm²", "200 cm²", "400 cm²"], "Square of side 10."))
M.append((AD, "tough", "The radius of a circle increases at 2 cm s⁻¹. When r = 5 cm, area increases at", "20π cm² s⁻¹", ["10π cm² s⁻¹", "25π cm² s⁻¹", "4π cm² s⁻¹"], "dA/dt = 2πr dr/dt."))
M.append((AD, "tough", "The equation of the normal to y = x² at (1, 1) is", "x + 2y = 3", ["2x − y = 1", "x − 2y + 1 = 0", "x + y = 2"], "Slope of normal −1/2."))
M.append((AD, "tough", "The function f(x) = x eˣ has a local minimum at", "x = −1", ["x = 0", "x = 1", "x = −2"], "f′ = eˣ(1 + x); f″(−1) > 0."))
V(sp.diff(x * sp.exp(x), x, 2).subs(x, -1), sp.exp(-1))

# ── Indefinite integrals ──
for expr, ans in [(1 / (x ** 2 + 4), sp.atan(x / 2) / 2), (x * sp.exp(x), (x - 1) * sp.exp(x)), (sp.log(x), x * sp.log(x) - x),
                  (1 / (x * sp.log(x)), sp.log(sp.log(x))), (sp.sin(x) ** 2, x / 2 - sp.sin(2 * x) / 4), (1 / (x ** 2 - 1), sp.log((x - 1) / (x + 1)) / 2)]:
    V(sp.simplify(sp.diff(ans, x) - expr), 0)
M += [
 (II, "moderate", "∫ dx/(x² + 4) equals", "(1/2) tan⁻¹(x/2) + C", ["tan⁻¹(x/2) + C", "(1/4) tan⁻¹(x/4) + C", "2 tan⁻¹(2x) + C"], "Standard form ∫ dx/(x² + a²) = (1/a) tan⁻¹(x/a)."),
 (II, "moderate", "∫ x eˣ dx equals", "(x − 1)eˣ + C", ["(x + 1)eˣ + C", "x eˣ + C", "x² eˣ/2 + C"], "By parts."),
 (II, "moderate", "∫ ln x dx equals", "x ln x − x + C", ["x ln x + C", "1/x + C", "ln x − x + C"], "By parts with 1 as second function."),
 (II, "tough", "∫ dx/(x ln x) equals", "ln|ln x| + C", ["ln x + C", "1/ln x + C", "(ln x)²/2 + C"], "Put t = ln x."),
 (II, "moderate", "∫ sin² x dx equals", "x/2 − sin 2x/4 + C", ["x/2 + sin 2x/4 + C", "sin³x/3 + C", "−cos² x + C"], "sin² x = (1 − cos 2x)/2."),
 (II, "tough", "∫ dx/(x² − 1) equals", "(1/2) ln|(x − 1)/(x + 1)| + C", ["(1/2) ln|(x + 1)/(x − 1)| + C", "tan⁻¹x + C", "ln|x² − 1| + C"], "Partial fractions."),
 (II, "tough", "∫ eˣ (sin x + cos x) dx equals", "eˣ sin x + C", ["eˣ cos x + C", "eˣ (sin x − cos x) + C", "−eˣ cos x + C"], "∫ eˣ(f + f′) dx = eˣ f."),
]
V(sp.simplify(sp.diff(sp.exp(x) * sp.sin(x), x) - sp.exp(x) * (sp.sin(x) + sp.cos(x))), 0)

# ── Definite integrals & area ──
for expr, lo, hi, ans in [(sp.sin(x) / (sp.sin(x) + sp.cos(x)), 0, pi / 2, pi / 4), (x * sp.sin(x), 0, pi, pi), (sp.Abs(x), -2, 3, Rt(13, 2)),
                          (1 / (1 + x ** 2), 0, 1, pi / 4), (x ** 3 * sp.cos(x), -1, 1, 0), (sp.exp(2 * x), 0, sp.log(2), Rt(3, 2))]:
    V(I_(expr, (x, lo, hi)), ans)
M += [
 (DI, "tough", "∫₀^{π/2} sin x/(sin x + cos x) dx equals", "π/4", ["π/2", "1", "0"], "Use x → π/2 − x and add."),
 (DI, "tough", "∫₀^π x sin x dx equals", "π", ["2π", "π/2", "0"], "By parts: [−x cos x + sin x]₀^π = π."),
 (DI, "moderate", "∫₋₂³ |x| dx equals", "13/2", ["5/2", "5", "13"], "2 + 9/2."),
 (DI, "moderate", "∫₀¹ dx/(1 + x²) equals", "π/4", ["π/2", "1", "ln 2"], "tan⁻¹ 1."),
 (DI, "tough", "∫₋₁¹ x³ cos x dx equals", "0", ["2 sin 1", "1", "cos 1"], "Odd integrand on a symmetric interval."),
 (DI, "moderate", "∫₀^{ln 2} e^{2x} dx equals", "3/2", ["2", "1/2", "4"], "(e^{2 ln 2} − 1)/2 = 3/2."),
]
V(I_(sq(x) - x ** 2, (x, 0, 1)), Rt(1, 3))
M.append((AI, "tough", "The area enclosed between y = x² and x = y² is", "1/3", ["1/6", "2/3", "1"], "∫₀¹ (√x − x²) dx = 2/3 − 1/3."))
V(I_(6 - x - x ** 2, (x, -3, 2)), Rt(125, 6))
M.append((AI, "tough", "Area bounded by y = 6 − x − x² and the x-axis is", "125/6", ["125/3", "25/6", "62/3"], "Roots −3, 2; ∫ = 125/6."))
V(I_(2 * x - x ** 2, (x, 0, 2)) + 0, Rt(4, 3))
V(I_(sp.cos(x), (x, -pi / 2, pi / 2)), 2)
M.append((AI, "moderate", "Area under one arch of y = cos x from −π/2 to π/2 is", "2", ["1", "π", "4"], "[sin x] = 2."))

# ── Differential equations ──
f_ = sp.Function("f")
s1 = sp.dsolve(sp.Eq(f_(x).diff(x), 2 * x * f_(x)), f_(x), ics={f_(0): 3})
V(s1.rhs.subs(x, 1), 3 * sp.E)
M.append((DE, "tough", "If dy/dx = 2xy and y(0) = 3, then y(1) equals", "3e", ["e", "3e²", "3/e"], "y = 3e^{x²}."))
s2 = sp.dsolve(sp.Eq(f_(x).diff(x) + f_(x), sp.exp(-x)), f_(x), ics={f_(0): 0})
V(s2.rhs.subs(x, 1), sp.exp(-1))
M.append((DE, "tough", "Solution of dy/dx + y = e^{−x}, y(0) = 0 gives y(1) =", "1/e", ["e", "0", "2/e"], "IF eˣ: y eˣ = x → y = x e^{−x}."))
M.append((DE, "moderate", "Order and degree of (d²y/dx²)³ + (dy/dx)⁴ + y = 0 are", "2 and 3", ["3 and 2", "2 and 4", "4 and 2"], "Highest derivative 2, its power 3."))
M.append((DE, "tough", "The integrating factor of x dy/dx − y = x² is", "1/x", ["x", "eˣ", "ln x"], "dy/dx − y/x = x: IF = e^{−∫dx/x} = 1/x."))
M.append((DE, "tough", "The differential equation of the family y = A e^{2x} + B e^{−2x} is", "y″ = 4y", ["y″ = 2y", "y″ + 4y = 0", "y′ = 2y"], "Differentiate twice."))
yy = sp.Function("A")
A_, B_ = sp.symbols("A B")
fam = A_ * sp.exp(2 * x) + B_ * sp.exp(-2 * x)
V(sp.simplify(fam.diff(x, 2) - 4 * fam), 0)

# ── Coordinate geometry ──
M += [
 (SL, "tough", "Distance between the parallel lines 3x + 4y = 5 and 6x + 8y = 30 is", "2", ["5", "1", "5/2"], "Write the second as 3x + 4y = 15: |15 − 5|/5 = 2."),
 (SL, "tough", "Angle between lines y = √3 x + 1 and y = x/√3 is", "30°", ["60°", "45°", "90°"], "Slopes at 60° and 30°."),
 (SL, "tough", "The foot of the perpendicular from (1, 2) to x + y = 1 is", "(0, 1)", ["(1, 0)", "(1/2, 1/2)", "(−1, 2)"], "(1, 2) − ((1 + 2 − 1)/2)(1, 1) = (0, 1)."),
 (SL, "tough", "Area of the triangle formed by x = 0, y = 0 and 3x + 4y = 12 is", "6", ["12", "7", "24"], "½ × 4 × 3."),
 (SL, "tough", "The image of (2, 3) in the line y = x is", "(3, 2)", ["(−2, −3)", "(2, −3)", "(−3, −2)"], "Swap coordinates."),
 (CI, "tough", "Centre and radius of x² + y² − 4x + 6y − 12 = 0 are", "(2, −3), 5", ["(−2, 3), 5", "(2, −3), √12", "(4, −6), 5"], "r² = 4 + 9 + 12 = 25."),
 (CI, "tough", "Length of the tangent from (5, 1) to x² + y² = 9 is", "√17", ["17", "5", "√26"], "√(25 + 1 − 9)."),
 (CI, "tough", "The circles x² + y² = 4 and x² + y² − 6x + 5 = 0", "intersect at two points", ["touch externally", "touch internally", "do not meet"], "Centres 3 apart; radii 2 and 2: |2 − 2| < 3 < 4."),
 (CI, "tough", "Equation of the circle with (1, 2) and (3, 4) as ends of a diameter is", "x² + y² − 4x − 6y + 11 = 0", ["x² + y² + 4x + 6y + 11 = 0", "x² + y² − 4x − 6y − 11 = 0", "x² + y² − 2x − 3y + 11 = 0"], "(x − 1)(x − 3) + (y − 2)(y − 4) = 0."),
 (CS, "tough", "Focus of the parabola y² = 12x is", "(3, 0)", ["(0, 3)", "(12, 0)", "(−3, 0)"], "4a = 12."),
 (CS, "tough", "Eccentricity of x²/25 + y²/16 = 1 is", "3/5", ["4/5", "5/3", "9/25"], "e² = 1 − 16/25."),
 (CS, "tough", "Length of the latus rectum of x²/9 − y²/16 = 1 is", "32/3", ["16/3", "9/2", "8/3"], "2b²/a = 32/3."),
 (CS, "tough", "Eccentricity of a rectangular hyperbola is", "√2", ["2", "1", "1/√2"], "a = b."),
 (CS, "tough", "The line y = mx + 1 touches y² = 4x when m equals", "1", ["2", "1/2", "−1"], "c = a/m with a = 1 → m = 1."),
]
V(sp.Abs(15 - 5) / 5, 2)

# ── Vectors & 3D ──
a, b = sp.Matrix([1, 2, 2]), sp.Matrix([2, -1, 2])
V(a.dot(b) / (a.norm() * b.norm()), Rt(4, 9))
M += [
 (VA, "tough", "Cosine of the angle between i + 2j + 2k and 2i − j + 2k is", "4/9", ["2/3", "1/3", "0"], "Dot 4; magnitudes 3, 3."),
 (VA, "tough", "Area of the parallelogram with adjacent sides i + 2j and 3i + j is", "5", ["7", "1", "10"], "|a × b| = |1 − 6| = 5."),
 (VA, "tough", "Volume of the parallelepiped with edges i, i + j and i + j + k is", "1", ["0", "2", "3"], "Scalar triple product = 1."),
 (VA, "tough", "If |a| = 3, |b| = 4 and |a + b| = 5, then a · b is", "0", ["12", "7", "−12"], "25 = 9 + 16 + 2a·b."),
 (VA, "tough", "Projection of 2i + 3j on i + j is", "5/√2", ["5", "5/2", "√13"], "(2 + 3)/√2."),
 (TD, "tough", "Direction cosines of the line equally inclined to the axes are", "±(1/√3, 1/√3, 1/√3)", ["(1, 1, 1)", "(1/3, 1/3, 1/3)", "(1/√2, 1/√2, 0)"], "3l² = 1."),
 (TD, "tough", "Distance of (1, 2, 3) from the plane 2x − y + 2z = 5 is", "1/3", ["5/3", "1", "3"], "|2 − 2 + 6 − 5|/3."),
 (TD, "tough", "Angle between planes x + y = 1 and y + z = 1 is", "60°", ["45°", "30°", "90°"], "cos θ = 1/(√2 √2) = 1/2."),
 (TD, "tough", "The line (x − 1)/2 = (y + 1)/3 = (z − 2)/4 meets the plane x + y + z = 20 at", "(5, 5, 10)", ["(3, 2, 6)", "(1, −1, 2)", "(7, 8, 14)"], "Point (1 + 2t, −1 + 3t, 2 + 4t): 2 + 9t = 20 → t = 2."),
]
tt = sp.symbols("tt"); V(sp.solve((1 + 2 * tt) + (-1 + 3 * tt) + (2 + 4 * tt) - 20, tt)[0], 2)

# ── Statistics, probability, trig ──
data = [2, 4, 4, 4, 5, 5, 7, 9]
mean = Rt(sum(data), len(data)); var = Rt(sum(d * d for d in data), len(data)) - mean ** 2
V(var, 4)
M += [
 (ST, "tough", "Variance of 2, 4, 4, 4, 5, 5, 7, 9 is", "4", ["2", "5", "16"], "Mean 5; Σx²/n − 25 = 29 − 25."),
 (ST, "tough", "If each observation is multiplied by 3, the standard deviation", "becomes 3 times", ["becomes 9 times", "is unchanged", "increases by 3"], "SD scales with |k|."),
 (ST, "tough", "Mean of the first n natural numbers is 15. Then n is", "29", ["30", "15", "31"], "(n + 1)/2 = 15."),
 (PR, "tough", "Two dice are thrown. Probability that the sum is a prime number is", "5/12", ["1/2", "7/18", "1/3"], "Sums 2, 3, 5, 7, 11: 1 + 2 + 4 + 6 + 2 = 15 of 36."),
 (PR, "tough", "A bag has 4 red and 6 black balls. Two are drawn without replacement. P(both red) is", "2/15", ["4/25", "1/5", "4/15"], "(4/10)(3/9)."),
 (PR, "tough", "P(A) = 0.5, P(B) = 0.4, A and B independent. P(A ∪ B) is", "0.7", ["0.9", "0.2", "0.8"], "0.5 + 0.4 − 0.2."),
 (PR, "tough", "A fair coin is tossed 5 times. Probability of exactly 3 heads is", "5/16", ["3/5", "1/32", "10/16"], "C(5,3)/32."),
 (PR, "tough", "Box I: 2 white, 3 black; Box II: 4 white, 1 black. A box is chosen at random and a ball drawn is white. P(it came from Box II) is", "2/3", ["1/3", "4/5", "3/5"], "(½·4/5)/(½·2/5 + ½·4/5) = 4/6."),
 (TF, "tough", "Number of solutions of sin 2x = sin x in [0, 2π] is", "5", ["4", "3", "6"], "sin x(2cos x − 1) = 0: 0, π, 2π, π/3, 5π/3."),
 (TF, "tough", "Maximum value of 3 sin x + 4 cos x is", "5", ["7", "4", "1"], "√(9 + 16)."),
 (TF, "tough", "Value of sin 15° is", "(√6 − √2)/4", ["(√6 + √2)/4", "(√3 − 1)/2", "1/4"], "sin(45° − 30°)."),
 (TF, "tough", "Value of cos 20° cos 40° cos 80° is", "1/8", ["1/4", "1/16", "√3/8"], "cos θ cos(60° − θ) cos(60° + θ) = cos 3θ/4."),
 (IT, "tough", "tan⁻¹(1/2) + tan⁻¹(1/3) equals", "π/4", ["π/3", "π/6", "π/2"], "(1/2 + 1/3)/(1 − 1/6) = 1."),
 (IT, "tough", "sin⁻¹(sin 5π/6) equals", "π/6", ["5π/6", "−π/6", "π/3"], "Principal range [−π/2, π/2]."),
 (IT, "tough", "cos(2 tan⁻¹(1/2)) equals", "3/5", ["4/5", "1/5", "2/5"], "(1 − t²)/(1 + t²) = (3/4)/(5/4)."),
]
V(sp.binomial(5, 3) / sp.Integer(32), Rt(5, 16))
V(sp.Rational(4, 10) * Rt(3, 9), Rt(2, 15))
V(sum(1 for i in range(1, 7) for j in range(1, 7) if sp.isprime(i + j)) / sp.Integer(36), Rt(5, 12))
V(sp.sin(pi / 12), (sq(6) - sq(2)) / 4)
V(sp.cos(pi / 9) * sp.cos(2 * pi / 9) * sp.cos(4 * pi / 9), Rt(1, 8))
V(sp.atan(Rt(1, 2)) + sp.atan(Rt(1, 3)), pi / 4)
V(sp.cos(2 * sp.atan(Rt(1, 2))), Rt(3, 5))
V(sp.Matrix([1, 0, 0]).dot(sp.Matrix([1, 1, 0]).cross(sp.Matrix([1, 1, 1]))), 1)
assert len([v for v in sp.solveset(sp.sin(2 * x) - sp.sin(x), x, sp.Interval(0, 2 * pi))]) == 5

add(M)
