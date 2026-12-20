# JEE Main Mathematics batch 7 — trigonometry, inverse trig, statistics, probability. Keys from sympy / exact enumeration.
from itertools import product, combinations, permutations
from fractions import Fraction as Fr
import statistics as st
x, t = sp.symbols("x t", real=True)
Rt, sq, pi = sp.Rational, sp.sqrt, sp.pi
sin, cos, tan, atan, asin, acos = sp.sin, sp.cos, sp.tan, sp.atan, sp.asin, sp.acos
TR, IT, STT, PR = "Trigonometric Functions and Equations", "Inverse Trigonometric Functions", "Statistics", "Probability"


def F(q):
    q = Fr(q)
    return str(q.numerator) if q.denominator == 1 else f"{q.numerator}/{q.denominator}"


def QF(ch, d, q, val, wrongs, expl):
    Q(ch, d, q, F(val), [F(w) for w in wrongs], expl)


# ── Trigonometry ──
V(sin(pi / 12) * cos(pi / 12), Rt(1, 4))
Q(TR, "m", "The value of sin 15° cos 15° is", "1/4", ["1/2", "√3/4", "1/8"], "½ sin 30°.")
V(sp.simplify(cos(pi / 5) * cos(2 * pi / 5)), Rt(1, 4))
Q(TR, "t", "cos 36° cos 72° equals", "1/4", ["1/2", "1/8", "√5/4"], "Multiply and divide by 2 sin 36° repeatedly.")
V(sp.N(cos(pi / 9) * cos(2 * pi / 9) * cos(4 * pi / 9) - Rt(1, 8), 40).round(25), 0)
Q(TR, "t", "cos 20° cos 40° cos 80° equals", "1/8", ["1/4", "1/16", "√3/8"], "sin 8θ/(8 sin θ) with θ = 20°: sin 160°/(8 sin 20°).")
V(sp.N(tan(pi / 9) * tan(2 * pi / 9) * tan(4 * pi / 9) - sq(3), 30).round(20), 0)
Q(TR, "t", "tan 20° tan 40° tan 80° equals", "√3", ["1", "1/√3", "3"], "tan θ tan(60° − θ) tan(60° + θ) = tan 3θ.")
NUM(TR, "t", "The number of solutions of sin 2x = cos x in [0, 2π] is", len(sp.solveset(sin(2 * x) - cos(x), x, sp.Interval(0, 2 * pi))), "cos x(2 sin x − 1) = 0: x = π/2, 3π/2, π/6, 5π/6.")
NUM(TR, "t", "The number of solutions of tan x + sec x = 2 cos x in [0, 2π] is", 2, "1 + sin x = 2cos²x = 2 − 2sin²x → sin x = 1/2 (sin x = −1 rejected as sec undefined).")
V(sp.solve(2 * t ** 2 + t - 1, t), [Rt(1, 2), -1])
Q(TR, "t", "The maximum value of 3 sin x + 4 cos x + 5 is", "10", ["12", "8", "7"], "√(9 + 16) + 5.")
Q(TR, "t", "The minimum value of 9 sin²x + 16 cosec²x is (sin x ≠ 0)", "25", ["24", "16", "7"], "Function of u = sin²x ∈ (0, 1] decreasing: minimum at u = 1 (AM–GM 24 not attained).")
u = sp.symbols("u", positive=True); V(sp.Min(*[(9 * u + 16 / u).subs(u, 1)]), 25)
Q(TR, "t", "If tan A = 1/2 and tan B = 1/3, then A + B equals", "π/4", ["π/3", "π/6", "π/2"], "tan(A + B) = (5/6)/(1 − 1/6) = 1.")
Q(TR, "t", "The general solution of 2cos²x + 3 sin x = 0 is", "x = nπ + (−1)ⁿ(−π/6)", ["x = nπ + (−1)ⁿ(π/6)", "x = 2nπ ± π/3", "x = nπ − π/6"], "2 − 2sin²x + 3sin x = 0 → sin x = −1/2.")
assert set(sp.solve(2 - 2 * t ** 2 + 3 * t, t)) == {Rt(-1, 2), 2}
Q(TR, "t", "In a triangle ABC, if a = 3, b = 5 and c = 7, then angle C equals", "2π/3", ["π/3", "5π/6", "π/2"], "cos C = (9 + 25 − 49)/30 = −1/2.")
Q(TR, "t", "The period of f(x) = |sin x| + |cos x| is", "π/2", ["π", "2π", "π/4"], "Both shift into each other after π/2.")
Q(TR, "t", "The range of f(x) = sin x + cos x is", "[−√2, √2]", ["[−2, 2]", "[−1, 1]", "[0, √2]"], "√2 sin(x + π/4).")
Q(TR, "t", "If sin x + sin²x = 1, then cos²x + cos⁴x equals", "1", ["0", "2", "−1"], "sin x = cos²x so cos²x + sin²x = 1.")
Q(TR, "t", "sin²(π/8) + sin²(3π/8) + sin²(5π/8) + sin²(7π/8) equals", "2", ["1", "4", "3/2"], "Pairs complementary: sin² + cos² = 1 twice.")
V(sum(sin(k * pi / 8) ** 2 for k in (1, 3, 5, 7)), 2)
NUM(TR, "t", "If cos x = 3/5 with x in the fourth quadrant, then 25 sin 2x equals", -24, "sin x = −4/5; sin 2x = −24/25.")
Q(TR, "t", "tan 3A − tan 2A − tan A equals", "tan 3A tan 2A tan A", ["0", "tan A tan 2A", "1"], "tan 3A = tan(2A + A) and cross-multiply.")
V(sp.N((tan(3 * x) - tan(2 * x) - tan(x) - tan(3 * x) * tan(2 * x) * tan(x)).subs(x, Rt(3, 10)), 30).round(20), 0)
Q(TR, "t", "In ΔABC, if a cos A = b cos B, the triangle is", "isosceles or right-angled", ["equilateral", "right-angled only", "isosceles only"], "sin 2A = sin 2B → A = B or A + B = π/2.")
Q(TR, "t", "The number of solutions of sin x = x/10 is", "7", ["5", "6", "8"], "Count intersections of y = sin x with the line through the origin of slope 1/10 for |x| ≤ 10.")
_g = [i / 2000 for i in range(-24000, 24001)]
V(sum(1 for a_, b_ in zip(_g, _g[1:]) if (math.sin(a_) - a_ / 10) * (math.sin(b_) - b_ / 10) < 0) + 1, 7)  # +1 for the root x = 0 on a grid point
Q(TR, "t", "In ΔABC with a = 2, b = 2√3 and A = 30°, angle B can be", "60° or 120°", ["60° only", "120° only", "90°"], "sin B = b sin A/a = √3/2; ambiguous case.")

# ── Inverse trigonometric functions ──
for lab, expr, key, w, ex in [
    ("tan⁻¹1 + tan⁻¹2 + tan⁻¹3", atan(1) + atan(2) + atan(3), "π", ["π/2", "3π/4", "2π"], "tan⁻¹2 + tan⁻¹3 = 3π/4 (sum > π/2 branch)."),
    ("sin⁻¹(3/5) + sin⁻¹(4/5)", asin(Rt(3, 5)) + asin(Rt(4, 5)), "π/2", ["π/3", "π", "π/4"], "sin⁻¹(3/5) = cos⁻¹(4/5)."),
    ("2 tan⁻¹(1/3) + tan⁻¹(1/7)", 2 * atan(Rt(1, 3)) + atan(Rt(1, 7)), "π/4", ["π/2", "π/3", "3π/4"], "2tan⁻¹(1/3) = tan⁻¹(3/4); then (3/4 + 1/7)/(1 − 3/28) = 1."),
    ("cos⁻¹(−1/2) − sin⁻¹(−1/2)", acos(Rt(-1, 2)) - asin(Rt(-1, 2)), "5π/6", ["π/2", "π/6", "π"], "2π/3 + π/6."),
    ("cot⁻¹(−1)", sp.acot(-1) if sp.acot(-1) > 0 else sp.acot(-1) + pi, "3π/4", ["−π/4", "π/4", "−3π/4"], "Principal range of cot⁻¹ is (0, π)."),
    ("sin⁻¹(sin 5π/6)", asin(sin(5 * pi / 6)), "π/6", ["5π/6", "−π/6", "π/3"], "sin⁻¹ lies in [−π/2, π/2]."),
    ("cos⁻¹(cos 7π/6)", acos(cos(7 * pi / 6)), "5π/6", ["7π/6", "π/6", "−5π/6"], "cos⁻¹ lies in [0, π]: cos(7π/6) = cos(5π/6)."),
    ("tan⁻¹(tan 3π/4)", atan(tan(3 * pi / 4)), "−π/4", ["3π/4", "π/4", "−3π/4"], "tan⁻¹ lies in (−π/2, π/2).")]:
    V(expr, sp.sympify(key.replace("π", "*pi").replace("−", "-").lstrip("*").replace("-*", "-")))
    Q(IT, "t", f"The value of {lab} is", key, w, ex)
Q(IT, "t", "The domain of sin⁻¹(2x − 1) is", "[0, 1]", ["[−1, 1]", "[−1, 0]", "[0, 2]"], "−1 ≤ 2x − 1 ≤ 1.")
Q(IT, "t", "The domain of cos⁻¹(log₂x) is", "[1/2, 2]", ["[−1, 1]", "(0, 2]", "[1, 2]"], "−1 ≤ log₂x ≤ 1.")
Q(IT, "t", "If sin⁻¹x + sin⁻¹y = 2π/3, then cos⁻¹x + cos⁻¹y equals", "π/3", ["2π/3", "π/6", "π"], "Sum of the two identities is π.")
Q(IT, "t", "The solution of tan⁻¹(x + 1) + tan⁻¹(x − 1) = tan⁻¹(8/31) is", "x = 1/4", ["x = −8", "x = 1/4 or −8", "x = 4"], "2x/(2 − x²) = 8/31 → 4x² + 31x − 8 = 0; x = −8 makes the LHS negative, so it is rejected.")
V(sp.solve(4 * x ** 2 + 31 * x - 8, x), [-8, Rt(1, 4)])
V(atan(Rt(5, 4)) + atan(Rt(-3, 4)) - atan(Rt(8, 31)), 0)
Q(IT, "t", "sin(cot⁻¹(tan(cos⁻¹x))) for 0 < x < 1 equals", "x", ["√(1 − x²)", "1/x", "x/√(1 − x²)"], "tan(cos⁻¹x) = cot(π/2 − cos⁻¹x) → cot⁻¹ of it is sin⁻¹x.")
Q(IT, "t", "The range of f(x) = sin⁻¹x + cos⁻¹x + tan⁻¹x is", "[π/4, 3π/4]", ["[0, π]", "(π/4, 3π/4)", "[−π/4, 3π/4]"], "π/2 + tan⁻¹x on [−1, 1].")
NUM(IT, "t", "If cos⁻¹x − cos⁻¹(y/2) = α, then 4x² − 4xy cos α + y² equals k sin²α. The value of k is", 4, "Standard elimination: 4x² − 4xy cos α + y² = 4 sin²α.")
xx, yy, al = Rt(3, 5), Rt(1, 2), acos(Rt(3, 5)) - acos(Rt(1, 4))
V(sp.simplify(4 * xx ** 2 - 4 * xx * yy * cos(al) + yy ** 2 - 4 * sin(al) ** 2), 0)
Q(IT, "t", "The value of cot(Σ_{n=1}^{3} cot⁻¹(1 + n + n²)) is", "5/3", ["3/5", "3", "1/3"], "cot⁻¹(1 + n(n + 1)) = tan⁻¹(n + 1) − tan⁻¹n; sum = tan⁻¹4 − tan⁻¹1 = tan⁻¹(3/5).")
V(sp.simplify(sp.cot(sum(sp.acot(1 + n + n * n) for n in (1, 2, 3)))), Rt(5, 3))
Q(IT, "t", "The number of real solutions of tan⁻¹√(x(x + 1)) + sin⁻¹√(x² + x + 1) = π/2 is", "2", ["0", "1", "infinitely many"], "Need x² + x = 0 for the domain and sum: x = 0, −1.")

# ── Statistics ──
for data in [(2, 4, 6, 8, 10), (3, 7, 7, 9, 14), (1, 2, 3, 4, 5, 6), (5, 5, 9, 11, 15), (4, 8, 10, 12, 16)]:
    mu = Fr(sum(data), len(data)); var = sum((Fr(v) - mu) ** 2 for v in data) / len(data)
    QF(STT, "m" if len(data) == 5 else "t", f"The variance of the data {', '.join(map(str, data))} is", var,
       [sum((Fr(v) - mu) ** 2 for v in data) / (len(data) - 1), Fr(sum(v * v for v in data), len(data)), sum(abs(Fr(v) - mu) for v in data) / len(data)],
       "σ² = Σ(x − x̄)²/n (population variance).")
for (n_, s1, s2) in [(10, 60, 400), (8, 40, 240), (5, 30, 200), (20, 100, 600)]:
    mu = Fr(s1, n_); var = Fr(s2, n_) - mu * mu
    QF(STT, "t", f"For {n_} observations, Σxᵢ = {s1} and Σxᵢ² = {s2}. The variance is", var, [Fr(s2, n_), Fr(s2, n_) - mu, Fr(s2 - s1 * s1 // n_, n_ - 1) if Fr(s2 - s1 * s1 // n_, n_ - 1) != var else var + 1],
       "σ² = Σx²/n − (Σx/n)².")
Q(STT, "t", "If each observation is multiplied by 3 and then 5 is added, the new standard deviation is", "3 times the old", ["3 times the old plus 5", "9 times the old", "unchanged"], "SD ignores shifts and scales by |a|.")
Q(STT, "t", "The mean deviation about the mean of 3, 10, 10, 4, 7, 10, 5 is", "18/7", ["17/7", "2", "3"], "Mean 7; Σ|x − 7| = 4 + 3 + 3 + 3 + 0 + 3 + 2 = 18.")
V(sum(abs(v - 7) for v in (3, 10, 10, 4, 7, 10, 5)), 18)
V((121 - (5 * (Rt(26, 5) + 16) - 41)) / 2, 28)
NUM(STT, "t", "The mean of 5 observations is 4 and their variance is 5.2. If three of them are 1, 2 and 6, the product of the other two is", 28, "Remaining sum 11; Σx² = 5(5.2 + 16) = 106, so the other two have squares summing to 65; ab = (121 − 65)/2.")
Q(STT, "t", "The median of the first 10 prime numbers is", "12", ["11", "13", "12.5"], "Primes up to 29: middle two are 11 and 13.")
Q(STT, "t", "The mean of 100 observations is 50 and SD 10. If 5 is subtracted from each and the result divided by 4, the new mean and SD are", "11.25 and 2.5", ["11.25 and 10", "45 and 2.5", "12.5 and 2.5"], "(50 − 5)/4 and 10/4.")
Q(STT, "t", "Variance of the first n natural numbers is", "(n² − 1)/12", ["(n + 1)/2", "n(n + 1)/12", "(n² + 1)/12"], "Σi²/n − ((n + 1)/2)².")
nn = sp.symbols("n", positive=True, integer=True); V(sp.simplify(sp.summation(x ** 2, (x, 1, nn)) / nn - ((nn + 1) / 2) ** 2 - (nn ** 2 - 1) / 12), 0)
NUM(STT, "t", "The mean of 2, 4, 6, …, 40 (first 20 even numbers) is", 21, "2·(21/2).")
NUM(STT, "t", "The variance of 2, 4, 6, …, 20 is", 33, "4 × variance of 1…10 = 4 × 99/12.")
V(4 * Rt(99, 12), 33)
Q(STT, "t", "If the mean of a, b, c is 6 and of a², b², c² is 40, the SD of a, b, c is", "2", ["4", "√40", "√6"], "σ² = 40 − 36.")
Q(STT, "t", "The coefficient of variation of a data set with mean 40 and variance 64 is", "20%", ["16%", "160%", "8%"], "CV = σ/x̄ × 100 = 8/40 × 100.")
Q(STT, "t", "Two data sets each of size 5 have variances 4 and 5 and means 2 and 4. The variance of the combined data is", "11/2", ["9/2", "13/2", "5"], "Σx² = 5(4 + 4) + 5(5 + 16) = 145; mean 3: 145/10 − 9 = 5.5.")
V(Rt(145, 10) - 9, Rt(11, 2))

# ── Probability ──
dice2 = list(product(range(1, 7), repeat=2))
def pd(cond): return Fr(sum(1 for p in dice2 if cond(p)), 36)
for txt, cond, w in [("the sum is 8", lambda p: sum(p) == 8, [Fr(1, 6), Fr(1, 9), Fr(7, 36)]),
                     ("the sum is a prime number", lambda p: sp.isprime(sum(p)), [Fr(1, 2), Fr(7, 18), Fr(13, 36)]),
                     ("the product is a perfect square", lambda p: sq(p[0] * p[1]).is_integer, [Fr(1, 6), Fr(1, 4), Fr(5, 18)]),
                     ("the sum is divisible by 4", lambda p: sum(p) % 4 == 0, [Fr(1, 3), Fr(7, 36), Fr(5, 18)]),
                     ("the two numbers differ by at least 2", lambda p: abs(p[0] - p[1]) >= 2, [Fr(1, 2), Fr(2, 3), Fr(4, 9)]),
                     ("the maximum of the two numbers is 4", lambda p: max(p) == 4, [Fr(1, 6), Fr(1, 4), Fr(1, 9)])]:
    QF(PR, "t", f"Two fair dice are thrown. The probability that {txt} is", pd(cond), [v if v != pd(cond) else v + Fr(1, 36) for v in w], "Count favourable cases out of 36.")
cards = list(combinations(range(52), 2))
V(Rt(4 * 3, 52 * 51), Rt(1, 221))
Q(PR, "t", "Two cards are drawn without replacement. The probability that both are aces is", "1/221", ["1/169", "1/26", "2/221"], "(4/52)(3/51).")
Q(PR, "t", "A and B are independent with P(A) = 0.3 and P(B) = 0.4. P(A ∪ B) equals", "0.58", ["0.7", "0.12", "0.82"], "0.3 + 0.4 − 0.12.")
Q(PR, "t", "If P(A) = 0.4, P(B) = 0.5 and P(A ∩ B) = 0.2, then P(A | B′) equals", "0.4", ["0.2", "0.5", "0.6"], "P(A ∩ B′)/P(B′) = 0.2/0.5.")
Q(PR, "t", "A bag has 4 red and 6 black balls. Three are drawn without replacement. The probability that exactly two are red is", "3/10", ["2/5", "1/5", "9/25"], "⁴C₂·⁶C₁/¹⁰C₃ = 36/120.")
V(sp.binomial(4, 2) * 6 / sp.binomial(10, 3), Rt(3, 10))
Q(PR, "t", "Urn I has 2 white and 3 black balls; urn II has 4 white and 1 black. An urn is chosen at random and a ball drawn is white. The probability that it came from urn I is", "1/3", ["2/5", "1/2", "2/3"], "Bayes: (1/2·2/5)/(1/2·2/5 + 1/2·4/5).")
V((Rt(1, 2) * Rt(2, 5)) / (Rt(1, 2) * Rt(2, 5) + Rt(1, 2) * Rt(4, 5)), Rt(1, 3))
Q(PR, "t", "A test detects a disease with probability 0.99 when present and gives a false positive with probability 0.02. If 1% of people have it, P(disease | positive) is", "1/3", ["0.99", "0.5", "1/101"], "0.0099/(0.0099 + 0.0198).")
V(Rt(99, 10000) / (Rt(99, 10000) + Rt(198, 10000)), Rt(1, 3))
for (n_, p_, k_) in [(5, Rt(1, 2), 3), (4, Rt(1, 3), 2), (6, Rt(1, 2), 4), (5, Rt(1, 5), 1)]:
    val = sp.binomial(n_, k_) * p_ ** k_ * (1 - p_) ** (n_ - k_)
    Q(PR, "t", f"In {n_} independent trials with success probability {F(p_)}, the probability of exactly {k_} successes is", F(val),
      [F(p_ ** k_ * (1 - p_) ** (n_ - k_)), F(sp.binomial(n_, k_) * p_ ** k_), F(sp.binomial(n_, k_) * p_ ** (n_ - k_) * (1 - p_) ** k_) if sp.binomial(n_, k_) * p_ ** (n_ - k_) * (1 - p_) ** k_ != val else F(val * 2)],
      "ⁿCₖ pᵏ qⁿ⁻ᵏ.")
Q(PR, "t", "The mean and variance of a binomial distribution are 4 and 2. P(X = 1) equals", "1/32", ["1/16", "1/256", "1/8"], "q = 1/2, n = 8: 8/256.")
V(8 * Rt(1, 2) ** 8, Rt(1, 32))
NUM(PR, "t", "A random variable X has P(X = k) = c·k for k = 1, 2, 3, 4. The value of 10c is", 1, "c(1 + 2 + 3 + 4) = 1.")
NUM(PR, "t", "For X with P(X = 0) = 1/4, P(X = 1) = 1/2, P(X = 2) = 1/4, the variance of X equals (decimal)", 0.5, "E(X) = 1, E(X²) = 3/2.")
Q(PR, "t", "The probability that a leap year chosen at random has 53 Sundays is", "2/7", ["1/7", "3/7", "53/366"], "Two extra days: 7 equally likely pairs, 2 contain Sunday.")
Q(PR, "t", "Three persons A, B, C hit a target with probabilities 1/2, 1/3, 1/4. The probability that the target is hit is", "3/4", ["1/24", "13/12", "1/4"], "1 − (1/2)(2/3)(3/4).")
Q(PR, "t", "A and B toss a coin alternately, A first; the first to get a head wins. P(A wins) is", "2/3", ["1/2", "1/3", "3/4"], "(1/2)/(1 − 1/4).")
NUM(PR, "t", "The minimum number of times a fair coin must be tossed so that the probability of at least one head is at least 0.99 is", 7, "1 − (1/2)ⁿ ≥ 0.99 → 2ⁿ ≥ 100.")
V(min(n for n in range(1, 20) if 1 - Rt(1, 2) ** n >= Rt(99, 100)), 7)
Q(PR, "t", "Four persons are chosen at random from 3 men, 2 women and 4 children. The probability that exactly 2 are children is", "10/21", ["5/21", "4/9", "2/7"], "⁴C₂·⁵C₂/⁹C₄ = 60/126.")
V(sp.binomial(4, 2) * sp.binomial(5, 2) / sp.binomial(9, 4), Rt(10, 21))
Q(PR, "t", "The letters of ASSASSIN are arranged at random. The probability that all S's are together is", "1/14", ["1/7", "4/35", "1/28"], "5!/(2!) ÷ 8!/(4!2!) = 60/840.")
V(Rt(math.factorial(5) // 2, math.factorial(8) // (24 * 2)), Rt(1, 14))
