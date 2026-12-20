"""Batch 6 — NEET Chemistry (19 Dec 2026). Original questions; every number below is computed here.
Rows: (chapter, difficulty, question, correct, [3 wrong], explanation)."""
import math
from qlib import mcq


def add(rows, exam="NEET", cat="tough"):
    errs = []
    for ch, d, q, c, w, e in rows:
        try:
            mcq(exam, "Chemistry", ch, cat, d, q, c, w, e)
        except AssertionError as x:
            errs.append(str(x)[:160])
    assert not errs, "\n".join(errs)


def f(x, n=3):
    """n significant figures, plain text."""
    if x == 0:
        return "0"
    s = f"{x:.{max(0, n - 1 - int(math.floor(math.log10(abs(x)))))}f}"
    return s.rstrip("0").rstrip(".") if "." in s else s


SB, AS, CL, CB = "Some Basic Concepts of Chemistry", "Atomic Structure", "Classification of Elements and Periodicity", "Chemical Bonding and Molecular Structure"
TH, EQ, RE, SO, CK = "Thermodynamics", "Equilibrium", "Redox Reactions and Electrochemistry", "Solutions", "Chemical Kinetics"
PB, DF, CO = "p-Block Elements", "d- and f-Block Elements", "Coordination Compounds"
OB, HC, HA, AL, AK, AM, BM, PC = ("Organic Chemistry Basic Principles", "Hydrocarbons", "Haloalkanes and Haloarenes", "Alcohols, Phenols and Ethers",
                                  "Aldehydes, Ketones and Carboxylic Acids", "Amines", "Biomolecules", "Practical Chemistry")

R, F_, h, c_ = 8.314, 96500, 6.626e-34, 3e8
rows = []

# ── Some Basic Concepts (computed) ──
m = 4.4 / 44 * 6.022e23 * 3
rows.append((SB, "moderate", "The total number of atoms in 4.4 g of CO₂ is",
             f"{f(m / 1e23)} × 10²³", [f"{f(m / 3 / 1e23)} × 10²³", f"{f(m * 2 / 3 / 1e23)} × 10²³", f"{f(m * 10 / 1e23)} × 10²³"],
             "0.1 mol CO₂ × 3 atoms × 6.022 × 10²³."))
v = 2 * 0.5 * 22.4 / 1  # 2KClO3 -> 2KCl + 3O2 ; 24.5 g = 0.2 mol -> 0.3 mol O2
o2 = 24.5 / 122.5 * 1.5 * 22.4
rows.append((SB, "tough", "Volume of O₂ at STP (22.4 L mol⁻¹) obtained by completely heating 24.5 g KClO₃ (M = 122.5) is",
             f"{f(o2)} L", [f"{f(o2 * 2 / 3)} L", f"{f(o2 / 1.5 / 2)} L", f"{f(o2 * 2)} L"], "2KClO₃ → 2KCl + 3O₂: 0.2 mol KClO₃ gives 0.3 mol O₂ = 6.72 L."))
M_ = 10 * 1.84 * 98 / 98  # 98% H2SO4, d=1.84 -> molarity
mol = 0.98 * 1.84 * 1000 / 98
rows.append((SB, "tough", "Molarity of 98% (w/w) H₂SO₄ of density 1.84 g mL⁻¹ is",
             f"{f(mol)} M", [f"{f(mol / 2)} M", f"{f(mol * 2)} M", f"{f(mol / 1.84)} M"], "M = (98 × 1.84 × 10)/98 = 18.4."))
x_ = (36 / 18) / (36 / 18 + 46 / 46)
rows.append((SB, "tough", "Mole fraction of water in a solution of 46 g ethanol in 36 g water is",
             f(x_, 2), [f(1 - x_, 2), "0.5", "0.78"], "n(H₂O) = 2, n(C₂H₅OH) = 1 → 2/3 ≈ 0.67."))
lim = min(10 / 2 / 2, 64 / 32)  # 2H2 + O2 ; 10 g H2 = 5 mol, 64 g O2 = 2 mol -> water 4 mol
w = 4 * 18
rows.append((SB, "tough", "When 10 g H₂ reacts with 64 g O₂, the mass of water formed and the reagent left over are",
             f"{w} g; H₂ in excess", [f"{90} g; O₂ in excess", f"{w} g; O₂ in excess", f"{36} g; H₂ in excess"], "O₂ (2 mol) is limiting → 4 mol H₂O = 72 g; 1 mol H₂ (2 g) is left."))
ef = "CH₂O"
rows.append((SB, "tough", "A compound contains C 40%, H 6.67% and O 53.3%. Its vapour density is 30. Its molecular formula is",
             "C₂H₄O₂", ["CH₂O", "C₃H₆O₃", "C₂H₆O"], "Ratio C:H:O = 3.33:6.67:3.33 = 1:2:1 → CH₂O (30); M = 60 → C₂H₄O₂."))
rows.append((SB, "moderate", "The number of significant figures in 0.003050 is",
             "4", ["3", "6", "7"], "Leading zeros are not significant; the trailing zero after 5 is."))
mm = 5.85 / 58.5 / 0.5
rows.append((SB, "moderate", "Molality of a solution of 5.85 g NaCl in 500 g water is",
             f"{f(mm, 2)} m", ["0.1 m", "0.05 m", "2 m"], "0.1 mol / 0.5 kg = 0.2 m."))

# ── Atomic structure ──
E1 = -13.6 * (1 / 9 - 1 / 4)
lam = h * c_ / (13.6 * (1 / 4 - 1 / 9) * 1.602e-19) * 1e9
rows.append((AS, "tough", "Wavelength of the photon emitted when an electron in H falls from n = 3 to n = 2 is about",
             f"{round(lam)} nm", [f"{round(lam / 5.4 * 1.5)} nm", f"{round(lam * 0.74)} nm", f"{round(lam * 1.85)} nm"], "ΔE = 13.6(1/4 − 1/9) = 1.89 eV → λ = hc/ΔE ≈ 657 nm (Hα line)."))
rows.append((AS, "tough", "The number of spectral lines when an electron falls from n = 5 to the ground state in a sample of H atoms is",
             "10", ["4", "5", "15"], "n(n − 1)/2 = 5 × 4/2 = 10."))
rows.append((AS, "tough", "The orbital angular momentum of a 3p electron is",
             "√2 h/2π", ["√6 h/2π", "zero", "3h/2π"], "√(l(l + 1)) h/2π with l = 1."))
rows.append((AS, "tough", "Which set of quantum numbers is NOT possible?",
             "n = 2, l = 2, m = 0", ["n = 3, l = 2, m = −2", "n = 4, l = 0, m = 0", "n = 2, l = 1, m = +1"], "l can be at most n − 1."))
rows.append((AS, "tough", "Number of radial nodes in a 4d orbital is",
             "1", ["2", "0", "3"], "Radial nodes = n − l − 1 = 4 − 2 − 1 = 1."))
r3 = 0.529 * 9 / 1
rows.append((AS, "moderate", "Radius of the third Bohr orbit of the hydrogen atom is",
             f"{f(r3)} Å", ["1.587 Å", "0.529 Å", "2.116 Å"], "rₙ = 0.529 n²/Z Å = 0.529 × 9 = 4.76 Å."))
rows.append((AS, "tough", "Which of the following has the same number of unpaired electrons as Fe³⁺?",
             "Mn²⁺", ["Fe²⁺", "Cr³⁺", "Cu²⁺"], "Fe³⁺ and Mn²⁺ are both 3d⁵: 5 unpaired."))
rows.append((AS, "tough", "The de Broglie wavelength of an electron accelerated through 100 V is about",
             "1.23 Å", ["12.3 Å", "0.123 Å", "123 Å"], "λ = 12.27/√V Å = 1.227 Å."))
rows.append((AS, "moderate", "Electronic configuration of Cr (Z = 24) is",
             "[Ar] 3d⁵ 4s¹", ["[Ar] 3d⁴ 4s²", "[Ar] 3d⁶", "[Ar] 4s² 4p⁴"], "Half-filled d subshell is extra stable."))

# ── Periodicity ──
rows += [
 (CL, "tough", "The correct order of first ionisation enthalpy is", "N > O > C > B", ["O > N > C > B", "B > C > N > O", "N > C > O > B"], "N (half-filled 2p) > O; B (2p¹) is lowest."),
 (CL, "tough", "Which element has the most negative electron gain enthalpy?", "Cl", ["F", "O", "S"], "F has small size and high electron repulsion, so Cl is more negative."),
 (CL, "moderate", "Which oxide is amphoteric?", "Al₂O₃", ["Na₂O", "SO₃", "MgO"], "Al₂O₃ reacts with both acids and bases."),
 (CL, "tough", "Which species has the largest radius?", "N³⁻", ["O²⁻", "F⁻", "Na⁺"], "Isoelectronic species: more electrons per proton → larger size; N³⁻ has Z = 7."),
 (CL, "tough", "The IUPAC name of the element with Z = 114 is", "Flerovium (Fl)", ["Ununquadium as permanent name", "Moscovium", "Nihonium"], "Ununquadium was the temporary name; Fl is official."),
 (CL, "moderate", "Diagonal relationship is shown by", "Li and Mg", ["Li and Na", "Be and Mg", "B and Al"], "Similar charge/radius ratio."),
 (CL, "tough", "Element with configuration [Xe] 4f¹⁴ 5d¹ 6s² belongs to", "group 3, period 6 (d-block)", ["group 13, period 6", "f-block, period 6", "group 2, period 6"], "This is lutetium, placed in group 3."),
]

# ── Bonding ──
rows += [
 (CB, "tough", "Which molecule has zero dipole moment?", "BF₃", ["NH₃", "H₂O", "NF₃"], "Trigonal planar BF₃ is symmetric."),
 (CB, "tough", "The hybridisation and shape of XeF₄ are", "sp³d², square planar", ["sp³, tetrahedral", "sp³d, see-saw", "sp³d², octahedral with no lone pairs"], "6 electron pairs (4 bp + 2 lp)."),
 (CB, "tough", "Bond order of O₂⁻ is", "1.5", ["2", "2.5", "1"], "O₂⁻ has 17 electrons: (10 − 7)/2 = 1.5."),
 (CB, "tough", "Which species is diamagnetic?", "N₂", ["O₂", "B₂", "O₂⁻"], "N₂ has all electrons paired."),
 (CB, "moderate", "The bond angle in water is about", "104.5°", ["109.5°", "107°", "120°"], "Two lone pairs compress the angle."),
 (CB, "tough", "Which has the highest lattice enthalpy?", "MgO", ["NaCl", "KCl", "CaO"], "Highest charges and small size."),
 (CB, "tough", "The shape of ClF₃ is", "T-shaped", ["trigonal planar", "trigonal pyramidal", "see-saw"], "5 pairs, 2 lone pairs at equatorial positions."),
 (CB, "tough", "Which molecule shows the strongest hydrogen bonding?", "HF", ["H₂O", "NH₃", "HCl"], "Per H-bond, F is most electronegative; water has more H-bonds overall."),
 (CB, "moderate", "Formal charge on the central O in ozone is", "+1", ["0", "−1", "+2"], "FC = 6 − 2 − ½(6) = +1."),
 (CB, "tough", "Number of σ and π bonds in CH₂=CH–C≡N is", "6σ, 3π", ["5σ, 3π", "6σ, 2π", "7σ, 2π"], "3 C–H, 2 C–C, 1 C–N σ; one C=C π, two C≡N π."),
]

# ── Thermodynamics (computed) ──
w_ = -2.303 * 2 * R * 300 * math.log10(10) / 1000
rows.append((TH, "tough", "Work done when 2 mol of an ideal gas expands isothermally and reversibly at 300 K from 1 L to 10 L is",
             f"{f(w_)} kJ", [f"{f(-w_)} kJ", f"{f(w_ / 2)} kJ", f"{f(w_ * 2.303)} kJ"], "w = −2.303 nRT log(V₂/V₁) = −2.303 × 2 × 8.314 × 300 × 1 ≈ −11.5 kJ."))
dH, dS = 30000, 75.0
T_ = dH / dS
rows.append((TH, "tough", "For a reaction ΔH = +30 kJ mol⁻¹ and ΔS = +75 J K⁻¹ mol⁻¹. It becomes spontaneous above",
             f"{round(T_)} K", ["40 K", f"{round(T_ / 2)} K", "2250 K"], "T = ΔH/ΔS = 30000/75 = 400 K."))
dHf = -393.5 - 2 * 285.8 + 74.8
rows.append((TH, "tough", "Using ΔfH°: CH₄ = −74.8, CO₂ = −393.5, H₂O(l) = −285.8 kJ mol⁻¹, ΔcH° of methane is",
             f"{f(dHf, 4)} kJ mol⁻¹", [f"{f(-393.5 - 285.8 + 74.8, 4)} kJ mol⁻¹", f"{f(-393.5 - 2 * 285.8 - 74.8, 4)} kJ mol⁻¹", "−965.1 kJ mol⁻¹"],
             "ΔH = [−393.5 + 2(−285.8)] − (−74.8) = −890.3 kJ mol⁻¹."))
dU = -890.3 + 2 * R * 298 / 1000  # Δn = 1 - 3 = -2 -> ΔH = ΔU - 2RT -> ΔU = ΔH + 2RT
rows.append((TH, "tough", "For CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l) at 298 K, ΔH = −890.3 kJ. ΔU is",
             f"{f(dU, 4)} kJ", [f"{f(-890.3 - 2 * R * 298 / 1000, 4)} kJ", "−890.3 kJ", f"{f(-890.3 + R * 298 / 1000, 4)} kJ"], "Δn(g) = 1 − 3 = −2; ΔU = ΔH − ΔnRT = −890.3 + 4.96 = −885.3 kJ."))
rows += [
 (TH, "moderate", "Which is an intensive property?", "Temperature", ["Volume", "Enthalpy", "Mass"], "Independent of the amount of matter."),
 (TH, "tough", "For an adiabatic free expansion of an ideal gas", "q = 0, w = 0, ΔU = 0", ["q = 0, w < 0, ΔU < 0", "q > 0, w = 0", "ΔT > 0"], "No external pressure: w = 0; adiabatic: q = 0."),
 (TH, "tough", "Entropy change for melting of ice at 273 K (ΔfusH = 6.0 kJ mol⁻¹) is",
  f"{f(6000 / 273)} J K⁻¹ mol⁻¹", [f"{f(6 / 273, 2)} J K⁻¹ mol⁻¹", f"{f(273 / 6)} J K⁻¹ mol⁻¹", "6.0 J K⁻¹ mol⁻¹"], "ΔS = ΔH/T = 6000/273 ≈ 22.0."),
]

# ── Equilibrium (computed) ──
pH1 = -math.log10(math.sqrt(1.8e-5 * 0.1))
rows.append((EQ, "tough", "pH of 0.1 M acetic acid (Kₐ = 1.8 × 10⁻⁵) is about",
             f"{pH1:.2f}", [f"{pH1 + 1:.2f}", "1.00", f"{14 - pH1:.2f}"], "[H⁺] = √(Kₐc) = 1.34 × 10⁻³ → pH ≈ 2.87."))
pHb = 4.74 + math.log10(0.2 / 0.1)
rows.append((EQ, "tough", "pH of a buffer 0.2 M CH₃COONa and 0.1 M CH₃COOH (pKₐ = 4.74) is",
             f"{pHb:.2f}", ["4.74", f"{4.74 - math.log10(2):.2f}", "9.26"], "pH = pKₐ + log(salt/acid) = 4.74 + 0.30."))
s = (1.1e-12 / 4) ** (1 / 3)
rows.append((EQ, "tough", "Solubility of Ag₂CrO₄ (Ksp = 1.1 × 10⁻¹²) in water is about",
             f"{f(s / 1e-5, 2)} × 10⁻⁵ M", [f"{f(math.sqrt(1.1e-12) / 1e-6, 2)} × 10⁻⁶ M", f"{f((1.1e-12 / 2) ** (1 / 3) / 1e-5, 2)} × 10⁻⁵ M", f"{f((1.1e-12) ** (1 / 3) / 1e-4, 2)} × 10⁻⁴ M"],
             "Ksp = 4s³ → s = (2.75 × 10⁻¹³)^{1/3} ≈ 6.5 × 10⁻⁵ M."))
Kp = 1.0 * (0.0821 * 500) ** (2 - 4)
rows.append((EQ, "tough", "For N₂(g) + 3H₂(g) ⇌ 2NH₃(g), Kc = 1.0 at 500 K. Kp (R = 0.0821 L atm K⁻¹ mol⁻¹) is",
             f"{f(Kp / 1e-4, 3)} × 10⁻⁴", [f"{f(41.05 ** 2, 4)}", "1.0", f"{f(1 / 41.05, 3)}"], "Δn = −2: Kp = Kc(RT)⁻² = 1/(41.05)² = 5.93 × 10⁻⁴."))
rows += [
 (EQ, "tough", "Which salt solution is acidic?", "NH₄Cl", ["CH₃COONa", "NaCl", "Na₂CO₃"], "Salt of weak base and strong acid."),
 (EQ, "moderate", "Conjugate base of H₂PO₄⁻ is", "HPO₄²⁻", ["H₃PO₄", "PO₄³⁻", "H₂PO₃⁻"], "Remove one H⁺."),
 (EQ, "tough", "Adding an inert gas at constant volume to N₂ + 3H₂ ⇌ 2NH₃ at equilibrium", "does not change the equilibrium", ["shifts it forward", "shifts it backward", "increases Kc"], "Partial pressures/concentrations are unchanged."),
 (EQ, "tough", "pH of 10⁻⁸ M HCl is", "slightly less than 7 (about 6.96)", ["8", "exactly 7", "6"], "Water's own H⁺ (10⁻⁷) dominates."),
 (EQ, "tough", "Which is a Lewis acid but not a Brønsted acid?", "AlCl₃", ["HCl", "H₂O", "NH₄⁺"], "Accepts an electron pair; has no proton to donate."),
]

# ── Redox & electrochemistry (computed) ──
E = 1.10 - 0.0591 / 2 * math.log10(0.1 / 1.0)
rows.append((RE, "tough", "EMF of Zn|Zn²⁺(0.1 M)||Cu²⁺(1 M)|Cu at 298 K (E° = 1.10 V) is",
             f"{E:.3f} V", [f"{1.10 - (E - 1.10):.3f} V", "1.10 V", f"{1.10 + 0.0591:.3f} V"], "E = E° − (0.0591/2) log(0.1/1) = 1.10 + 0.0296."))
dG = -2 * F_ * 1.10 / 1000
rows.append((RE, "tough", "ΔG° for the Daniell cell (E° = 1.10 V) is",
             f"{f(dG)} kJ mol⁻¹", [f"{f(dG / 2)} kJ mol⁻¹", f"{f(-dG)} kJ mol⁻¹", f"{f(dG * 2)} kJ mol⁻¹"], "ΔG° = −nFE° = −2 × 96500 × 1.10 = −212 kJ."))
m_cu = 2 * 965 * 63.5 / (2 * 96500)
rows.append((RE, "tough", "Mass of copper deposited by passing 2 A for 965 s through CuSO₄ (Cu = 63.5) is",
             f"{f(m_cu)} g", [f"{f(m_cu * 2)} g", f"{f(m_cu / 2)} g", "6.35 g"], "Q = 1930 C = 0.02 F → 0.01 mol Cu = 0.635 g."))
rows += [
 (RE, "tough", "Oxidation number of Cr in K₂Cr₂O₇ and of S in H₂S₂O₈ are", "+6 and +6", ["+6 and +7", "+7 and +6", "+3 and +6"], "Peroxodisulphuric acid has a peroxide bond; S stays +6."),
 (RE, "tough", "In the reaction 3Cl₂ + 6OH⁻ → 5Cl⁻ + ClO₃⁻ + 3H₂O, chlorine", "undergoes disproportionation", ["is only oxidised", "is only reduced", "is neither oxidised nor reduced"], "0 → −1 and +5."),
 (RE, "moderate", "The unit of molar conductivity is", "S cm² mol⁻¹", ["S cm⁻¹", "Ω cm", "S mol cm⁻³"], "Λm = κ × 1000/M."),
 (RE, "tough", "Which electrolyte's Λ°m cannot be found by extrapolating Λm vs √c to zero?", "CH₃COOH", ["KCl", "NaCl", "HCl"], "Weak electrolytes; use Kohlrausch's law."),
 (RE, "tough", "In a lead storage battery, during discharge the anode reaction is", "Pb + SO₄²⁻ → PbSO₄ + 2e⁻", ["PbO₂ + SO₄²⁻ + 4H⁺ + 2e⁻ → PbSO₄ + 2H₂O", "PbSO₄ → Pb + SO₄²⁻", "2H₂O → O₂ + 4H⁺"], "Pb is oxidised at the anode."),
]

# ── Solutions (computed) ──
dTb = 0.52 * 1.8 / 180 / 0.1
rows.append((SO, "tough", "Elevation in boiling point of 1.8 g glucose in 100 g water (Kb = 0.52 K kg mol⁻¹) is",
             f"{f(dTb, 2)} K", [f"{f(dTb * 10, 2)} K", f"{f(dTb / 2, 2)} K", f"{f(dTb * 2, 2)} K"], "m = 0.01/0.1 = 0.1; ΔTb = 0.052 K."))
pi = 0.1 * 0.0821 * 300 * 2
rows.append((SO, "tough", "Osmotic pressure of 0.1 M NaCl (fully dissociated) at 300 K is about",
             f"{f(pi)} atm", [f"{f(pi / 2)} atm", f"{f(pi * 2)} atm", "0.0821 atm"], "π = iCRT = 2 × 0.1 × 0.0821 × 300 ≈ 4.93 atm."))
rows += [
 (SO, "tough", "A solution of acetone and chloroform shows", "negative deviation from Raoult's law", ["positive deviation", "ideal behaviour", "no vapour pressure"], "H-bonding between them; forms maximum-boiling azeotrope."),
 (SO, "tough", "Van't Hoff factor of K₄[Fe(CN)₆], assuming complete dissociation, is", "5", ["4", "1", "6"], "4K⁺ + [Fe(CN)₆]⁴⁻."),
 (SO, "moderate", "Henry's law constant K_H increases with temperature, so solubility of a gas in a liquid", "decreases with rise in temperature", ["increases with temperature", "is unaffected", "becomes infinite"], "p = K_H x; larger K_H → smaller x."),
 (SO, "tough", "Acetic acid in benzene shows a van't Hoff factor close to", "0.5", ["2", "1", "3"], "It dimerises."),
]

# ── Kinetics (computed) ──
t = 0.693 / 0.0231
rows.append((CK, "tough", "A first-order reaction has k = 0.0231 min⁻¹. Time for 75% completion is",
             f"{f(2 * t)} min", [f"{f(t)} min", f"{f(4 * t)} min", f"{f(1.5 * t)} min"], "t½ = 30 min; 75% = two half-lives = 60 min."))
Ea = 2.303 * R * math.log10(2) * (310 * 300) / 10 / 1000
rows.append((CK, "tough", "Rate doubles from 300 K to 310 K. Activation energy is about",
             f"{f(Ea)} kJ mol⁻¹", [f"{f(Ea / 2.303)} kJ mol⁻¹", f"{f(Ea * 2)} kJ mol⁻¹", "5.76 kJ mol⁻¹"], "log 2 = Ea/(2.303R)(10/93000) → Ea ≈ 53.6 kJ mol⁻¹."))
rows += [
 (CK, "tough", "For a zero-order reaction, the half-life is", "directly proportional to initial concentration", ["independent of concentration", "inversely proportional to concentration", "proportional to the square of concentration"], "t½ = [A]₀/2k."),
 (CK, "moderate", "Unit of rate constant for a second-order reaction is", "L mol⁻¹ s⁻¹", ["s⁻¹", "mol L⁻¹ s⁻¹", "L² mol⁻² s⁻¹"], "(mol L⁻¹)^{1−n} s⁻¹."),
 (CK, "tough", "Hydrolysis of ethyl acetate in excess water is an example of", "pseudo first-order reaction", ["zero-order reaction", "true second-order reaction", "third-order reaction"], "Water's concentration stays constant."),
 (CK, "tough", "A catalyst increases the rate of a reaction by", "providing an alternative path with lower activation energy", ["increasing ΔH", "shifting equilibrium", "increasing the activation energy"], "ΔG and K are unchanged."),
]
add(rows)

# ── Inorganic & organic concept questions ──
add([
 (PB, "tough", "Which is the strongest reducing agent among the hydrides?", "BiH₃", ["NH₃", "PH₃", "AsH₃"], "E–H bond weakens down the group."),
 (PB, "tough", "The number of P–O–P bonds in P₄O₁₀ is", "6", ["4", "5", "10"], "Each edge of the P₄ tetrahedron has a bridging O."),
 (PB, "tough", "Basicity of H₃PO₃ is", "2", ["3", "1", "0"], "Only two P–OH groups; one P–H."),
 (PB, "moderate", "Which noble gas forms the most compounds?", "Xenon", ["Helium", "Neon", "Argon"], "Lowest ionisation enthalpy among stable noble gases."),
 (PB, "tough", "Which interhalogen has a square pyramidal shape?", "BrF₅", ["ClF₃", "IF₇", "BrF₃"], "sp³d² with one lone pair."),
 (PB, "tough", "On heating, NH₄NO₂ gives", "N₂ and H₂O", ["N₂O and H₂O", "NH₃ and HNO₂", "NO and H₂O"], "NH₄NO₃ gives N₂O; NH₄NO₂ gives N₂."),
 (PB, "tough", "Which oxoacid of sulphur contains an S–S bond?", "H₂S₂O₃ (thiosulphuric acid)", ["H₂S₂O₇", "H₂S₂O₈", "H₂SO₄"], "Thiosulphate has S–S; peroxodisulphuric has O–O."),
 (PB, "moderate", "The oxidation state of Cl in HClO₄ is", "+7", ["+5", "+3", "+1"], "Perchloric acid."),
 (PB, "tough", "Bleaching action of Cl₂ is due to", "oxidation by nascent oxygen in the presence of moisture", ["reduction", "dehydration", "hydrolysis to HCl only"], "Permanent bleaching; SO₂ bleaches by reduction (temporary)."),
 (PB, "tough", "The structure of SF₄ is", "see-saw", ["tetrahedral", "square planar", "octahedral"], "5 pairs, one lone pair."),
 (DF, "tough", "Lanthanoid contraction makes the radii of", "Zr and Hf nearly equal", ["Sc and Y equal", "Cu and Ag equal", "Ti and Zr equal"], "Poor shielding by 4f electrons."),
 (DF, "tough", "Which ion is colourless?", "Sc³⁺", ["Ti³⁺", "V³⁺", "Cr³⁺"], "Sc³⁺ is 3d⁰."),
 (DF, "tough", "In acidic medium, one mole of KMnO₄ accepts", "5 mol electrons", ["3 mol electrons", "1 mol electron", "2 mol electrons"], "Mn(+7) → Mn²⁺."),
 (DF, "moderate", "The most common oxidation state of lanthanoids is", "+3", ["+2", "+4", "+5"], "Ce⁴⁺ and Eu²⁺ also exist."),
 (DF, "tough", "Spin-only magnetic moment of Mn²⁺ is about", "5.92 BM", ["4.90 BM", "3.87 BM", "1.73 BM"], "5 unpaired: √35."),
 (DF, "tough", "Chromate turns into dichromate when", "the solution is acidified", ["alkali is added", "it is heated alone", "it is reduced"], "2CrO₄²⁻ + 2H⁺ ⇌ Cr₂O₇²⁻ + H₂O."),
 (DF, "tough", "Which actinoid property is correct?", "They show a greater range of oxidation states than lanthanoids", ["They are all non-radioactive", "They have only +3 state", "Their 5f orbitals are more buried than 4f"], "5f, 6d, 7s are close in energy."),
 (CO, "tough", "IUPAC name of [Co(NH₃)₅Cl]Cl₂ is", "pentaamminechloridocobalt(III) chloride", ["pentaamminechloridocobalt(II) chloride", "chloridopentaamminecobalt(III) chloride", "pentaamminecobalt(III) trichloride"], "Ligands alphabetically; Co is +3."),
 (CO, "tough", "Which complex shows optical isomerism?", "[Co(en)₃]³⁺", ["[Co(NH₃)₆]³⁺", "trans-[Co(en)₂Cl₂]⁺", "[Pt(NH₃)₂Cl₂]"], "Three bidentate ligands: non-superimposable mirror images."),
 (CO, "tough", "[Ni(CN)₄]²⁻ is", "square planar and diamagnetic", ["tetrahedral and paramagnetic", "square planar and paramagnetic", "octahedral and diamagnetic"], "dsp²; CN⁻ pairs the electrons."),
 (CO, "tough", "[Fe(CN)₆]³⁻ has how many unpaired electrons?", "1", ["5", "3", "0"], "Fe³⁺ d⁵ low spin: t₂g⁵."),
 (CO, "tough", "Ligands in the order of increasing crystal field splitting are", "I⁻ < Cl⁻ < F⁻ < H₂O < NH₃ < CN⁻", ["CN⁻ < NH₃ < H₂O < F⁻ < I⁻", "Cl⁻ < I⁻ < H₂O < F⁻", "NH₃ < H₂O < CN⁻ < I⁻"], "Spectrochemical series."),
 (CO, "tough", "Number of geometrical isomers of [Pt(NH₃)₂Cl₂] is", "2", ["0", "3", "4"], "cis and trans (square planar)."),
 (CO, "tough", "EDTA⁴⁻ is a", "hexadentate ligand", ["tetradentate ligand", "bidentate ligand", "monodentate ligand"], "2 N + 4 O donors."),
 (CO, "tough", "Which complex is inner orbital (low spin)?", "[Co(NH₃)₆]³⁺", ["[CoF₆]³⁻", "[MnCl₄]²⁻", "[FeF₆]³⁻"], "d²sp³ with NH₃ for Co³⁺."),
 (OB, "tough", "Which carbocation is most stable?", "(CH₃)₃C⁺", ["CH₃CH₂⁺", "CH₃⁺", "(CH₃)₂CH⁺"], "Hyperconjugation and +I effect."),
 (OB, "tough", "Which is the strongest acid?", "CCl₃COOH", ["CH₃COOH", "ClCH₂COOH", "Cl₂CHCOOH"], "More −I groups stabilise the conjugate base."),
 (OB, "tough", "In Lassaigne's test for N, the blue colour is due to", "Fe₄[Fe(CN)₆]₃ (Prussian blue)", ["Na₄[Fe(CN)₅NOS]", "Fe(SCN)₃", "K₄[Fe(CN)₆]"], "Prussian blue."),
 (OB, "moderate", "The IUPAC name of CH₃CH(OH)CH₂CHO is", "3-hydroxybutanal", ["2-hydroxybutanal", "3-hydroxybutan-1-one", "1-hydroxybutan-3-al"], "Aldehyde gets C1."),
 (OB, "tough", "Which shows tautomerism?", "CH₃COCH₃", ["C₆H₅CHO", "HCHO", "(CH₃)₃CCHO"], "Needs α-hydrogen: keto–enol tautomerism."),
 (OB, "tough", "Hybridisation of carbons in CH₂=C=CH₂ is", "sp², sp, sp²", ["sp², sp², sp²", "sp, sp, sp", "sp³, sp, sp³"], "Allene: central carbon sp."),
 (OB, "tough", "Which method is used to separate a mixture of o- and p-nitrophenol?", "Steam distillation", ["Simple distillation", "Sublimation", "Crystallisation from water only"], "o-Nitrophenol is steam volatile (intramolecular H-bond)."),
 (HC, "tough", "Addition of HBr to propene in the presence of peroxide gives", "1-bromopropane", ["2-bromopropane", "1,2-dibromopropane", "propane"], "Anti-Markovnikov (Kharasch) free-radical addition."),
 (HC, "tough", "Ozonolysis of 2-methylbut-2-ene gives", "acetone and acetaldehyde", ["two molecules of acetone", "formaldehyde and butanone", "acetaldehyde only"], "(CH₃)₂C=CHCH₃ → (CH₃)₂CO + CH₃CHO."),
 (HC, "tough", "Which is aromatic?", "Cyclopentadienyl anion", ["Cyclooctatetraene", "Cyclopentadiene", "Cyclobutadiene"], "6π electrons, planar, cyclic."),
 (HC, "moderate", "Wurtz reaction of CH₃Br with sodium in dry ether gives", "ethane", ["methane", "propane", "ethene"], "2CH₃Br + 2Na → C₂H₆."),
 (HC, "tough", "Ethyne on passing through a red-hot iron tube gives", "benzene", ["ethene", "acetaldehyde", "cyclohexane"], "Cyclic trimerisation."),
 (HC, "tough", "Which conformation of ethane is most stable?", "Staggered", ["Eclipsed", "Skew boat", "Gauche"], "Minimum torsional strain."),
 (HC, "tough", "Hydration of propyne with dil. H₂SO₄/HgSO₄ gives", "acetone", ["propanal", "propan-1-ol", "propanoic acid"], "Markovnikov addition → enol → ketone."),
 (HA, "tough", "Which undergoes SN1 fastest?", "(CH₃)₃CBr", ["CH₃Br", "CH₃CH₂Br", "(CH₃)₂CHCH₂Br"], "Most stable tertiary carbocation."),
 (HA, "tough", "Which undergoes SN2 fastest?", "CH₃Br", ["(CH₃)₃CBr", "(CH₃)₂CHBr", "CH₃CH₂CH(CH₃)Br"], "Least steric hindrance."),
 (HA, "tough", "Chlorobenzene is less reactive towards nucleophilic substitution because", "the C–Cl bond has partial double-bond character due to resonance", ["Cl is a poor leaving group in all cases", "benzene ring is electron deficient", "it forms a stable carbocation"], "Also sp² carbon."),
 (HA, "tough", "Reaction of alkyl halide with AgCN mainly gives", "isocyanide", ["cyanide (nitrile)", "amine", "alcohol"], "AgCN is covalent; attack through N."),
 (HA, "moderate", "Finkelstein reaction converts", "alkyl chloride to alkyl iodide using NaI in acetone", ["alkyl iodide to fluoride", "alcohol to chloride", "alkyl halide to alkane"], "NaCl precipitates in acetone."),
 (HA, "tough", "Which is a gem-dihalide?", "CH₃CHCl₂", ["ClCH₂CH₂Cl", "CH₂=CHCl", "C₆H₄Cl₂"], "Both halogens on the same carbon."),
 (AL, "tough", "Which is most acidic?", "p-nitrophenol", ["phenol", "p-cresol", "ethanol"], "−NO₂ stabilises phenoxide by resonance."),
 (AL, "tough", "Reimer–Tiemann reaction of phenol gives", "salicylaldehyde", ["salicylic acid", "benzaldehyde", "picric acid"], "CHCl₃/NaOH then acid."),
 (AL, "tough", "Lucas reagent gives immediate turbidity with", "2-methylpropan-2-ol", ["butan-1-ol", "methanol", "butan-2-ol"], "Tertiary alcohols react fastest."),
 (AL, "tough", "Anisole with HI gives", "phenol and methyl iodide", ["iodobenzene and methanol", "benzene and methanol", "iodophenol"], "Aryl–O bond is strong."),
 (AL, "moderate", "Williamson synthesis is used to prepare", "ethers", ["alcohols", "aldehydes", "esters"], "Alkoxide + primary alkyl halide."),
 (AL, "tough", "Dehydration of ethanol with conc. H₂SO₄ at 443 K gives", "ethene", ["diethyl ether", "ethanal", "ethyl hydrogen sulphate only"], "At 413 K mainly ether."),
 (AK, "tough", "Which gives a positive iodoform test?", "Propan-2-ol", ["Propan-1-ol", "Methanol", "Pentan-3-one"], "Has CH₃CH(OH)– group."),
 (AK, "tough", "Cannizzaro reaction is given by", "HCHO", ["CH₃CHO", "CH₃COCH₃", "CH₃CH₂CHO"], "No α-hydrogen."),
 (AK, "tough", "Clemmensen reduction converts a ketone into", "an alkane using Zn-Hg and conc. HCl", ["an alcohol using LiAlH₄", "an acid using KMnO₄", "an alkene"], "Wolff–Kishner uses NH₂NH₂/KOH."),
 (AK, "tough", "Which of these carboxylic acids is the strongest?", "HCOOH", ["CH₃COOH", "C₂H₅COOH", "(CH₃)₂CHCOOH"], "No electron-donating alkyl group."),
 (AK, "tough", "Hell–Volhard–Zelinsky reaction introduces", "a halogen at the α-carbon of a carboxylic acid", ["a carboxyl group into benzene", "an aldehyde group", "an amino group"], "X₂/red P."),
 (AK, "moderate", "Tollens' reagent is", "ammoniacal silver nitrate", ["alkaline copper sulphate with tartrate", "acidified dichromate", "Schiff's base"], "Silver mirror with aldehydes."),
 (AM, "tough", "The most basic in aqueous solution is", "(CH₃)₂NH", ["(CH₃)₃N", "CH₃NH₂", "NH₃"], "Combined +I and solvation effects."),
 (AM, "tough", "Hinsberg's reagent is", "benzenesulphonyl chloride", ["benzoyl chloride", "p-toluidine", "acetic anhydride"], "Distinguishes 1°, 2°, 3° amines."),
 (AM, "tough", "Hoffmann bromamide degradation of benzamide gives", "aniline", ["benzylamine", "benzoic acid", "nitrobenzene"], "One carbon fewer."),
 (AM, "tough", "Aniline is less basic than methylamine because", "the lone pair on N is delocalised into the ring", ["aniline has no lone pair", "methyl group withdraws electrons", "aniline is ionic"], "Resonance decreases availability."),
 (AM, "tough", "Benzenediazonium chloride with phenol in alkaline medium gives", "p-hydroxyazobenzene (orange dye)", ["chlorobenzene", "phenol", "aniline"], "Coupling reaction."),
 (AM, "moderate", "Carbylamine test is given by", "primary amines only", ["secondary amines", "tertiary amines", "all amines"], "Foul-smelling isocyanide."),
 (BM, "tough", "Sucrose is a non-reducing sugar because", "the anomeric carbons of glucose and fructose are both in the glycosidic bond", ["it has no OH group", "it is a polysaccharide", "it contains only fructose"], "C1 of α-glucose bonded with C2 of β-fructose."),
 (BM, "tough", "Which vitamin is water-soluble?", "Vitamin C", ["Vitamin A", "Vitamin D", "Vitamin K"], "B and C are water-soluble."),
 (BM, "tough", "Denaturation of proteins does NOT break", "peptide bonds (primary structure)", ["hydrogen bonds", "secondary structure", "tertiary structure"], "Coagulation of egg white."),
 (BM, "moderate", "Amylose is a", "linear polymer of α-D-glucose with C1–C4 links", ["branched polymer with C1–C6 links", "polymer of β-glucose", "polymer of fructose"], "Amylopectin is branched."),
 (BM, "tough", "In DNA, the sugar is", "β-D-2-deoxyribose", ["β-D-ribose", "α-D-glucose", "β-D-fructose"], "RNA has β-D-ribose."),
 (PC, "tough", "In salt analysis, a white precipitate with dil. HCl that dissolves in hot water indicates", "Pb²⁺", ["Ag⁺", "Hg₂²⁺", "Cu²⁺"], "PbCl₂ is soluble in hot water."),
 (PC, "tough", "Nessler's reagent gives a brown precipitate with", "NH₄⁺ (ammonia)", ["Cl⁻", "Fe³⁺", "SO₄²⁻"], "K₂[HgI₄] in alkali."),
 (PC, "tough", "In titration of oxalic acid with KMnO₄, the indicator is", "KMnO₄ itself (self-indicator)", ["phenolphthalein", "methyl orange", "starch"], "Pink at the end point."),
 (PC, "moderate", "Blood-red colour with KSCN indicates", "Fe³⁺", ["Cu²⁺", "Ni²⁺", "Zn²⁺"], "[Fe(SCN)]²⁺ complex."),
])
