# JEE Main Mathematics batch 7 — third set of computed families. Keys from sympy / exact arithmetic.
from fractions import Fraction as Fr
x, y, t = sp.symbols("x y t", real=True)
Rt, sq, pi, Mx, C, I = sp.Rational, sp.sqrt, sp.pi, sp.Matrix, sp.binomial, sp.I
SR, CQ, SS, MD, PC = ("Sets, Relations and Functions", "Complex Numbers and Quadratic Equations", "Sequences and Series",
                      "Matrices and Determinants", "Permutations and Combinations")
SL, STT, LCD, AD, TR = "Straight Lines", "Statistics", "Limits, Continuity and Differentiability", "Application of Derivatives", "Trigonometric Functions and Equations"


def F(q):
    q = Fr(int(sp.fraction(q)[0]), int(sp.fraction(q)[1])) if not isinstance(q, (int, Fr)) else Fr(q)
    s_ = str(abs(q.numerator)) if q.denominator == 1 else f"{abs(q.numerator)}/{q.denominator}"
    return ("−" if q < 0 else "") + s_


def QF(ch, d, q, val, wrongs, expl):
    w, seen = [], {F(val)}
    for c in list(wrongs) + [val + 1, val - 1, 2 * val, val + 2]:
        s_ = F(c)
        if s_ not in seen: seen.add(s_); w.append(s_)
        if len(w) == 3: break
    Q(ch, d, q, F(val), w, expl)


# Sets: inclusion–exclusion
for (N_, a_, b_, ab) in [(100, 60, 45, 25), (200, 120, 90, 50), (60, 35, 30, 12), (150, 80, 75, 40)]:
    QF(SR, "m", f"In a group of {N_} students, {a_} like tea, {b_} like coffee and {ab} like both. The number who like neither is", N_ - (a_ + b_ - ab),
       [a_ + b_ - ab, a_ - ab, b_ - ab], "n(A ∪ B) = n(A) + n(B) − n(A ∩ B).")
for (n_,) in [(3,), (4,), (5,)]:
    NUM(SR, "t", f"The number of reflexive relations on a set with {n_} elements is 2^k. The value of k is", n_ * n_ - n_, "Diagonal pairs fixed; n² − n others free.")
for (m_, n_) in [(3, 2), (4, 3), (5, 3)]:
    v = sum((-1) ** k_ * C(n_, k_) * (n_ - k_) ** m_ for k_ in range(n_ + 1))
    NUM(SR, "t", f"The number of onto functions from a set of {m_} elements to a set of {n_} elements is", v, "Inclusion–exclusion: Σ(−1)ᵏ ⁿCₖ (n − k)ᵐ.")
for (a_, b_) in [(2, 3), (3, 5), (1, 4), (4, 1)]:
    f = a_ * x + b_; g = x ** 2 + 1
    QF(SR, "m", f"If f(x) = {a_ if a_ != 1 else ''}x + {b_} and g(x) = x² + 1, then (f ∘ g)(2) − (g ∘ f)(0) equals", f.subs(x, g.subs(x, 2)) - g.subs(x, f.subs(x, 0)),
       [g.subs(x, f.subs(x, 2)) - f.subs(x, g.subs(x, 0)), f.subs(x, g.subs(x, 2)), f.subs(x, 2) * g.subs(x, 2) - g.subs(x, f.subs(x, 0))], "(f∘g)(x) = f(g(x)).")

# Complex numbers
for (a_, b_) in [(1, 1), (1, -1), (sq(3), 1), (1, sq(3))]:
    z = a_ + b_ * I
    for n_ in (6, 8):
        v = sp.simplify(sp.expand(z ** n_))
        if v.is_real:
            QF(CQ, "t", f"The value of ({sp.pretty(a_).replace('√', '√') if a_ != 1 else '1'} {'+' if b_ > 0 else '−'} {'' if abs(b_) == 1 else sp.pretty(abs(b_))}i)^{n_} is".replace("  ", " "), v,
               [-v, sp.Abs(z) ** n_ if sp.Abs(z) ** n_ != v else -v * 2, sp.Abs(z) ** (n_ // 2)], "Use polar form r^n (cos nθ + i sin nθ).")
for (n_,) in [(4,), (5,), (6,), (7,)]:
    V(sum(I ** k_ for k_ in range(1, 4 * n_ + 3)), -1 + I)
    Q(CQ, "m", f"i + i² + i³ + … + i^{4 * n_ + 2} equals", "−1 + i", ["0", "1 + i", "−1 − i"], "Groups of four sum to 0; the leftover is i + i².")
for (p_, q_) in [(2, 5), (4, 13), (6, 10), (2, 2), (8, 25)]:
    h, kq = p_ // 2, sq(q_ - p_ ** 2 // 4)
    V(sp.expand((x - (h + kq * I)) * (x - (h - kq * I))), x ** 2 - p_ * x + q_)
    ki = lambda v: "i" if v == 1 else f"{v}i"
    Q(CQ, "m", f"The roots of x² − {p_}x + {q_} = 0 are", f"{h} ± {ki(kq)}", [f"−{h} ± {ki(kq)}", f"{kq} ± {ki(h)}" if kq != h else f"{h} ± {ki(2 * kq)}", f"{h + 1} ± {ki(kq)}"], "x = [p ± √(p² − 4q)]/2 with a negative discriminant.")
# Sequences
for (a_, r_, n_) in [(2, 3, 6), (5, 2, 8), (1, 4, 5), (3, -2, 7)]:
    QF(SS, "m", f"Sum of the first {n_} terms of the GP {a_}, {a_ * r_}, {a_ * r_ ** 2}, … is", Rt(a_ * (r_ ** n_ - 1), r_ - 1),
       [Rt(a_ * (r_ ** (n_ - 1) - 1), r_ - 1), Rt(a_ * (r_ ** n_ - 1), r_ + 1), a_ * r_ ** (n_ - 1)], "a(rⁿ − 1)/(r − 1).")
for (a_, b_) in [(4, 9), (2, 8), (9, 16), (3, 27)]:
    QF(SS, "m", f"If A and G are the arithmetic and geometric means of {a_} and {b_}, then A − G equals", Rt(a_ + b_, 2) - sq(a_ * b_), [Rt(a_ + b_, 2), sq(a_ * b_), Rt(b_ - a_, 2)], "A − G = (√b − √a)²/2.")
for (n_,) in [(10,), (20,), (15,)]:
    NUM(SS, "t", f"The sum 1² + 2² + … + {n_}² equals", n_ * (n_ + 1) * (2 * n_ + 1) // 6, "n(n + 1)(2n + 1)/6.")
for (n_,) in [(10,), (8,)]:
    NUM(SS, "t", f"The sum 1³ + 2³ + … + {n_}³ equals", (n_ * (n_ + 1) // 2) ** 2, "[n(n + 1)/2]².")

# Matrices
for M_ in [Mx([[2, 1], [3, 4]]), Mx([[1, -2], [3, 5]]), Mx([[4, 3], [2, 1]]), Mx([[3, -1], [2, 2]])]:
    a_, b_, c_, d_ = list(M_)
    tr, dt = a_ + d_, M_.det()
    assert M_ ** 2 - tr * M_ + dt * sp.eye(2) == sp.zeros(2)
    Q(MD, "t", f"For A = [[{a_}, {b_}], [{c_}, {d_}]], A² − kA + {dt}I = O. The value of k is".replace("[[", "[").replace("]]", "]").replace("-", "−"), str(tr).replace("-", "−"),
      [str(dt).replace("-", "−"), str(-tr).replace("-", "−"), str(a_ * d_).replace("-", "−") if a_ * d_ != tr else str(tr + 1)], "Cayley–Hamilton: A² − (tr A)A + |A|I = O.")
for (k_,) in [(2,), (3,), (4,)]:
    A_ = Mx([[1, k_], [0, 1]])
    for n_ in (5,):
        NUM(MD, "t", f"If A = [1, {k_}; 0, 1], then the (1, 2) entry of A^{n_ + k_} is", (A_ ** (n_ + k_))[0, 1], "Aⁿ = [1, nk; 0, 1].")

# Permutations
for (n_, r_) in [(5, 3), (6, 2), (7, 3)]:
    NUM(PC, "t", f"The number of {r_}-digit numbers with distinct digits that can be formed from the digits 1 to {n_ + 2} is", sp.ff(n_ + 2, r_), f"ⁿPᵣ with n = {n_ + 2}.")
for n_ in (5, 6, 7):
    NUM(PC, "t", f"The number of ways {n_} people can sit around a round table is", math.factorial(n_ - 1), "(n − 1)!.")

# Straight lines
for (a_, b_) in [(3, 4), (5, 12), (6, 8), (2, 5)]:
    QF(SL, "m", f"The area of the triangle formed by the line x/{a_} + y/{b_} = 1 and the coordinate axes is", Rt(a_ * b_, 2), [a_ * b_, Rt(a_ + b_, 2), Rt(a_ * b_, 4)], "½ab.")
for (m1, m2) in [(1, 4), (2, -1), (Rt(1, 2), 3)]:
    tn = sp.Abs((m1 - m2) / (1 + m1 * m2))
    QF(SL, "t", f"The tangent of the acute angle between lines with slopes {F(m1)} and {F(m2)} is", tn, [sp.Abs(m1 - m2), sp.Abs((m1 - m2) / (1 - m1 * m2)) if 1 - m1 * m2 else tn + 1, 1 / tn], "|(m₁ − m₂)/(1 + m₁m₂)|.")

# Statistics
for data in [(10, 20, 30, 40, 50), (6, 8, 10, 12, 14, 16), (1, 3, 5, 7, 9, 11, 13)]:
    mu = Fr(sum(data), len(data)); md = sum(abs(v - mu) for v in data) / len(data)
    QF(STT, "t", f"The mean deviation about the mean of {', '.join(map(str, data))} is", md, [sum((v - mu) ** 2 for v in data) / len(data), mu, md * 2], "Σ|x − x̄|/n.")

# Trig values
for (a_, b_, c_) in [(5, 12, 13), (8, 15, 17), (7, 24, 25), (3, 4, 5)]:
    QF(TR, "t", f"If tan θ = {a_}/{b_} and θ lies in the third quadrant, then sin θ + cos θ equals", Rt(-(a_ + b_), c_), [Rt(a_ + b_, c_), Rt(b_ - a_, c_), Rt(a_ - b_, c_)], "Both sin and cos negative in Q3.")
