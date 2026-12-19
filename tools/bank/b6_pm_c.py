"""Batch 6 — JEE Physics + Maths C (19 Dec 2026): statement pairs, counts and more checked numericals."""
import math
import sympy as sp
from b6_twostate import two, count
from b6_physics_jee import add as addP, num as numP, P as _P, UM, KIN, LM, WEP, ROT, GR, MPF, TPM, TD, KT, OSC, WV, ES, CE, MCM, MM, EMI, AC, EMW, RO, WO, DN, AT, NU, SE, EX
from b6_maths_jee import add as addM, V, SR, CQ, MD, PC, BT, SS, LCD, DF, AD, II, DI, AI, DE, SL, CI, CS, VA, TD as TDG, ST, PR, TF, IT
from b6_chem_neet import f

x = sp.symbols("x", real=True)
Rt, sq, pi = sp.Rational, sp.sqrt, sp.pi


def TP(ch, s1, v1, s2, v2, e): two("JEE", "Physics", ch, s1, v1, s2, v2, e)
def CP(ch, stem, items, e): count("JEE", "Physics", ch, stem, items, e)
def TM(ch, s1, v1, s2, v2, e): two("JEE", "Mathematics", ch, s1, v1, s2, v2, e)


# ── Physics statement pairs ──
TP(KIN, "For a projectile, the horizontal component of velocity stays constant (no air drag).", True, "At the highest point, the speed of a projectile is zero.", False, "Speed is u cos θ at the top.")
TP(LM, "Static friction can be less than or equal to μₛN.", True, "Kinetic friction depends on the area of contact.", False, "It is independent of contact area.")
TP(WEP, "In an elastic collision both momentum and kinetic energy are conserved.", True, "In an inelastic collision momentum is not conserved.", False, "Momentum is conserved in all collisions (no external force).")
TP(ROT, "Angular momentum is conserved when net external torque is zero.", True, "A solid sphere and a hollow sphere of equal mass and radius rolling down the same incline reach the bottom together.", False, "The solid sphere reaches first (smaller I/MR²).")
TP(GR, "Orbital speed of a satellite does not depend on its mass.", True, "Geostationary satellites orbit in the polar plane.", False, "They orbit in the equatorial plane.")
TP(MPF, "Bernoulli's principle is based on conservation of energy.", True, "Viscosity of liquids increases with temperature.", False, "Viscosity of liquids decreases with temperature.")
TP(TPM, "Water has maximum density at 4 °C.", True, "Good absorbers of radiation are poor emitters.", False, "Kirchhoff's law: good absorbers are good emitters.")
TP(TD, "In an isothermal process for an ideal gas, ΔU = 0.", True, "In an adiabatic process, heat exchanged is non-zero.", False, "Adiabatic: Q = 0.")
TP(KT, "Average kinetic energy per molecule depends only on temperature.", True, "At the same temperature, H₂ and O₂ molecules have the same rms speed.", False, "v_rms ∝ 1/√M.")
TP(OSC, "In SHM, acceleration is maximum at the extreme positions.", True, "In SHM, velocity is maximum at the extreme positions.", False, "Velocity is maximum at the mean position.")
TP(WV, "Sound waves in air are longitudinal.", True, "Speed of sound in air increases with humidity.", True, "Moist air is less dense.")
TP(ES, "Electric field lines never intersect.", True, "Electric field lines form closed loops in electrostatics.", False, "They start on + and end on − charges.")
TP(ES, "The capacitance of a parallel-plate capacitor increases when a dielectric is inserted.", True, "Energy stored in an isolated charged capacitor increases on inserting a dielectric.", False, "With Q fixed, U = Q²/2C decreases.")
TP(CE, "Kirchhoff's junction rule is based on conservation of charge.", True, "Kirchhoff's loop rule is based on conservation of momentum.", False, "Loop rule: conservation of energy.")
TP(MCM, "A magnetic force does no work on a moving charge.", True, "A charged particle moving parallel to B experiences maximum force.", False, "F = qvB sin θ = 0 for θ = 0.")
TP(MM, "Ferromagnetism disappears above the Curie temperature.", True, "Diamagnetic materials are strongly attracted by magnets.", False, "They are weakly repelled.")
TP(EMI, "Lenz's law follows from conservation of energy.", True, "Eddy currents are reduced by using a laminated core.", True, "Laminations increase resistance to eddy currents.")
TP(AC, "At resonance in a series LCR circuit, the impedance is minimum.", True, "At resonance, the current lags the voltage by 90°.", False, "Current and voltage are in phase.")
TP(EMW, "Electromagnetic waves do not need a medium.", True, "In an EM wave E and B are in phase and mutually perpendicular.", True, "Both perpendicular to propagation.")
TP(RO, "A convex mirror always forms a virtual, erect and diminished image of a real object.", True, "Total internal reflection can occur when light goes from rarer to denser medium.", False, "It needs denser → rarer.")
TP(WO, "Interference needs coherent sources.", True, "In YDSE, using white light gives a central white fringe.", True, "All wavelengths have zero path difference at the centre.")
TP(DN, "Photoelectric current depends on the intensity of light.", True, "Maximum kinetic energy of photoelectrons depends on intensity.", False, "KE_max depends on frequency only.")
TP(AT, "In Rutherford's experiment, most α-particles passed undeflected.", True, "Bohr's model explains the spectra of multi-electron atoms.", False, "It works only for hydrogen-like species.")
TP(NU, "Nuclear forces are short-range and charge-independent.", True, "Binding energy per nucleon is maximum for uranium.", False, "Maximum near Fe-56.")
TP(SE, "In an n-type semiconductor, electrons are majority carriers.", True, "Doping silicon with boron makes it n-type.", False, "Boron (trivalent) makes p-type.")
TP(SE, "In forward bias, the depletion layer becomes thinner.", True, "In reverse bias, a large current flows due to majority carriers.", False, "Only a small current due to minority carriers.")
TP(UM, "Angle has no dimensions but has a unit (radian).", True, "Strain has both dimensions and units.", False, "Strain is dimensionless and unitless.")

CP(UM, "How many of the following pairs have the same dimensions?",
   [("Work and torque", True), ("Impulse and momentum", True), ("Stress and pressure", True), ("Force and power", False), ("Planck's constant and angular momentum", True)], "Only force and power differ.")
CP(EMW, "How many of the following are electromagnetic waves?",
   [("X-rays", True), ("Microwaves", True), ("Radio waves", True), ("Sound waves", False), ("γ-rays", True)], "Sound is a mechanical wave.")
CP(SE, "How many of the following gates are universal gates?",
   [("NAND", True), ("NOR", True), ("AND", False), ("OR", False), ("XOR", False)], "Only NAND and NOR.")
CP(MM, "How many of the following are ferromagnetic at room temperature?",
   [("Iron", True), ("Cobalt", True), ("Nickel", True), ("Copper", False), ("Aluminium", False)], "Cu is diamagnetic, Al paramagnetic.")
CP(TD, "How many of the following are state functions?",
   [("Internal energy", True), ("Entropy", True), ("Enthalpy", True), ("Work", False), ("Heat", False)], "Work and heat depend on path.")
CP(NU, "How many of the following are conserved in nuclear reactions?",
   [("Charge", True), ("Mass number", True), ("Total energy (including rest-mass energy)", True), ("Linear momentum", True), ("Number of protons", False)], "Protons can change into neutrons (β decay).")

# ── more physics numericals ──
numP(KIN, "tough", "A car accelerates uniformly from 10 m s⁻¹ to 30 m s⁻¹ over 200 m. Its acceleration is", (900 - 100) / 400, [0.1, 1, 4], "v² = u² + 2as → a = 800/400 = 2 m s⁻².", " m s⁻²", 2)
numP(LM, "tough", "A 4 kg block on a rough floor (μ = 0.25, g = 10) is pulled by 20 N horizontally. Its acceleration is", (20 - 0.25 * 40) / 4, [5, 2.25, 0], "(20 − 10)/4 = 2.5 m s⁻².", " m s⁻²")
numP(WEP, "tough", "A 2 kg body falls from 20 m (g = 10). Its kinetic energy just before hitting the ground is", 2 * 10 * 20, [200, 40, 800], "KE = mgh = 400 J.", " J", 2)
numP(ROT, "tough", "Radius of gyration of a solid sphere of radius 5 cm about a diameter is", 5 * math.sqrt(2 / 5), [5 * math.sqrt(2 / 3), 5 / math.sqrt(2), 5 * 2 / 5], "k = R√(2/5) ≈ 3.16 cm.", " cm")
numP(GR, "tough", "Orbital speed of a satellite close to Earth's surface (g = 9.8, R = 6.4 × 10⁶ m) is", math.sqrt(9.8 * 6.4e6) / 1000, [math.sqrt(2 * 9.8 * 6.4e6) / 1000, 3.07, 9.8],
     "v = √(gR) ≈ 7.92 km s⁻¹.", " km s⁻¹")
numP(TPM, "tough", "Two rods of equal length and area, conductivities K and 2K, are joined in series. Equivalent conductivity is", 2 * 1 * 2 / 3, [1.5, 3, 2], "K_eq = 2K₁K₂/(K₁ + K₂) = 4K/3.", " K")
numP(OSC, "tough", "A particle in SHM has amplitude 4 cm and maximum speed 8 cm s⁻¹. Its period is", 2 * math.pi * 4 / 8, [2 * math.pi * 8 / 4, math.pi / 2, 4 / 8], "ω = v_max/A = 2 rad s⁻¹ → T = π s ≈ 3.14 s.", " s")
numP(ES, "tough", "Potential at the centre of a square of side √2 m with charges +q at all four corners (q = 1 μC) is", 4 * 9e9 * 1e-6 / 1 / 1000, [0, 9e9 * 1e-6 / 1000, 2 * 9e9 * 1e-6 / 1000],
     "Each corner is 1 m from centre: V = 4kq = 36 kV.", " kV", 2)
numP(CE, "tough", "A 100 W, 220 V bulb is connected to a 110 V supply. Power consumed is", 100 / 4, [50, 100, 12.5], "P ∝ V² at fixed R.", " W", 2)
numP(MCM, "tough", "Magnetic field inside a long solenoid of 2000 turns per metre carrying 2 A is", 4 * math.pi * 1e-7 * 2000 * 2 * 1e3,
     [4 * math.pi * 1e-7 * 2000 * 1e3, 4 * math.pi * 1e-7 * 2000 * 2 * 1e3 / (2 * math.pi), 4 * math.pi * 1e-7 * 4000 * 2 * 1e3], "B = μ₀nI ≈ 5.03 mT.", " mT")
numP(EMI, "tough", "Flux through a coil of 100 turns changes from 0.02 Wb to 0.06 Wb per turn in 0.2 s. Average emf is", 100 * 0.04 / 0.2, [0.04 / 0.2, 100 * 0.06 / 0.2, 100 * 0.04], "ε = NΔΦ/Δt = 20 V.", " V", 2)
numP(AC, "tough", "Peak value of an AC voltage with rms 220 V is about", 220 * math.sqrt(2), [220, 220 / math.sqrt(2), 440], "V₀ = √2 V_rms ≈ 311 V.", " V")
numP(RO, "tough", "A convex lens of focal length 20 cm forms a real image of the same size as the object. Object distance is", 40, [20, 10, 80], "u = 2f.", " cm", 2)
numP(WO, "tough", "Brewster angle for glass of refractive index √3 is", 60, [30, 45, 90], "tan θ_B = μ.", "°", 2)
numP(DN, "tough", "Threshold wavelength for a metal of work function 3.1 eV is about", 1240 / 3.1, [1240 * 3.1 / 10, 310, 620], "λ₀ = 1240/φ nm = 400 nm.", " nm")
numP(AT, "tough", "Kinetic energy of the electron in the ground state of hydrogen is", 13.6, [-13.6, 27.2, 3.4], "KE = −E = 13.6 eV.", " eV")
_P.append((NU, "tough", "Number of α and β⁻ particles emitted when ²³⁸U (Z = 92) decays to ²⁰⁶Pb (Z = 82) is", "8 α and 6 β⁻", ["6 α and 8 β⁻", "8 α and 8 β⁻", "10 α and 4 β⁻"], "ΔA = 32 → 8α (Z drops by 16 to 76); 6β⁻ raise Z to 82."))

# ── Maths statement pairs (checked) ──
V(sp.limit(sp.sin(x) / x, x, 0), 1)
TM(LCD, "lim_{x→0} (sin x)/x = 1.", True, "|x| is differentiable at x = 0.", False, "|x| has a corner at 0.")
TM(SR, "A function f: ℝ → ℝ, f(x) = x³ is one-one and onto.", True, "f(x) = x² from ℝ to ℝ is one-one.", False, "f(−1) = f(1).")
TM(MD, "If A is invertible, then (Aᵀ)⁻¹ = (A⁻¹)ᵀ.", True, "det(A + B) = det A + det B for all square matrices.", False, "Not true in general.")
TM(PR, "For independent events A and B, P(A ∩ B) = P(A) P(B).", True, "Mutually exclusive events with non-zero probabilities are independent.", False, "Then P(A ∩ B) = 0 ≠ P(A)P(B).")
TM(VA, "a × b is perpendicular to both a and b.", True, "a × b = b × a.", False, "a × b = −(b × a).")
TM(CS, "The eccentricity of an ellipse lies between 0 and 1.", True, "The eccentricity of a parabola is greater than 1.", False, "Parabola: e = 1.")
TM(ST, "Variance is unchanged when a constant is added to every observation.", True, "Mean is unchanged when a constant is added to every observation.", False, "Mean shifts by the constant.")
TM(DI, "∫₋ₐᵃ f(x) dx = 0 when f is odd.", True, "∫₋ₐᵃ f(x) dx = 0 when f is even.", False, "For even f it is 2∫₀ᵃ f.")
TM(TF, "sin²θ + cos²θ = 1 for all real θ.", True, "tan θ is defined for all real θ.", False, "Undefined at odd multiples of π/2.")
TM(CQ, "Complex roots of a real quadratic occur in conjugate pairs.", True, "Every quadratic equation with real coefficients has real roots.", False, "Not when discriminant < 0.")

# ── more maths (checked) ──
Mx = []
V(sp.binomial(8, 3) * sp.binomial(5, 2), 560)
Mx.append((PC, "tough", "Number of ways of choosing 3 boys from 8 and 2 girls from 5 is", "560", ["280", "1120", "70"], "C(8,3) × C(5,2) = 56 × 10."))
V(sp.summation(1 / ((2 * sp.Symbol('k') - 1) * (2 * sp.Symbol('k') + 1)), (sp.Symbol('k'), 1, 10)), Rt(10, 21))
Mx.append((SS, "tough", "Sum Σ_{k=1}^{10} 1/((2k − 1)(2k + 1)) equals", "10/21", ["20/21", "1/2", "11/21"], "½(1 − 1/21) = 10/21."))
V(sp.limit((3 ** x - 1) / x, x, 0), sp.log(3))
Mx.append((LCD, "tough", "lim_{x→0} (3ˣ − 1)/x equals", "ln 3", ["3", "1", "1/ln 3"], "Standard limit (aˣ − 1)/x → ln a."))
V(sp.integrate(x * sp.exp(-x), (x, 0, sp.oo)), 1)
Mx.append((DI, "tough", "∫₀^∞ x e^{−x} dx equals", "1", ["0", "2", "e"], "Γ(2) = 1."))
V(sp.integrate(sp.Abs(sp.sin(x)), (x, 0, 2 * pi)), 4)
Mx.append((DI, "tough", "∫₀^{2π} |sin x| dx equals", "4", ["0", "2", "2π"], "Two arches of area 2."))
V(sp.diff(sp.sin(x) ** 2 * sp.cos(x), x).subs(x, 0), 0)
A3 = sp.Matrix([[2, 0, 0], [0, 3, 0], [0, 0, 4]])
V(A3.det() ** 2, 576)
Mx.append((MD, "tough", "For A = diag(2, 3, 4), |adj A| equals", "576", ["24", "48", "13824"], "|adj A| = |A|² = 24²."))
V(sp.binomial(6, 2) * 2 ** 4, 240)
Mx.append((BT, "tough", "Coefficient of x⁴ in (2 + x)⁶ is", "60", ["240", "15", "120"], "C(6,4) 2² = 15 × 4 = 60."))
V(sp.expand((2 + x) ** 6).coeff(x, 4), 60)
V(sp.Abs(sp.Matrix([3, 4, 12]).norm()), 13)
Mx.append((VA, "moderate", "Magnitude of 3i + 4j + 12k is", "13", ["19", "√19", "12"], "√(9 + 16 + 144)."))
Mx.append((TDG, "tough", "Shortest distance between the parallel lines r = (i + j) + t(2i − j + 2k) and r = (2i + j − k) + s(2i − j + 2k) is", "√2", ["1", "√5", "3/√2"],
           "|(b × (a₂ − a₁))|/|b| with a₂ − a₁ = (1, 0, −1), b = (2, −1, 2): |b × d| = |(1, 4, 1)| = √18; /3 = √2."))
bb, dd = sp.Matrix([2, -1, 2]), sp.Matrix([1, 0, -1])
V(bb.cross(dd).norm() / bb.norm(), sq(2))
Mx.append((PR, "tough", "Three cards are drawn from a well-shuffled pack of 52 without replacement. Probability that all are hearts is", "11/850", ["1/64", "13/850", "3/52"], "(13/52)(12/51)(11/50)."))
V(Rt(13, 52) * Rt(12, 51) * Rt(11, 50), Rt(11, 850))
Mx.append((ST, "tough", "Mean deviation about the mean of 2, 4, 6, 8, 10 is", "2.4", ["2", "3", "4"], "Mean 6; deviations 4, 2, 0, 2, 4 → 12/5."))
V(Rt(12, 5), Rt(24, 10))
Mx.append((CI, "tough", "The circle passing through (0, 0), (4, 0) and (0, 6) has radius", "√13", ["5", "√52", "13"], "Right angle at origin → hypotenuse √52 is a diameter."))
V(sq(52) / 2, sq(13))
Mx.append((SL, "tough", "The line through (2, 3) perpendicular to 2x − 3y + 5 = 0 is", "3x + 2y = 12", ["2x − 3y + 5 = 0", "3x − 2y = 0", "2x + 3y = 13"], "Slope −3/2 through (2, 3)."))
Mx.append((AD, "tough", "Minimum value of x + 1/x for x > 0 is", "2", ["1", "0", "4"], "AM ≥ GM, equality at x = 1."))
Mx.append((DE, "tough", "Solution of dy/dx = (1 + y²)/(1 + x²) is", "tan⁻¹y − tan⁻¹x = C", ["tan⁻¹y + tan⁻¹x = C", "y = x + C", "ln(1 + y²) = ln(1 + x²) + C"], "Variables separable."))
Mx.append((IT, "tough", "Principal value of cos⁻¹(−1/2) is", "2π/3", ["π/3", "−π/3", "4π/3"], "Range [0, π]."))
V(sp.acos(-Rt(1, 2)), 2 * pi / 3)
Mx.append((TF, "tough", "General solution of tan 2x = 1 is", "x = nπ/2 + π/8", ["x = nπ + π/4", "x = nπ/2 + π/4", "x = nπ + π/8"], "2x = nπ + π/4."))
addM(Mx)
addP(_P[-17:])
