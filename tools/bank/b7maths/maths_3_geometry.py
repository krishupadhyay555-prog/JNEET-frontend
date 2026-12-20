# JEE Main Mathematics batch 7 — coordinate geometry, vectors, 3D. Keys computed with sympy; families use mistake-based distractors.
x, y, z, t, m, k = sp.symbols("x y z t m k", real=True)
Rt, sq, pi = sp.Rational, sp.sqrt, sp.pi
Mx = sp.Matrix
SL, CI, CS, VA, TD = "Straight Lines", "Circles", "Conic Sections", "Vector Algebra", "Three Dimensional Geometry"


def S(v):
    """Pretty string for small exact numbers: 7, −3/4, 2√5, √13/2, 3π."""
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
    s = part(num) + ("" if den == 1 else "/" + part(den))
    return ("−" if neg else "") + s


def QS(ch, d, q, val, wrongs, expl):
    """MCQ whose key and distractors are sympy values (formatted with S)."""
    Q(ch, d, q, S(val), [S(w) for w in wrongs], expl)


# ── Straight lines ──
for (a1, b1, c1, c2) in [(3, 4, -7, 8), (5, 12, 3, -10), (8, 6, 5, -15), (12, 5, -4, 22)]:
    dd = sp.Abs(c1 - c2) / sq(a1 ** 2 + b1 ** 2)
    QS(SL, "t", f"Distance between the parallel lines {a1}x + {b1}y {'+' if c1 > 0 else '−'} {abs(c1)} = 0 and {2 * a1}x + {2 * b1}y {'+' if 2 * c2 > 0 else '−'} {abs(2 * c2)} = 0 is",
       dd, [sp.Abs(c1 - 2 * c2) / sq(a1 ** 2 + b1 ** 2), sp.Abs(c1 + c2) / sq(a1 ** 2 + b1 ** 2) if c1 + c2 != c1 - c2 else dd + 1, sp.Abs(c1 - c2) / (a1 + b1)],
       "Make coefficients equal first, then |c₁ − c₂|/√(a² + b²).")
for (px, py, a1, b1, c1) in [(2, 3, 3, -4, 1), (-1, 4, 5, 12, -6), (3, -2, 8, -15, 4), (0, 5, 7, 24, -20)]:
    dd = sp.Abs(a1 * px + b1 * py + c1) / sq(a1 ** 2 + b1 ** 2)
    QS(SL, "m", f"Perpendicular distance of ({px}, {py}) from the line {a1}x {'+' if b1 > 0 else '−'} {abs(b1)}y {'+' if c1 > 0 else '−'} {abs(c1)} = 0 is",
       dd, [sp.Abs(a1 * px + b1 * py) / sq(a1 ** 2 + b1 ** 2), sp.Abs(a1 * px + b1 * py + c1) / (a1 ** 2 + b1 ** 2), sp.Abs(a1 * px - b1 * py + c1) / sq(a1 ** 2 + b1 ** 2)],
       "|ax₁ + by₁ + c|/√(a² + b²).")
V(sp.Abs(Mx([[1, 2, 1], [-3, 4, 1], [5, -1, 1]]).det()) / 2, 2)
Q(SL, "m", "Area of the triangle with vertices (1, 2), (−3, 4) and (5, −1) is", "2", ["4", "3/2", "13/2"], "½|x₁(y₂ − y₃) + x₂(y₃ − y₁) + x₃(y₁ − y₂)| = ½|5 + 9 − 10| = 2.")
Q(SL, "t", "The angle between the lines 2x − y + 3 = 0 and x + 3y − 4 = 0 (acute) is", "tan⁻¹ 7", ["π/4", "tan⁻¹(1/7)", "π/3"], "m₁ = 2, m₂ = −1/3: tan θ = |(m₁ − m₂)/(1 + m₁m₂)| = (7/3)/(1/3) = 7.")
Q(SL, "t", "The foot of the perpendicular from (1, 2) to the line x + y − 7 = 0 is", "(3, 4)", ["(4, 3)", "(2, 5)", "(7/2, 7/2)"], "(x − 1)/1 = (y − 2)/1 = −(1 + 2 − 7)/2 = 2.")
Q(SL, "t", "The image of the point (2, 1) in the line x − y + 1 = 0 is", "(0, 3)", ["(1, 2)", "(3, 0)", "(−2, 3)"], "(x − 2)/1 = (y − 1)/(−1) = −2(2 − 1 + 1)/2 = −2.")
Q(SL, "t", "The lines x + 2y − 3 = 0, 2x − y + 4 = 0 and 3x + y + k = 0 are concurrent when k equals", "1", ["−1", "2", "3"], "First two meet at (−1, 2): −3 + 2 + k = 0 → k = 1.")
pt = sp.solve([x + 2 * y - 3, 2 * x - y + 4], [x, y]); V(pt[x], -1); V(pt[y], 2)
Q(SL, "t", "The centroid of the triangle formed by x = 0, y = 0 and x/6 + y/9 = 1 is", "(2, 3)", ["(3, 2)", "(3, 4.5)", "(6, 9)"], "Vertices (0, 0), (6, 0), (0, 9).")
Q(SL, "t", "The equation of the line through (2, 3) making equal intercepts on the axes is", "x + y = 5", ["x − y = −1", "x + y = 6", "2x + 3y = 13"], "x/a + y/a = 1 through (2, 3) → a = 5 (line through origin y = 3x/2 is the other case).")
Q(SL, "t", "The orthocentre of the triangle with vertices (0, 0), (4, 0) and (0, 6) is", "(0, 0)", ["(2, 3)", "(4/3, 2)", "(4, 6)"], "Right angle at the origin.")
Q(SL, "t", "The circumcentre of the triangle with vertices (0, 0), (8, 0) and (0, 6) is", "(4, 3)", ["(8/3, 2)", "(0, 0)", "(4, 0)"], "Mid-point of the hypotenuse.")
NUM(SL, "t", "The incentre of the triangle with vertices (0, 0), (6, 0) and (0, 8) is (r, r). The value of r is", (6 + 8 - 10) // 2, "Right triangle: r = (a + b − c)/2 = (6 + 8 − 10)/2.")
NUM(SL, "t", "If the line 3x + 4y = k is at a distance 3 from the origin and k > 0, then k equals", 15, "|k|/5 = 3.")
NUM(SL, "t", "The area of the triangle formed by the lines y = x, y = −x and y = 4 is", 16, "Vertices (0, 0), (4, 4), (−4, 4): ½·8·4.")
Q(SL, "t", "The pair of lines through (1, 1) inclined at 45° to the line x − 2y = 3 have slopes", "3 and −1/3", ["1 and −1", "2 and −1/2", "3 and 1/3"], "tan 45° = |(m − 1/2)/(1 + m/2)|.")
assert set(sp.solve((m - Rt(1, 2)) ** 2 - (1 + m / 2) ** 2, m)) == {3, Rt(-1, 3)}

# ── Circles ──
for (g, f, c) in [(-2, 3, -12), (3, -4, 0), (-5, -1, 10), (1, 2, -20), (-3, 4, -11)]:
    r2 = g * g + f * f - c
    def sg(v, s): return ("+ " if v > 0 else "− ") + str(abs(v)) + s if v else ""
    eq = f"x² + y² {sg(2 * g, 'x')} {sg(2 * f, 'y')} {sg(c, '')}".replace("  ", " ").strip() + " = 0"
    QS(CI, "m", f"The radius of the circle {eq} is", sq(r2), [sq(4 * g * g + 4 * f * f - c) if c else sq(r2) / 2, r2, 2 * sq(r2)],
       "r = √(g² + f² − c) with 2g, 2f the x and y coefficients.")
for (h, kk, r, px, py) in [(1, 2, 3, 5, 6), (-2, 1, 2, 3, 3), (0, 0, 5, 7, 1), (3, -1, 4, -2, 5)]:
    L = sq((px - h) ** 2 + (py - kk) ** 2 - r ** 2)
    QS(CI, "t", f"Length of the tangent from ({px}, {py}) to the circle with centre ({h}, {kk}) and radius {r} is", L,
       [sq((px - h) ** 2 + (py - kk) ** 2), sq((px - h) ** 2 + (py - kk) ** 2 + r ** 2), (px - h) ** 2 + (py - kk) ** 2 - r ** 2], "√(S₁) = √(d² − r²).")
Q(CI, "t", "The circles x² + y² = 16 and x² + y² − 6x + 5 = 0", "intersect at two points", ["touch internally", "touch externally", "do not meet"], "C₂ (3, 0), r₂ = 2: r₁ − r₂ = 2 < d = 3 < r₁ + r₂ = 6.")
Q(CI, "t", "The equation of the circle with (1, 2) and (5, 6) as ends of a diameter is", "x² + y² − 6x − 8y + 17 = 0", ["x² + y² + 6x + 8y + 17 = 0", "x² + y² − 6x − 8y − 17 = 0", "x² + y² − 3x − 4y + 17 = 0"], "(x − 1)(x − 5) + (y − 2)(y − 6) = 0.")
V(sp.expand((x - 1) * (x - 5) + (y - 2) * (y - 6)), x ** 2 + y ** 2 - 6 * x - 8 * y + 17)
NUM(CI, "t", "The line 3x + 4y = k touches the circle x² + y² = 4. The positive value of k is", 10, "|k|/5 = 2.")
Q(CI, "t", "Equation of the tangent to x² + y² = 25 at (3, −4) is", "3x − 4y = 25", ["3x + 4y = 25", "4x − 3y = 25", "3x − 4y = 5"], "T = 0: xx₁ + yy₁ = r².")
Q(CI, "t", "The length of the chord cut off by the line x + y = 1 on the circle x² + y² = 9 is", "√34", ["√17", "2√17", "6"], "p = 1/√2; chord = 2√(9 − 1/2) = 2√(17/2) = √34.")
V(2 * sq(9 - Rt(1, 2)), sq(34))
Q(CI, "t", "The circle through the origin cutting intercepts 4 and 6 on the positive x- and y-axes is", "x² + y² − 4x − 6y = 0", ["x² + y² + 4x + 6y = 0", "x² + y² − 2x − 3y = 0", "x² + y² − 6x − 4y = 0"], "Passes through (4, 0) and (0, 6) and origin.")
Q(CI, "t", "Number of common tangents to x² + y² = 4 and x² + y² − 8x + 12 = 0 is", "3", ["4", "2", "1"], "C₂(4, 0), r₂ = 2: distance 4 = r₁ + r₂ → touch externally.")
Q(CI, "t", "If the circles x² + y² + 2ax + c = 0 and x² + y² + 2by + c = 0 touch each other, then", "1/a² + 1/b² = 1/c", ["a² + b² = c²", "1/a + 1/b = 1/c", "a² + b² = c"], "Standard condition from √(a² + b²) = |r₁ ± r₂|.")
Q(CI, "t", "The locus of the mid-points of chords of x² + y² = 16 that subtend a right angle at the centre is", "x² + y² = 8", ["x² + y² = 4", "x² + y² = 16", "x² + y² = 2"], "Distance of mid-point from centre = r cos 45° = 4/√2.")
V(sp.solve(2 * (-1) * 2 + 2 * (-2) * 1 - (k - 3), k)[0], -5)
NUM(CI, "t", "If the circles x² + y² − 2x − 4y + k = 0 and x² + y² + 4x + 2y − 3 = 0 cut orthogonally, then k equals", -5, "2g₁g₂ + 2f₁f₂ = c₁ + c₂: −4 − 4 = k − 3.")
NUM(CI, "t", "The radius of the circle passing through (0, 0), (6, 0) and (0, 8) is", 5, "Right angle at origin: hypotenuse 10 is a diameter.")
V(sq(36 + 9) - 3, 3 * sq(5) - 3)
Q(CI, "t", "The shortest distance from (7, 1) to the circle x² + y² − 2x + 4y − 4 = 0 is", "3√5 − 3", ["3√5", "3√5 + 3", "6"], "Centre (1, −2), r = 3: d = √45 − r.")

# ── Conic sections ──
for (a2, b2) in [(25, 16), (16, 9), (9, 5), (64, 48), (49, 24)]:
    e = sq(1 - Rt(b2, a2))
    QS(CS, "m", f"Eccentricity of the ellipse x²/{a2} + y²/{b2} = 1 is", e, [sq(1 + Rt(b2, a2)), Rt(b2, a2) if Rt(b2, a2) != e else e + 1, 1 - Rt(b2, a2)], "e² = 1 − b²/a².")
for (a2, b2) in [(16, 9), (9, 16), (4, 21), (25, 11)]:
    lr = Rt(2 * b2, 1) / sq(a2)
    QS(CS, "t", f"Length of the latus rectum of the hyperbola x²/{a2} − y²/{b2} = 1 is", lr, [Rt(2 * a2, 1) / sq(b2), Rt(b2, 1) / sq(a2), 2 * sq(b2) / sq(a2)], "2b²/a.")
for (a4, px) in [(8, 3), (12, 5), (16, 6), (20, 4)]:
    a = Rt(a4, 4)
    QS(CS, "t", f"Focal distance of the point on y² = {a4}x whose x-coordinate is {px} is", px + a, [px - a if px - a > 0 else px + 2 * a, px + a4, sp.Integer(px)], "For y² = 4ax, focal distance = x + a.")
Q(CS, "t", "The focus of the parabola y² − 4y − 8x + 28 = 0 is", "(5, 2)", ["(3, 2)", "(2, 5)", "(4, 2)"], "(y − 2)² = 8(x − 3): vertex (3, 2), a = 2.")
V(sp.expand((y - 2) ** 2 - 8 * (x - 3)), y ** 2 - 4 * y - 8 * x + 28)
Q(CS, "t", "The equation of the tangent to y² = 8x with slope 2 is", "y = 2x + 1", ["y = 2x + 2", "y = 2x + 4", "y = 2x − 1"], "y = mx + a/m with a = 2.")
Q(CS, "t", "The line y = mx + c touches x²/a² + y²/b² = 1 when", "c² = a²m² + b²", ["c² = a²m² − b²", "c² = a² + b²m²", "c = am + b"], "Standard tangency condition.")
NUM(CS, "t", "The number of distinct real tangents that can be drawn from (0, −2) to the parabola y² = 4x is", 2, "Point lies outside (S₁ = 4 > 0).")
Q(CS, "t", "The eccentricity of the hyperbola whose latus rectum equals half its transverse axis is", "√(3/2)", ["√3/2", "3/2", "√2"], "2b²/a = a → b² = a²/2 → e² = 3/2.")
Q(CS, "t", "The foci of the ellipse 9x² + 25y² = 225 are", "(±4, 0)", ["(0, ±4)", "(±3, 0)", "(±5, 0)"], "a = 5, b = 3: c = 4.")
Q(CS, "t", "The eccentricity of a rectangular hyperbola is", "√2", ["2", "1", "1/√2"], "a = b.")
Q(CS, "t", "The locus of the point of intersection of perpendicular tangents to x²/16 + y²/9 = 1 is", "x² + y² = 25", ["x² + y² = 7", "x² + y² = 16", "x² + y² = 9"], "Director circle x² + y² = a² + b².")
Q(CS, "t", "The normal at (at², 2at) to y² = 4ax has slope", "−t", ["1/t", "t", "−1/t"], "Tangent slope 1/t.")
NUM(CS, "t", "The length of the latus rectum of the parabola x² = −12y is", 12, "4a with a = 3.")
Q(CS, "t", "The vertex of the parabola x² + 4x + 2y − 7 = 0 is", "(−2, 11/2)", ["(2, 11/2)", "(−2, 7/2)", "(−2, −11/2)"], "(x + 2)² = −2(y − 11/2).")
V(sp.expand((x + 2) ** 2 + 2 * (y - Rt(11, 2))), x ** 2 + 4 * x + 2 * y - 7)
Q(CS, "t", "If the chord joining t₁ and t₂ on y² = 4ax passes through the focus, then", "t₁t₂ = −1", ["t₁t₂ = 1", "t₁ + t₂ = 0", "t₁ = t₂"], "Focal chord condition.")
Q(CS, "t", "The area of the triangle formed by the latus rectum of y² = 12x and the lines joining its ends to the vertex is", "18", ["36", "9", "12"], "Base 12, height 3.")
Q(CS, "t", "The equation of the hyperbola with foci (±5, 0) and eccentricity 5/3 is", "x²/9 − y²/16 = 1", ["x²/16 − y²/9 = 1", "x²/25 − y²/9 = 1", "x²/9 − y²/25 = 1"], "ae = 5 → a = 3, b² = 25 − 9.")

# ── Vector algebra ──
for (A, B) in [((1, 2, 2), (3, 0, 4)), ((2, -1, 2), (1, 2, 2)), ((3, 4, 0), (4, 0, 3)), ((1, -2, 2), (2, 1, -2))]:
    a, b = Mx(A), Mx(B)
    pr = a.dot(b) / b.norm()
    QS(VA, "m", f"Projection of a = {A[0]}î {'+' if A[1] >= 0 else '−'} {abs(A[1])}ĵ {'+' if A[2] >= 0 else '−'} {abs(A[2])}k̂ on b = {B[0]}î {'+' if B[1] >= 0 else '−'} {abs(B[1])}ĵ {'+' if B[2] >= 0 else '−'} {abs(B[2])}k̂ is",
       pr, [a.dot(b) / a.norm() if a.dot(b) / a.norm() != pr else pr + 1, a.dot(b), a.dot(b) / b.norm() ** 2 if a.dot(b) / b.norm() ** 2 != pr else pr + 2], "(a·b)/|b|.")
for (A, B) in [((1, 1, 0), (0, 1, 1)), ((2, 0, 1), (1, 3, 0)), ((1, 2, 3), (3, 2, 1)), ((1, 0, -1), (2, 2, 1))]:
    ar = Mx(A).cross(Mx(B)).norm()
    QS(VA, "t", f"Area of the parallelogram with adjacent sides a = ({A[0]}, {A[1]}, {A[2]}) and b = ({B[0]}, {B[1]}, {B[2]}) is", ar,
       [ar / 2, Mx(A).cross(Mx(B)).norm() ** 2 if ar ** 2 != ar else ar + 1, sp.Abs(Mx(A).dot(Mx(B)))], "|a × b|.")
for (A, B, Cc) in [((1, 2, 3), (0, 1, 2), (2, 0, 1)), ((1, 1, 1), (1, -1, 0), (0, 1, -1)), ((2, 1, 0), (0, 3, 1), (1, 0, 4))]:
    vol = sp.Abs(Mx([A, B, Cc]).det())
    NUM(VA, "t", f"Volume of the parallelepiped with coterminous edges ({A[0]}, {A[1]}, {A[2]}), ({B[0]}, {B[1]}, {B[2]}) and ({Cc[0]}, {Cc[1]}, {Cc[2]}) is", vol, "|[a b c]| = |det|.")
Q(VA, "t", "If |a| = 3, |b| = 4 and |a + b| = 5, then |a − b| equals", "5", ["1", "7", "√7"], "|a + b|² = 25 = 9 + 16 + 2a·b → a·b = 0.")
Q(VA, "t", "If a, b, c are unit vectors with a + b + c = 0, then a·b + b·c + c·a equals", "−3/2", ["3/2", "0", "−3"], "|a + b + c|² = 3 + 2Σa·b = 0.")
Q(VA, "t", "The vectors 2î − ĵ + k̂, î + 2ĵ − 3k̂ and 3î + λĵ + 5k̂ are coplanar when λ equals", "−4", ["4", "−2", "2"], "Scalar triple product zero.")
lam = sp.symbols("lam"); V(sp.solve(Mx([[2, -1, 1], [1, 2, -3], [3, lam, 5]]).det(), lam)[0], -4)
Q(VA, "t", "If a × b = a × c with a ≠ 0, then", "b − c is parallel to a", ["b = c", "b ⟂ c", "a ⟂ (b − c)"], "a × (b − c) = 0.")
Q(VA, "t", "The angle between a and b if |a × b| = a·b is", "π/4", ["π/3", "π/2", "π/6"], "tan θ = 1.")
Q(VA, "t", "[a + b, b + c, c + a] equals", "2[a b c]", ["[a b c]", "0", "3[a b c]"], "Expand: only two non-zero terms, each [a b c].")
NUM(VA, "t", "If a = î + ĵ + k̂ and b = î − ĵ + 2k̂, then (a × b)·(a × b) equals", Mx([1, 1, 1]).cross(Mx([1, -1, 2])).dot(Mx([1, 1, 1]).cross(Mx([1, -1, 2]))), "|a|²|b|² − (a·b)² = 3·6 − 4 = 14.")
Q(VA, "t", "Unit vector perpendicular to both î + ĵ and ĵ + k̂ is", "(î − ĵ + k̂)/√3", ["(î + ĵ + k̂)/√3", "(î − ĵ − k̂)/√3", "(î + k̂)/√2"], "Cross product (1, −1, 1).")
assert Mx([1, 1, 0]).cross(Mx([0, 1, 1])) == Mx([1, -1, 1])
Q(VA, "t", "If A = î + 2ĵ − k̂ and B = 4î − ĵ + 2k̂, the point dividing AB internally in the ratio 2 : 1 is", "3î + k̂", ["2î + ĵ", "(5î + ĵ + k̂)/2", "3î − k̂"], "(2B + A)/3 = (9, 0, 3)/3.")
assert (2 * Mx([4, -1, 2]) + Mx([1, 2, -1])) / 3 == Mx([3, 0, 1])

# ── 3D geometry ──
for (P, pl) in [((1, 2, 3), (2, -1, 2, 5)), ((0, 0, 0), (3, 4, 12, -26)), ((2, -1, 1), (1, 2, 2, -9)), ((3, 1, -2), (6, -3, 2, 7))]:
    nrm = sq(pl[0] ** 2 + pl[1] ** 2 + pl[2] ** 2)
    dd = sp.Abs(pl[0] * P[0] + pl[1] * P[1] + pl[2] * P[2] + pl[3]) / nrm
    def tm(cf, v): return ("+ " if cf > 0 else "− ") + (str(abs(cf)) if abs(cf) != 1 else "") + v
    eq = f"{pl[0] if pl[0] != 1 else ''}x {tm(pl[1], 'y')} {tm(pl[2], 'z')} {('+ ' if pl[3] > 0 else '− ') + str(abs(pl[3]))} = 0"
    QS(TD, "m", f"Distance of the point ({P[0]}, {P[1]}, {P[2]}) from the plane {eq} is", dd,
       [sp.Abs(pl[0] * P[0] + pl[1] * P[1] + pl[2] * P[2]) / nrm if sp.Abs(pl[0] * P[0] + pl[1] * P[1] + pl[2] * P[2]) / nrm != dd else dd + 1, dd * nrm if dd * nrm != dd else dd + 2, dd / nrm if dd / nrm != dd else dd + 3],
       "|ax₁ + by₁ + cz₁ + d|/√(a² + b² + c²).")
Q(TD, "t", "The angle between the lines (x − 1)/2 = (y + 1)/1 = z/1 and x/1 = (y − 2)/(−1) = (z + 3)/2 is", "π/3", ["π/6", "π/2", "π/4"], "cos θ = (2 − 1 + 2)/(√6·√6) = 1/2.")
V(sp.acos(Rt(3, 6)), pi / 3)
Q(TD, "t", "The shortest distance between r = (î + 2ĵ + k̂) + λ(î − ĵ + k̂) and r = (2î − ĵ − k̂) + μ(2î + ĵ + 2k̂) is", "3/√2", ["3", "√2", "0"], "|(a₂ − a₁)·(b₁ × b₂)|/|b₁ × b₂|.")
b1, b2v, d12 = Mx([1, -1, 1]), Mx([2, 1, 2]), Mx([1, -3, -2])
V(sp.Abs(d12.dot(b1.cross(b2v))) / b1.cross(b2v).norm(), 3 / sq(2))
Q(TD, "t", "The foot of the perpendicular from (1, 2, 3) to the plane x + y + z = 3 is", "(0, 1, 2)", ["(1, 1, 1)", "(2, 3, 4)", "(−1, 0, 1)"], "(1, 2, 3) − t(1, 1, 1) with t = (6 − 3)/3 = 1.")
Q(TD, "t", "The image of (1, 2, 3) in the plane x + y + z = 3 is", "(−1, 0, 1)", ["(0, 1, 2)", "(1, 0, −1)", "(−2, −1, 0)"], "Go twice the foot distance: t = 2.")
Q(TD, "t", "The equation of the plane through (1, 0, 0), (0, 2, 0) and (0, 0, 3) is", "6x + 3y + 2z = 6", ["x + 2y + 3z = 6", "3x + 2y + z = 6", "2x + 3y + 6z = 6"], "Intercept form x/1 + y/2 + z/3 = 1.")
Q(TD, "t", "The line (x − 2)/3 = (y − 1)/2 = (z + 1)/(−1) meets the plane x + y + z = 6 at", "(5, 3, −2)", ["(8, 5, −3)", "(2, 1, −1)", "(11, 7, −4)"], "(2 + 3t) + (1 + 2t) + (−1 − t) = 6 → 4t = 4 → t = 1.")
V(sp.solve((2 + 3 * t) + (1 + 2 * t) + (-1 - t) - 6, t)[0], 1)
NUM(TD, "t", "If the lines (x − 1)/2 = (y + 1)/3 = (z − 1)/4 and (x − 3)/1 = (y − k)/2 = z/1 intersect, then k equals", 4.5, "Equate points and solve; the system is consistent for k = 9/2.")
s_, u_, k_ = sp.symbols("s u k"); sol = sp.solve([1 + 2 * s_ - 3 - u_, -1 + 3 * s_ - k_ - 2 * u_, 1 + 4 * s_ - u_], [s_, u_, k_]); V(sol[k_], Rt(9, 2))
Q(TD, "t", "The direction cosines of the line equally inclined to the three positive axes are", "(1/√3, 1/√3, 1/√3)", ["(1, 1, 1)", "(1/3, 1/3, 1/3)", "(1/√2, 1/√2, 0)"], "l = m = n and l² + m² + n² = 1.")
Q(TD, "t", "If a line makes angles α, β, γ with the axes, then cos 2α + cos 2β + cos 2γ equals", "−1", ["1", "0", "3"], "Σ(2cos² − 1) = 2 − 3.")
Q(TD, "t", "The distance between the parallel planes 2x + y + 2z = 8 and 4x + 2y + 4z + 5 = 0 is", "7/2", ["13/3", "3/2", "13/6"], "Rewrite second as 2x + y + 2z + 5/2 = 0: |−8 − 5/2|/3 = 7/2.")
V(sp.Abs(-8 - Rt(5, 2)) / 3, Rt(7, 2))
Q(TD, "t", "The angle between the line (x − 1)/1 = y/2 = (z + 1)/2 and the plane 2x − y + 2z = 5 is", "sin⁻¹(4/9)", ["cos⁻¹(4/9)", "sin⁻¹(2/9)", "π/2"], "sin θ = |2 − 2 + 4|/(3·3).")
Q(TD, "t", "The plane through the intersection of x + y + z = 1 and 2x + 3y − z + 4 = 0 and parallel to the x-axis is", "y − 3z + 6 = 0", ["y + 3z + 6 = 0", "y − 3z − 6 = 0", "3y − z + 6 = 0"], "(1 + 2λ)x + … with x-coefficient 0 → λ = −1/2.")
lam = Rt(-1, 2); V(sp.expand(-2 * ((x + y + z - 1) + lam * (2 * x + 3 * y - z + 4))), y - 3 * z + 6)
NUM(TD, "t", "The distance of the point (1, −2, 3) from the plane x − y + z = 5 measured parallel to the line x/2 = y/3 = z/(−6) is", 1, "Point (1 + 2t, −2 + 3t, 3 − 6t) on plane: 6 − 7t = 5 → t = 1/7; distance 7|t| = 1.")
V(sp.solve((1 + 2 * t) - (-2 + 3 * t) + (3 - 6 * t) - 5, t)[0] * 7, 1)
