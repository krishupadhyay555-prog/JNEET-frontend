"""Batch 6 — JEE Main Chemistry (19 Dec 2026). Multi-concept, mostly numerical; every number computed here."""
import math
from b6_chem_neet import add, f, SB, AS, CL, CB, TH, EQ, RE, SO, CK, PB, DF, CO, OB, HC, HA, AL, AK, AM, BM, PC

R, F_, NA, h, c_ = 8.314, 96500, 6.022e23, 6.626e-34, 3e8
J = []


def num(ch, d, q, val, wrong, e, unit="", n=3):
    J.append((ch, d, q, f"{f(val, n)}{unit}", [f"{f(w, n)}{unit}" for w in wrong], e))


# ── Some Basic Concepts ──
num(SB, "tough", "0.5 g of a mixture of Na₂CO₃ and NaHCO₃ (equimolar) needs how many mL of 0.1 M HCl for complete reaction?",
    (0.5 / (106 + 84)) * 3 / 0.1 * 1000, [(0.5 / 190) * 2 / 0.1 * 1000, (0.5 / 190) * 1 / 0.1 * 1000, (0.5 / 190) * 4 / 0.1 * 1000],
    "Equimolar: x(106 + 84) = 0.5 → x = 2.63 mmol. HCl = 2x + x = 3x = 7.89 mmol → 78.9 mL.", " mL")
num(SB, "tough", "The volume of 0.2 M KMnO₄ needed to oxidise 50 mL of 0.5 M FeSO₄ in acid is",
    50 * 0.5 / 5 / 0.2, [50 * 0.5 / 0.2, 50 * 0.5 / 3 / 0.2, 50 * 0.5 / 2 / 0.2], "n-factor KMnO₄ = 5, Fe²⁺ = 1: 0.2 × 5 × V = 0.5 × 50 → V = 25 mL.", " mL")
num(SB, "tough", "An element X forms an oxide containing 40% oxygen by mass. If its oxide is XO, the atomic mass of X is",
    24, [16, 32, 40], "16/(M + 16) = 0.4 → M = 24 (Mg).", "", 2)
num(SB, "tough", "2.0 g of a metal carbonate MCO₃ on strong heating gives 1.12 g of the oxide MO. Atomic mass of M is",
    (2.0 * 16 - 1.12 * 60) / (1.12 - 2.0), [24, 56, 100], "(M + 60)/(M + 16) = 2.0/1.12 → M = 40 (Ca).", "", 2)
num(SB, "tough", "How many grams of water are produced when 2.24 L of CH₄ at STP burns completely?",
    0.1 * 2 * 18, [0.1 * 18, 0.2 * 2 * 18, 0.1 * 44], "0.1 mol CH₄ → 0.2 mol H₂O = 3.6 g.", " g", 2)
num(SB, "tough", "Molality of 2.5 M H₂SO₄ solution of density 1.25 g mL⁻¹ is",
    2.5 / ((1250 - 2.5 * 98) / 1000), [2.5 / 1.25, 2.5, 2.5 / ((1250 + 245) / 1000)], "Mass of solvent per L = 1250 − 245 = 1005 g → m = 2.5/1.005 ≈ 2.49 m.", " m")

# ── Atomic structure ──
E_ion_He = 13.6 * 4
num(AS, "tough", "Ionisation energy of He⁺ (in eV) is", E_ion_He, [13.6, 13.6 * 2, 13.6 * 9], "E = 13.6 Z² = 54.4 eV.", " eV")
v2 = 2.18e6 / 2
num(AS, "tough", "Velocity of an electron in the second Bohr orbit of hydrogen (m s⁻¹) is about",
    v2 / 1e6, [2.18 / 4, 2.18, 2.18 * 2], "vₙ = 2.18 × 10⁶ Z/n → 1.09 × 10⁶ m s⁻¹.", " × 10⁶ m s⁻¹")
lam = 1 / (1.097e7 * (1 / 1 - 1 / 4)) * 1e9
num(AS, "tough", "Wavelength of the first line of the Lyman series of hydrogen (R = 1.097 × 10⁷ m⁻¹) is",
    lam, [lam * 4, lam * 27 / 4 / 1.0, lam * 3 / 4], "1/λ = R(1 − 1/4) → λ ≈ 121.5 nm.", " nm", 4)
dx = h / (4 * math.pi * 9.1e-31 * 600 * 0.0005)  # Δv = 0.05% of 600 m/s
num(AS, "tough", "Uncertainty in position of an electron moving at 600 m s⁻¹, measured with 0.005% accuracy, is about (m = 9.1 × 10⁻³¹ kg)",
    h / (4 * math.pi * 9.1e-31 * 600 * 0.00005) * 1e3, [h / (4 * math.pi * 9.1e-31 * 600 * 0.0005) * 1e3, h / (9.1e-31 * 600 * 0.00005) * 1e3, h / (2 * math.pi * 9.1e-31 * 600 * 0.00005) * 1e3],
    "Δv = 0.03 m s⁻¹; Δx ≥ h/(4πmΔv) ≈ 1.93 × 10⁻³ m.", " × 10⁻³ m")
num(AS, "tough", "Number of photons of wavelength 600 nm needed to deliver 1 J of energy is",
    1 / (h * c_ / 600e-9) / 1e18, [1 / (h * c_ / 600e-9) / 1e18 * 2, 1 / (h * c_ / 300e-9) / 1e18, 1 / (h * c_ / 1200e-9) / 1e18 * 1.5],
    "E per photon = hc/λ = 3.31 × 10⁻¹⁹ J → 3.02 × 10¹⁸ photons.", " × 10¹⁸")
KE = (h * c_ / 250e-9 - 2.3 * 1.602e-19) / 1.602e-19
num(AS, "tough", "Light of 250 nm falls on a metal of work function 2.3 eV. Maximum kinetic energy of photoelectrons is",
    KE, [h * c_ / 250e-9 / 1.602e-19, KE + 2 * 2.3, KE / 2], "hc/λ = 4.96 eV; KE = 4.96 − 2.3 = 2.66 eV.", " eV")
J += [
 (AS, "tough", "Which orbital has two angular nodes and no radial node?", "3d", ["4d", "3p", "4f"], "Angular nodes = l = 2; radial = n − l − 1 = 0 → 3d."),
 (AS, "tough", "Total number of electrons in Cu (Z = 29) with l = 2 is", "10", ["9", "5", "18"], "Cu: [Ar] 3d¹⁰ 4s¹."),
 (AS, "tough", "The number of electrons with m_l = 0 in a ground-state Ne atom is", "6", ["4", "2", "10"], "1s, 2s, 2p_z: 2 + 2 + 2 = 6."),
]

# ── Bonding & periodicity ──
J += [
 (CB, "tough", "Which set has the same shape (and not just the same hybridisation)?", "XeF₂, I₃⁻ and CO₂ (all linear)", ["NH₃, BF₃, PCl₃", "SF₄, CH₄, XeF₄", "H₂O, CO₂, SO₂"], "XeF₂ and I₃⁻ are sp³d but linear."),
 (CB, "tough", "The correct order of bond angles is", "NH₃ > PH₃ > AsH₃", ["AsH₃ > PH₃ > NH₃", "PH₃ > NH₃ > AsH₃", "NH₃ = PH₃ = AsH₃"], "Larger central atom: less bp–bp repulsion, angles approach 90°."),
 (CB, "tough", "Which species has a bond order of 2.5 and is paramagnetic?", "NO", ["CN⁻", "O₂", "N₂"], "NO (15 e⁻): BO 2.5, one unpaired electron."),
 (CB, "tough", "Increasing order of bond length is", "O₂²⁺ < O₂⁺ < O₂ < O₂⁻", ["O₂⁻ < O₂ < O₂⁺ < O₂²⁺", "O₂ < O₂⁺ < O₂⁻ < O₂²⁺", "O₂⁺ < O₂²⁺ < O₂ < O₂⁻"], "Bond orders 3, 2.5, 2, 1.5; higher BO → shorter bond."),
 (CB, "tough", "In which molecule are all bonds equal in length?", "SF₆", ["PCl₅", "ClF₃", "SF₄"], "Octahedral SF₆ has equivalent bonds; PCl₅ axial bonds are longer."),
 (CB, "tough", "The dipole moment of NF₃ is less than that of NH₃ because", "in NF₃ the lone-pair moment opposes the bond moments", ["N–F bonds are non-polar", "NF₃ is planar", "F is less electronegative than N"], "In NH₃ lone pair and bond moments add."),
 (CB, "tough", "Number of lone pairs on the central atom in I₃⁻, XeF₄ and SF₄ respectively is", "3, 2, 1", ["2, 2, 1", "3, 1, 2", "1, 2, 3"], "I₃⁻: 3; XeF₄: 2; SF₄: 1."),
 (CL, "tough", "The correct order of electronegativity is", "F > O > Cl > N", ["F > Cl > O > N", "O > F > N > Cl", "Cl > F > O > N"], "Pauling values: 4.0, 3.5, 3.2 (≈3.0), 3.0."),
 (CL, "tough", "Second ionisation enthalpy is highest for", "Na", ["Mg", "Al", "Si"], "Na⁺ has a noble-gas core."),
 (CL, "tough", "The correct order of atomic radii is", "Na > Mg > Al > Si", ["Si > Al > Mg > Na", "Mg > Na > Al > Si", "Al > Si > Na > Mg"], "Decreases across a period."),
]

# ── Thermodynamics ──
num(TH, "tough", "Bond enthalpies (kJ mol⁻¹): H–H 436, Cl–Cl 242, H–Cl 431. ΔH for H₂ + Cl₂ → 2HCl is",
    436 + 242 - 2 * 431, [436 + 242 - 431, 2 * 431 - 436 - 242, 436 - 242 - 431], "Bonds broken − bonds formed = 678 − 862 = −184 kJ.", " kJ")
num(TH, "tough", "Heat required to raise 2 mol of a monatomic ideal gas from 300 K to 400 K at constant pressure is",
    2 * 2.5 * R * 100 / 1000, [2 * 1.5 * R * 100 / 1000, 2.5 * R * 100 / 1000, 2 * 3.5 * R * 100 / 1000], "Cp = 5R/2: q = nCpΔT = 2 × 20.79 × 100 = 4.16 kJ.", " kJ")
K_ = math.exp(5.0e3 / (R * 300))
num(TH, "tough", "ΔG° = −5.0 kJ mol⁻¹ at 300 K. The equilibrium constant is about",
    K_, [math.exp(5.0 / (R * 300)), 1 / K_, 10 ** (5000 / (R * 300))], "K = e^{−ΔG°/RT} = e^{2.005} ≈ 7.42.", "")
num(TH, "tough", "One mole of an ideal gas expands irreversibly against a constant external pressure of 2 atm from 10 L to 20 L. Work done is",
    -2 * 10 * 101.3 / 1000, [-2 * 10, -2 * 20 * 101.3 / 1000, 2 * 10 * 101.3 / 1000], "w = −P_ext ΔV = −20 L atm = −2.026 kJ.", " kJ")
num(TH, "tough", "Enthalpy of neutralisation of a strong acid by a strong base is −57.1 kJ mol⁻¹. Heat released when 200 mL of 0.5 M HCl is mixed with 100 mL of 1.0 M NaOH is",
    0.1 * 57.1, [0.2 * 57.1, 0.05 * 57.1, 0.15 * 57.1], "Both give 0.1 mol; heat = 5.71 kJ.", " kJ")
J += [
 (TH, "tough", "For which process is ΔS negative?", "Crystallisation of sugar from solution", ["Dissolution of NaCl in water", "Sublimation of iodine", "2H₂O₂(l) → 2H₂O(l) + O₂(g)"], "Ordered solid forms from solution."),
 (TH, "tough", "A reaction with ΔH < 0 and ΔS < 0 is spontaneous", "below a certain temperature", ["at all temperatures", "at no temperature", "above a certain temperature"], "ΔG = ΔH − TΔS < 0 only when T < ΔH/ΔS."),
]

# ── Equilibrium ──
a = math.sqrt(1.8e-5 / 0.01)
num(EQ, "tough", "Degree of dissociation of 0.01 M NH₄OH (Kb = 1.8 × 10⁻⁵) is",
    a * 100, [math.sqrt(1.8e-5 / 0.1) * 100, 1.8e-5 / 0.01 * 100, math.sqrt(1.8e-5) * 100], "α = √(Kb/c) = 0.0424 → 4.24%.", "%")
pH = 14 + math.log10(0.05 * 2)
J.append((EQ, "tough", "pH of 0.05 M Ba(OH)₂ is", "13.0", ["12.7", "1.0", "1.3"], "[OH⁻] = 2 × 0.05 = 0.1 M → pOH = 1 → pH = 13.0."))
s = 1.2e-10 / 0.1
J.append((EQ, "tough", "Solubility of AgCl (Ksp = 1.2 × 10⁻¹⁰) in 0.1 M NaCl is", "1.2 × 10⁻⁹ M", ["1.1 × 10⁻⁵ M", "1.2 × 10⁻¹¹ M", "1.2 × 10⁻⁸ M"], "s = Ksp/[Cl⁻] = 1.2 × 10⁻¹⁰/0.1 = 1.2 × 10⁻⁹ M (common-ion effect); in pure water it would be √Ksp ≈ 1.1 × 10⁻⁵ M."))
x = 0.4 / (1 + 0.4)
num(EQ, "tough", "For PCl₅ ⇌ PCl₃ + Cl₂, Kp = 0.4 atm at total equilibrium pressure 1 atm. The degree of dissociation α is",
    math.sqrt(0.4 / (1 + 0.4)), [0.4, math.sqrt(0.4), 0.4 / 1.4], "Kp = α²P/(1 − α²) → α² = 0.4/1.4 → α ≈ 0.535.", "")
pH_ = 7 + 0.5 * (4.74) + 0.5 * math.log10(0.1)
num(EQ, "tough", "pH of 0.1 M sodium acetate (pKₐ = 4.74) is", pH_, [14 - pH_, 7 + 4.74, 7], "pH = 7 + ½pKₐ + ½log c = 7 + 2.37 − 0.5 = 8.87.", "", 3)
J += [
 (EQ, "tough", "For H₂(g) + I₂(g) ⇌ 2HI(g), increasing the total pressure", "does not shift the equilibrium", ["shifts it forward", "shifts it backward", "changes Kp"], "Δn(g) = 0."),
 (EQ, "tough", "Which mixture forms a buffer?", "NH₄OH + NH₄Cl", ["HCl + NaCl", "NaOH + NaCl", "HNO₃ + NH₄NO₃"], "Weak base + its salt with a strong acid."),
]

# ── Electrochemistry ──
E0 = (2 * 0.34 - 1 * 0.52) / 1  # Cu2+/Cu 0.34, Cu+/Cu 0.52 -> Cu2+/Cu+ = 2*0.34 - 0.52
num(RE, "tough", "Given E°(Cu²⁺/Cu) = 0.34 V and E°(Cu⁺/Cu) = 0.52 V, E°(Cu²⁺/Cu⁺) is",
    E0, [0.34 - 0.52, 0.34 + 0.52, (0.34 + 0.52) / 2], "ΔG° additive: 2(0.34) = 1(E°) + 1(0.52) → E° = 0.16 V.", " V", 2)
K = 10 ** (2 * 0.46 / 0.0591)
num(RE, "tough", "For Cu + 2Ag⁺ → Cu²⁺ + 2Ag, E° = 0.46 V. log K at 298 K is", 2 * 0.46 / 0.0591, [0.46 / 0.0591, 4 * 0.46 / 0.0591, 0.46 / 0.0591 / 2],
    "log K = nE°/0.0591 = 2 × 0.46/0.0591 ≈ 15.6.", "")
lam_m = 0.0024 / 0.02 * 1000 / 1000  # κ S cm^-1 ; Λ = κ×1000/M S cm² mol⁻¹
num(RE, "tough", "Conductivity of 0.02 M KCl is 0.0024 S cm⁻¹. Its molar conductivity is",
    0.0024 * 1000 / 0.02, [0.0024 / 0.02, 0.0024 * 1000 * 0.02, 0.0024 * 100 / 0.02], "Λm = κ × 1000/M = 120 S cm² mol⁻¹.", " S cm² mol⁻¹")
alpha = 48.15 / 390.7
num(RE, "tough", "Λm of 0.001 M acetic acid is 48.15 S cm² mol⁻¹ and Λ°m is 390.7 S cm² mol⁻¹. Its Kₐ is about",
    0.001 * alpha ** 2 / (1 - alpha) / 1e-5, [0.001 * alpha ** 2 / 1e-5 * 0.5, alpha / 1e-5 * 1e-3, 0.001 * alpha / (1 - alpha) / 1e-5],
    "α = 0.1232; Kₐ = cα²/(1 − α) = 1.73 × 10⁻⁵.", " × 10⁻⁵")
t = 0.1 * 2 * 96500 / 0.5 / 3600
num(RE, "tough", "Time needed to deposit 0.1 mol of Ni from Ni²⁺ solution with a current of 0.5 A is about",
    t, [t / 2, t * 2, 0.1 * 96500 / 0.5 / 3600 * 3], "Q = 0.2 F = 19300 C; t = 38600 s ≈ 10.7 h.", " h")
J += [
 (RE, "tough", "In the electrolysis of aqueous NaCl with inert electrodes, the products at cathode and anode are", "H₂ and Cl₂", ["Na and Cl₂", "H₂ and O₂", "Na and O₂"], "H₂O is reduced before Na⁺; Cl₂ forms due to overpotential of O₂."),
 (RE, "tough", "n-factor of K₂Cr₂O₇ in acidic medium is", "6", ["3", "5", "2"], "Two Cr: +6 → +3."),
]

# ── Solutions ──
M_ = 1000 * 5.12 * 1.0 / (0.48 * 50)
num(SO, "tough", "1.0 g of a non-volatile solute in 50 g benzene lowers its freezing point by 0.40 K (Kf = 5.12 K kg mol⁻¹). Molar mass of solute is",
    1000 * 5.12 * 1.0 / (0.40 * 50), [1000 * 5.12 * 1.0 / (0.40 * 100), 5.12 * 1.0 / (0.40 * 50), 1000 * 5.12 * 2.0 / (0.40 * 50)], "M = 1000 Kf w/(ΔTf W) = 256 g mol⁻¹.", " g mol⁻¹")
p = (0.5 / (0.5 + 2)) * 0  # placeholder
xs = 1 / (1 + 9)
num(SO, "tough", "Vapour pressure of pure water at 298 K is 23.8 mm Hg. 1 mol of urea is dissolved in 9 mol water. The vapour pressure of the solution is",
    23.8 * 0.9, [23.8 * 0.1, 23.8 * 0.95, 23.8 * 1 / 0.9], "p = x(water) p° = 0.9 × 23.8 = 21.4 mm Hg.", " mm Hg")
pA, pB = 200, 100
y = (0.4 * pA) / (0.4 * pA + 0.6 * pB)
num(SO, "tough", "An ideal solution with x_A = 0.4 has p°_A = 200 and p°_B = 100 mm Hg. Mole fraction of A in the vapour is",
    y, [0.4, 1 - y, 0.5], "y_A = 80/(80 + 60) = 0.571.", "")
i = 1 + 0.8 * (3 - 1)
num(SO, "tough", "Van't Hoff factor of CaCl₂ that is 80% dissociated is", i, [3, 1 + 0.8, 0.8 * 3], "i = 1 + α(n − 1) = 1 + 0.8 × 2 = 2.6.", "", 2)
num(SO, "tough", "Osmotic pressure of a solution of 6 g urea per litre at 27 °C is", 0.1 * 0.0821 * 300, [0.1 * 0.0821 * 27, 0.6 * 0.0821 * 300, 0.05 * 0.0821 * 300],
    "π = CRT = 0.1 × 0.0821 × 300 = 2.46 atm.", " atm")

# ── Kinetics ──
k = 2.303 / 40 * math.log10(100 / 25)
num(CK, "tough", "A first-order reaction is 75% complete in 40 min. Its rate constant is", k, [k / 2, k * 2, 0.75 / 40], "k = (2.303/40) log 4 = 0.0347 min⁻¹.", " min⁻¹")
num(CK, "tough", "For a first-order reaction, the time taken for 99.9% completion is how many times its half-life?",
    math.log(1000) / math.log(2), [math.log10(1000), 6.93, 99.9], "t = (2.303/k) log 1000 = 6.909/k; t½ = 0.693/k → ratio ≈ 9.97.", "")
r = 2 ** ((320 - 300) / 10)
num(CK, "tough", "If the temperature coefficient of a reaction is 2, raising temperature from 300 K to 340 K increases the rate by",
    2 ** 4, [8, 4, 32], "Rate factor = 2^{(340 − 300)/10} = 16.", " times", 2)
J += [
 (CK, "tough", "Rate = k[A]²[B]. If [A] is doubled and [B] is halved, the rate becomes", "twice", ["four times", "half", "unchanged"], "2² × ½ = 2."),
 (CK, "tough", "For the reaction 2N₂O₅ → 4NO₂ + O₂, if −d[N₂O₅]/dt = 0.02 M s⁻¹, then d[O₂]/dt is", "0.01 M s⁻¹", ["0.02 M s⁻¹", "0.04 M s⁻¹", "0.005 M s⁻¹"], "Rate = −½ d[N₂O₅]/dt = d[O₂]/dt."),
]

# ── Inorganic, organic (JEE level) ──
J += [
 (PB, "tough", "Which is the correct order of thermal stability?", "HF > HCl > HBr > HI", ["HI > HBr > HCl > HF", "HCl > HF > HBr > HI", "HBr > HI > HF > HCl"], "Bond enthalpy decreases down the group."),
 (PB, "tough", "Which oxide of nitrogen is paramagnetic and dimerises on cooling?", "NO₂", ["N₂O", "N₂O₃", "N₂O₅"], "Odd electron; forms N₂O₄."),
 (PB, "tough", "Which has the highest boiling point?", "H₂O", ["H₂S", "H₂Se", "H₂Te"], "Extensive hydrogen bonding."),
 (PB, "tough", "The number of S=O bonds in H₂S₂O₇ is", "4", ["2", "6", "3"], "Two SO₂ units linked through O, each with two S=O."),
 (PB, "tough", "Correct order of acid strength is", "HClO₄ > HClO₃ > HClO₂ > HClO", ["HClO > HClO₂ > HClO₃ > HClO₄", "HClO₃ > HClO₄ > HClO₂ > HClO", "HClO₂ > HClO > HClO₃ > HClO₄"], "More O atoms delocalise the charge of the conjugate base."),
 (PB, "tough", "In XeOF₄, the shape and lone pairs on Xe are", "square pyramidal, 1 lone pair", ["octahedral, 0 lone pair", "see-saw, 1 lone pair", "trigonal bipyramidal, 2 lone pairs"], "sp³d² with one lone pair."),
 (PB, "tough", "Which gas is evolved when PCl₅ reacts with water in excess?", "HCl (with H₃PO₄ formed)", ["Cl₂", "PH₃", "O₂"], "PCl₅ + 4H₂O → H₃PO₄ + 5HCl."),
 (DF, "tough", "Which ion has the highest magnetic moment?", "Fe³⁺", ["Cr³⁺", "Co²⁺", "Ni²⁺"], "Fe³⁺ has 5 unpaired electrons."),
 (DF, "tough", "Interstitial compounds of transition metals are", "hard, high melting and retain metallic conductivity", ["soft and low melting", "ionic and insulating", "always non-stoichiometric gases"], "Small atoms fill interstitial sites."),
 (DF, "tough", "In which conversion does the oxidation state of Mn change by 3?", "MnO₄⁻ → MnO₂", ["MnO₄⁻ → Mn²⁺", "MnO₄²⁻ → MnO₄⁻", "Mn²⁺ → MnO₂"], "+7 → +4."),
 (DF, "tough", "Which of the following is NOT a property shown by lanthanoids?", "Formation of oxocations in common use", ["Lanthanoid contraction", "Predominant +3 oxidation state", "Paramagnetism in most ions"], "Oxocations are typical of actinoids (UO₂²⁺)."),
 (CO, "tough", "Crystal field stabilisation energy of a high-spin d⁶ octahedral complex is", "−0.4 Δₒ", ["−2.4 Δₒ", "−0.6 Δₒ", "0"], "t₂g⁴eg²: 4(−0.4) + 2(0.6) = −0.4 Δₒ."),
 (CO, "tough", "The complex with the highest number of unpaired electrons is", "[MnF₆]³⁻", ["[Mn(CN)₆]³⁻", "[Co(NH₃)₆]³⁺", "[Fe(CN)₆]⁴⁻"], "Mn³⁺ d⁴ high spin with F⁻: 4 unpaired."),
 (CO, "tough", "Number of stereoisomers of [Co(en)₂Cl₂]⁺ is", "3", ["2", "4", "1"], "trans (achiral) + cis pair of enantiomers."),
 (CO, "tough", "[Co(NH₃)₅(NO₂)]²⁺ and [Co(NH₃)₅(ONO)]²⁺ are", "linkage isomers", ["ionisation isomers", "coordination isomers", "hydrate isomers"], "NO₂⁻ binds via N or O."),
 (CO, "tough", "Which complex absorbs light of the shortest wavelength?", "[Co(CN)₆]³⁻", ["[CoF₆]³⁻", "[Co(H₂O)₆]³⁺", "[Co(NH₃)₆]³⁺"], "Largest Δₒ → highest energy absorbed."),
 (CO, "tough", "Effective atomic number of Fe in [Fe(CN)₆]⁴⁻ is", "36", ["26", "35", "37"], "Fe²⁺ (24 e⁻) + 6 × 2 = 36."),
 (OB, "tough", "Which is the most stable carbanion?", "(C₆H₅)₃C⁻", ["CH₃⁻", "(CH₃)₃C⁻", "C₆H₅CH₂⁻"], "Delocalisation over three rings."),
 (OB, "tough", "Correct order of basicity is", "CH₃NH₂ > NH₃ > C₆H₅NH₂", ["C₆H₅NH₂ > NH₃ > CH₃NH₂", "NH₃ > CH₃NH₂ > C₆H₅NH₂", "NH₃ > C₆H₅NH₂ > CH₃NH₂"], "+I raises, resonance lowers basicity."),
 (OB, "tough", "Number of stereoisomers of 2,3-dichlorobutane is", "3", ["4", "2", "1"], "Two enantiomers + one meso form."),
 (OB, "tough", "Which compound is chiral?", "Butan-2-ol", ["Propan-2-ol", "2-Methylpropan-2-ol", "Pentan-3-ol"], "C2 bears H, OH, CH₃, C₂H₅."),
 (OB, "tough", "Electrophile in nitration of benzene is", "NO₂⁺", ["NO₂⁻", "NO⁺", "HNO₃"], "Formed by H₂SO₄ protonating HNO₃."),
 (OB, "tough", "Which shows the strongest −I effect?", "–NO₂", ["–Cl", "–OH", "–COOH"], "Nitro group is strongly electron-withdrawing."),
 (HC, "tough", "Which alkene has the highest heat of hydrogenation?", "But-1-ene", ["trans-But-2-ene", "cis-But-2-ene", "2-Methylpropene"], "Least substituted, least stable."),
 (HC, "tough", "Benzene on Friedel–Crafts alkylation with n-propyl chloride/AlCl₃ mainly gives", "isopropylbenzene", ["n-propylbenzene", "toluene", "ethylbenzene"], "Primary carbocation rearranges to secondary."),
 (HC, "tough", "Which reagent converts but-2-yne into trans-but-2-ene?", "Na in liquid NH₃", ["H₂/Pd–BaSO₄", "H₂/Ni excess", "HgSO₄/H₂SO₄"], "Birch-type reduction gives trans alkene; Lindlar gives cis."),
 (HC, "tough", "Which is the most reactive towards electrophilic substitution?", "Phenol", ["Benzene", "Nitrobenzene", "Chlorobenzene"], "–OH strongly activates (+R)."),
 (HA, "tough", "Optically active 2-bromobutane on SN2 reaction with OH⁻ gives", "butan-2-ol with inverted configuration", ["racemic butan-2-ol", "butan-2-ol with retained configuration", "but-2-ene only"], "Walden inversion."),
 (HA, "tough", "Which gives a precipitate with alcoholic AgNO₃ most readily?", "Benzyl chloride", ["Chlorobenzene", "Vinyl chloride", "p-Chlorotoluene"], "Stable benzyl carbocation."),
 (HA, "tough", "Elimination from 2-bromobutane with alcoholic KOH mainly gives", "but-2-ene (Saytzeff product)", ["but-1-ene", "butan-2-ol", "butane"], "More substituted alkene is preferred."),
 (AL, "tough", "Correct order of acidity is", "phenol > water > ethanol", ["ethanol > water > phenol", "water > phenol > ethanol", "ethanol > phenol > water"], "Phenoxide is resonance-stabilised."),
 (AL, "tough", "Kolbe's reaction of sodium phenoxide with CO₂ followed by acid gives", "salicylic acid", ["benzoic acid", "phenyl acetate", "salicylaldehyde"], "Electrophilic substitution at ortho."),
 (AL, "tough", "Hydroboration–oxidation of propene gives", "propan-1-ol", ["propan-2-ol", "propanal", "propanone"], "Anti-Markovnikov hydration."),
 (AL, "tough", "Which alcohol is resistant to oxidation by acidified K₂Cr₂O₇ at room temperature?", "2-Methylpropan-2-ol", ["Propan-1-ol", "Propan-2-ol", "Ethanol"], "Tertiary alcohols have no α-H."),
 (AK, "tough", "Aldol condensation is NOT given by", "benzaldehyde alone", ["acetaldehyde", "acetone", "propanal"], "No α-hydrogen."),
 (AK, "tough", "Rosenmund reduction converts", "acid chloride to aldehyde", ["aldehyde to alcohol", "ketone to alkane", "nitrile to amine"], "H₂/Pd–BaSO₄."),
 (AK, "tough", "Correct order of reactivity towards nucleophilic addition is", "HCHO > CH₃CHO > CH₃COCH₃", ["CH₃COCH₃ > CH₃CHO > HCHO", "CH₃CHO > HCHO > CH₃COCH₃", "CH₃COCH₃ > HCHO > CH₃CHO"], "Steric and electronic effects of alkyl groups."),
 (AK, "tough", "Which acid derivative is most reactive towards nucleophilic acyl substitution?", "Acetyl chloride", ["Acetamide", "Ethyl acetate", "Acetic anhydride"], "Cl⁻ is the best leaving group."),
 (AK, "tough", "Stephen reduction converts", "nitrile to aldehyde via imine", ["ester to alcohol", "ketone to alkane", "amide to amine"], "SnCl₂/HCl then hydrolysis."),
 (AM, "tough", "Gabriel phthalimide synthesis is used for preparing", "pure primary aliphatic amines", ["aromatic primary amines", "secondary amines", "tertiary amines"], "Aryl halides do not undergo SN2 with phthalimide anion."),
 (AM, "tough", "Aniline on nitration with conc. HNO₃/H₂SO₄ gives a substantial amount of meta product because", "the anilinium ion formed in acid is meta-directing", ["–NH₂ is meta-directing", "ortho positions are blocked", "nitration occurs through a free radical"], "About 47% meta-nitroaniline."),
 (AM, "tough", "Which compound gives an alkali-insoluble product with Hinsberg's reagent?", "N-methylaniline", ["Aniline", "Methylamine", "Triethylamine"], "Secondary amines give sulphonamides with no acidic H."),
 (BM, "tough", "The glycosidic linkage in maltose is", "α(1→4) between two glucose units", ["β(1→4) between glucose units", "α(1→2) between glucose and fructose", "β(1→4) between galactose and glucose"], "Lactose is β(1→4) galactose–glucose."),
 (BM, "tough", "Which amino acid is NOT optically active?", "Glycine", ["Alanine", "Valine", "Leucine"], "R = H."),
 (BM, "tough", "At its isoelectric point, an amino acid", "exists as a zwitterion with no net charge and does not migrate in an electric field", ["is positively charged", "is negatively charged", "has maximum solubility in water"], "pI: net charge zero."),
 (PC, "tough", "Which cation is precipitated by H₂S in acidic medium (group II)?", "Cu²⁺", ["Zn²⁺", "Ni²⁺", "Mn²⁺"], "Low Ksp sulphides precipitate even at low [S²⁻]."),
 (PC, "tough", "Brown ring test confirms", "NO₃⁻", ["SO₄²⁻", "Cl⁻", "CO₃²⁻"], "[Fe(H₂O)₅NO]²⁺ ring."),
 (PC, "tough", "Chromyl chloride test is used for", "Cl⁻ in the presence of other halides", ["Br⁻", "I⁻", "SO₄²⁻"], "Red vapours of CrO₂Cl₂."),
]
add(J, exam="JEE")
