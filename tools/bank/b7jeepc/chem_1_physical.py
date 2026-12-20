# JEE Main Chemistry batch 7 — physical chemistry numericals. All values computed here; wrong options are typical slips.
log10, ln, sq, exp = math.log10, math.log, math.sqrt, math.exp
R_, F_ = 8.314, 96500
MOLE, AS, TH, EQ, RE, SOL, CK, CB, PER = ("Some Basic Concepts of Chemistry", "Atomic Structure", "Thermodynamics", "Equilibrium",
                                         "Redox Reactions and Electrochemistry", "Solutions", "Chemical Kinetics",
                                         "Chemical Bonding and Molecular Structure", "Classification of Elements and Periodicity")


def I(v):
    assert abs(v - round(v)) < 1e-6, v
    return round(v)


# ── Mole concept ──
for (mA, MA, mB, MB, nA, nB) in [(10, 2, 64, 32, 2, 1), (4, 2, 16, 32, 2, 1), (24, 12, 32, 32, 1, 1)]:
    # A + B → product (stoichiometry nA:nB); find limiting product moles
    a, b = mA / MA, mB / MB
    ext = min(a / nA, b / nB)
    N(MOLE, "t", f"{mA} g of A (M = {MA}) reacts with {mB} g of B (M = {MB}) as {nA if nA > 1 else ''}A + {nB if nB > 1 else ''}B → P. Moles of P formed are", ext,
      [max(a / nA, b / nB), a + b, ext / 2], "Find the limiting reagent first.", " mol", 3)
for (M_, d_, w_) in [(98, 1.84, 98), (36.5, 1.18, 36), (63, 1.4, 70)]:
    Mol = w_ / 100 * d_ * 1000 / M_
    N(MOLE, "t", f"A {w_}% (w/w) solution of a solute of molar mass {M_} has density {d_} g mL⁻¹. Its molarity is", Mol, [w_ * 10 / M_, w_ / M_, Mol * d_], "M = (w% × d × 10)/M_solute.", " M", 3)
for (w_, M_, W_) in [(18, 180, 500), (6, 60, 250), (4, 40, 200)]:
    N(MOLE, "m", f"{w_} g of a solute (M = {M_}) dissolved in {W_} g of water. The molality is", w_ / M_ / (W_ / 1000), [w_ / M_ / W_, w_ / M_, w_ / M_ * W_ / 1000], "m = n/kg solvent.", " mol kg⁻¹", 3)
NUM(MOLE, "t", "Volume (in mL) of 0.1 M H₂SO₄ needed to neutralise 20 mL of 0.2 M NaOH is", 20, "n(H⁺) = n(OH⁻): 0.2V = 4 mmol.")
NUM(MOLE, "t", "Number of oxygen atoms in 0.5 mol of CO₂ is x × 10²³ (N_A = 6 × 10²³). x equals", 6, "1 mol O atoms.")
NUM(MOLE, "t", "Mass (in g) of CaCO₃ needed to produce 11.2 L of CO₂ at STP (22.4 L mol⁻¹) is", 50, "0.5 mol × 100.")
NUM(MOLE, "t", "A hydrocarbon has 80% C by mass. The number of H atoms per C atom in its empirical formula is", 3, "C : H = 80/12 : 20/1 = 6.67 : 20 = 1 : 3.")
NUM(MOLE, "t", "Equivalent mass of KMnO₄ (M = 158) in acidic medium is", 31.6, "n-factor 5.")

# ── Atomic structure ──
for (n1, n2) in [(3, 2), (4, 2), (2, 1), (5, 3)]:
    nu = 1.097e7 * (1 / n1 ** 2 - 1 / n2 ** 2) if n1 < n2 else 1.097e7 * (1 / n2 ** 2 - 1 / n1 ** 2)
    lam = 1 / nu * 1e9
    N(AS, "t", f"Wavelength of the photon emitted in the H-atom transition n = {n1} → n = {n2} (R_H = 1.097 × 10⁷ m⁻¹) is", lam, [1e9 / (1.097e7 * abs(1 / n1 - 1 / n2)), lam * 2, lam / 2], "1/λ = R(1/n₂² − 1/n₁²).", " nm", 3)
for (v_, m_) in [(1e6, 9.1e-31), (2e6, 9.1e-31), (1e3, 1.67e-27)]:
    N(AS, "t", f"de Broglie wavelength of a particle of mass {fmt(m_, 3)} kg at {fmt(v_, 1)} m s⁻¹ (h = 6.626 × 10⁻³⁴ J s) is", 6.626e-34 / (m_ * v_) * 1e9,
      [6.626e-34 * m_ * v_ * 1e9, 6.626e-34 / (m_ * v_ ** 2) * 1e9, 6.626e-34 / (m_ * v_) * 1e10], "λ = h/mv.", " nm", 3)
for (n_, l_) in [(4, 2), (3, 1), (5, 3), (4, 0)]:
    NUM(AS, "t", f"The number of radial nodes in an orbital with n = {n_}, l = {l_} is", n_ - l_ - 1, "n − l − 1.")
for (Z_, ion) in [(26, "Fe³⁺"), (25, "Mn²⁺"), (29, "Cu²⁺"), (24, "Cr³⁺")]:
    unp = {"Fe³⁺": 5, "Mn²⁺": 5, "Cu²⁺": 1, "Cr³⁺": 3}[ion]
    N(AS, "t", f"Spin-only magnetic moment of {ion} (Z = {Z_}) is", sq(unp * (unp + 2)), [sq(unp * (unp + 1)), unp, sq((unp + 1) * (unp + 3))], f"{unp} unpaired electrons: √(n(n + 2)) BM.", " BM", 3)
NUM(AS, "t", "The maximum number of electrons with n = 3 and mₛ = +½ is", 9, "n² orbitals, one +½ electron each.")
NUM(AS, "t", "The number of angular nodes in a 4f orbital is", 3, "l = 3.")
NUM(AS, "t", "The number of electrons in Cr (Z = 24) with l = 0 is", 7, "1s² 2s² 3s² 4s¹.")

# ── Thermodynamics ──
for (dH, dS, T_) in [(-100, -200, 300), (40, 100, 500), (-50, 50, 298), (20, -30, 400)]:
    dG = dH - T_ * dS / 1000
    N(TH, "t", f"For a reaction ΔH = {dH} kJ mol⁻¹ and ΔS = {dS} J K⁻¹ mol⁻¹. ΔG at {T_} K is", dG, [dH - T_ * dS, dH + T_ * dS / 1000, dS - T_ * dH / 1000], "ΔG = ΔH − TΔS (convert ΔS to kJ).", " kJ mol⁻¹", 3)
for (dH, dS) in [(30, 100), (44, 118), (6, 22)]:
    N(TH, "m", f"Above what temperature is a reaction with ΔH = +{dH} kJ mol⁻¹ and ΔS = +{dS} J K⁻¹ mol⁻¹ spontaneous?", dH * 1000 / dS, [dS / dH, dH / dS, dH * 100 / dS], "T > ΔH/ΔS.", " K", 3)
for (dng, T_, dU) in [(1, 300, -100), (-2, 298, -50), (2, 400, 20)]:
    dH = dU + dng * R_ * T_ / 1000
    N(TH, "t", f"For a gaseous reaction Δn_g = {dng}, ΔU = {dU} kJ mol⁻¹ at {T_} K. ΔH is", dH, [dU - dng * R_ * T_ / 1000, dU + dng * R_ * T_, dU], "ΔH = ΔU + Δn_g RT.", " kJ mol⁻¹", 3)
for (dG,) in [(-5.7,), (-11.4,), (5.7,)]:
    K_ = 10 ** (-dG * 1000 / (2.303 * R_ * 298))
    N(TH, "t", f"Standard Gibbs energy change of a reaction at 298 K is {dG} kJ mol⁻¹. The equilibrium constant is about", K_, [10 ** (-dG * 1000 / (R_ * 298)), -dG * 1000 / (2.303 * R_ * 298), 1 / K_], "ΔG° = −2.303RT log K.", "", 2)
NUM(TH, "t", "Using bond enthalpies (kJ mol⁻¹) H–H 436, Cl–Cl 242, H–Cl 431, the magnitude of ΔH (in kJ) for H₂ + Cl₂ → 2HCl is", 184, "436 + 242 − 862 = −184.")
NUM(TH, "t", "Work done (in J, magnitude) when 1 mol of an ideal gas expands against a constant 1 bar from 10 L to 20 L (1 L bar = 100 J) is", 1000, "PΔV = 10 L bar.")
NUM(TH, "t", "ΔfH of CO₂ and H₂O(l) are −393 and −286 kJ mol⁻¹; ΔcH of CH₄ is −890 kJ mol⁻¹. The magnitude of ΔfH of CH₄ (in kJ mol⁻¹) is", 75, "−393 − 572 + 890 = −75.")

# ── Equilibrium ──
for (c_, Ka) in [(0.1, 1.8e-5), (0.01, 1e-5), (0.2, 4e-6), (0.05, 2e-5)]:
    pH = -log10(sq(Ka * c_))
    N(EQ, "t", f"pH of {c_} M weak monoprotic acid (Ka = {fmt(Ka, 2)}) is", pH, [-log10(Ka * c_), -log10(c_), -log10(sq(Ka / c_))], "[H⁺] = √(Ka C).", "", 3)
for (ca, cs, pKa) in [(0.15, 0.1, 4.74), (0.1, 0.2, 4.74), (0.2, 0.05, 4.76), (0.3, 0.1, 9.25)]:
    pH = pKa + log10(cs / ca)
    N(EQ, "t", f"A buffer has {ca} M acid and {cs} M conjugate base (pKa = {pKa}). Its pH is", pH, [pKa + log10(ca / cs), pKa, pKa - log10(cs)], "Henderson: pH = pKa + log([A⁻]/[HA]).", "", 3)
for (Ksp, typ) in [(4e-12, "AB2"), (1.6e-9, "AB"), (2.7e-15, "AB2"), (1.08e-10, "A2B3x")]:
    if typ == "AB": s_ = sq(Ksp); txt = "AB"
    elif typ == "AB2": s_ = (Ksp / 4) ** (1 / 3); txt = "AB₂"
    else: continue
    N(EQ, "t", f"Solubility of a sparingly soluble salt {txt} with Ksp = {fmt(Ksp, 2)} is", s_, [sq(Ksp) if typ == "AB2" else (Ksp / 4) ** (1 / 3), Ksp / 2, s_ * 2], "AB: s = √Ksp; AB₂: s = (Ksp/4)^{1/3}.", " mol L⁻¹", 3)
for (Kc, dn, T_) in [(4, 1, 300), (0.5, -1, 500), (10, 2, 400)]:
    Kp = Kc * (0.0821 * T_) ** dn
    N(EQ, "t", f"Kc = {Kc} for a gaseous equilibrium with Δn = {dn} at {T_} K. Kp (R = 0.0821 L atm K⁻¹ mol⁻¹) is", Kp, [Kc * (0.0821 * T_) ** (-dn), Kc * (R_ * T_) ** dn, Kc], "Kp = Kc(RT)^{Δn}.", "", 3)
NUM(EQ, "t", "pH of 10⁻³ M NaOH at 25 °C is", 11, "pOH = 3.")
NUM(EQ, "t", "For PCl₅ ⇌ PCl₃ + Cl₂ starting with 1 mol PCl₅ in 1 L, 50% dissociates. Kc ×100 equals", 50, "Kc = 0.5 × 0.5/0.5 = 0.5.")
NUM(EQ, "t", "Degree of dissociation (in %) of 0.1 M acetic acid with Ka = 1 × 10⁻⁵ is", 1, "α = √(Ka/C) = 0.01.")
NUM(EQ, "t", "The pH of a solution obtained by mixing 50 mL of 0.2 M HCl and 50 mL of 0.1 M NaOH is (nearest integer)", 1, "Excess H⁺ 5 mmol in 100 mL → 0.05 M → pH 1.3.")
NUM(EQ, "t", "Hydrolysis: pH of 0.1 M CH₃COONa (Ka = 10⁻⁵) at 25 °C is", 9, "pH = 7 + ½(pKa + log C) = 7 + ½(5 − 1).")

# ── Electrochemistry and redox ──
for (E0, n_, Q_) in [(1.1, 2, 0.01), (0.46, 2, 100), (0.78, 1, 10), (1.5, 3, 0.001)]:
    E_ = E0 - 0.0591 / n_ * log10(Q_)
    N(RE, "t", f"A cell has E° = {E0} V, n = {n_} and reaction quotient Q = {Q_} at 298 K. E_cell is", E_, [E0 + 0.0591 / n_ * log10(Q_), E0 - 0.0591 / n_ * ln(Q_), E0], "Nernst: E = E° − (0.0591/n) log Q.", " V", 3)
for (E0, n_) in [(1.1, 2), (0.3, 1), (0.59, 2)]:
    dG = -n_ * F_ * E0 / 1000
    N(RE, "m", f"ΔG° for a cell reaction with n = {n_} and E° = {E0} V is", dG, [-dG, dG / n_ if n_ > 1 else 2 * dG, dG * 1000], "ΔG° = −nFE°.", " kJ mol⁻¹", 3)
for (I_, t_, M_, z_) in [(2, 965, 63.5, 2), (5, 1930, 108, 1), (3, 3600, 27, 3)]:
    m_ = I_ * t_ * M_ / (z_ * F_)
    N(RE, "t", f"A current of {I_} A for {t_} s deposits a metal (M = {M_}, charge +{z_}). Mass deposited is", m_, [m_ * 2, m_ / 2, I_ * t_ / (z_ * F_)], "m = ItM/(zF).", " g", 3)
for (k_, c_) in [(0.0141, 0.1), (0.00249, 0.02), (0.0013, 0.01)]:
    N(RE, "m", f"Conductivity of a {c_} M solution is {k_} S cm⁻¹. Its molar conductivity is", k_ * 1000 / c_, [k_ / c_, k_ * c_ * 1000, k_ * 100 / c_], "Λm = κ × 1000/C (S cm² mol⁻¹).", " S cm² mol⁻¹", 3)
NUM(RE, "t", "The oxidation state of Cr in K₂Cr₂O₇ is", 6, "2 + 2x − 14 = 0.")
NUM(RE, "t", "The number of electrons transferred when MnO₄⁻ is reduced to Mn²⁺ is", 5, "+7 → +2.")
NUM(RE, "t", "In the balanced equation for Cr₂O₇²⁻ + Fe²⁺ + H⁺ → Cr³⁺ + Fe³⁺ + H₂O, the coefficient of Fe²⁺ is", 6, "6 electrons accepted by Cr₂O₇²⁻.")
NUM(RE, "t", "Faradays needed to deposit 1 mol of Al from Al³⁺ are", 3, "3 e⁻ per Al.")

# ── Solutions ──
for (w_, M_, W_, Kf) in [(6, 60, 500, 1.86), (18, 180, 200, 1.86), (12.8, 128, 100, 5.12)]:
    dT = Kf * w_ / M_ / (W_ / 1000)
    N(SOL, "m", f"Depression in freezing point when {w_} g of a non-electrolyte (M = {M_}) dissolves in {W_} g of solvent (Kf = {Kf} K kg mol⁻¹) is", dT, [Kf * w_ / M_, dT * 2, Kf * w_ / (M_ * W_)], "ΔTf = Kf m.", " K", 3)
for (i_, m_, Kb) in [(2, 0.1, 0.52), (3, 0.2, 0.52), (1.8, 0.5, 0.52)]:
    N(SOL, "t", f"A solute with van't Hoff factor {i_} forms a {m_} m aqueous solution (Kb = {Kb} K kg mol⁻¹). Elevation of boiling point is", i_ * Kb * m_, [Kb * m_, Kb * m_ / i_, i_ * Kb * m_ * 2], "ΔTb = iKb m.", " K", 3)
for (c_, T_, i_) in [(0.1, 300, 1), (0.05, 310, 2), (0.2, 298, 1)]:
    N(SOL, "t", f"Osmotic pressure of a {c_} M solution at {T_} K with i = {i_} (R = 0.0821 L atm K⁻¹ mol⁻¹) is", i_ * c_ * 0.0821 * T_, [c_ * 0.0821 * T_ / i_ if i_ > 1 else c_ * 8.314 * T_, c_ * 0.0821 * (T_ - 273), i_ * c_ * 0.0821 * T_ * 2], "π = iCRT.", " atm", 3)
for (pA, pB, xA) in [(100, 60, 0.4), (80, 20, 0.25), (150, 50, 0.6)]:
    P_ = pA * xA + pB * (1 - xA); yA = pA * xA / P_
    N(SOL, "t", f"Two liquids A (p° = {pA} mm Hg) and B (p° = {pB} mm Hg) form an ideal solution with x_A = {xA}. Mole fraction of A in the vapour is", yA, [xA, pA * (1 - xA) / P_, pA / (pA + pB)], "y_A = p_A/P_total.", "", 3)
NUM(SOL, "t", "The van't Hoff factor for K₄[Fe(CN)₆] assuming complete dissociation is", 5, "4K⁺ + [Fe(CN)₆]⁴⁻.")
NUM(SOL, "t", "Relative lowering of vapour pressure of a solution with mole fraction of solute 0.02, multiplied by 100, is", 2, "Raoult: Δp/p° = x_solute.")
NUM(SOL, "t", "Acetic acid dimerises 100% in benzene. Its van't Hoff factor, multiplied by 10, is", 5, "i = 1/2.")

# ── Kinetics ──
for (k_, ) in [(0.0693,), (0.0231,), (0.01386,)]:
    N(CK, "m", f"A first-order reaction has k = {k_} min⁻¹. Time for 50% completion is", 0.693 / k_, [1 / k_, 0.693 * k_, 2.303 / k_], "t₁/₂ = 0.693/k.", " min", 3)
for (frac, k_) in [(0.75, 0.0693), (0.9, 0.0461), (0.99, 0.2303)]:
    t_ = 2.303 / k_ * log10(1 / (1 - frac))
    N(CK, "t", f"Time for {int(frac * 100)}% completion of a first-order reaction with k = {k_} min⁻¹ is", t_, [frac / k_, 0.693 / k_, 2.303 / k_ * log10(1 / frac)], "t = (2.303/k) log(a/(a − x)).", " min", 3)
for (T1, T2, r_) in [(300, 310, 2), (300, 320, 4), (298, 308, 3)]:
    Ea = 2.303 * R_ * log10(r_) * T1 * T2 / (T2 - T1) / 1000
    N(CK, "t", f"Rate constant becomes {r_} times when temperature rises from {T1} K to {T2} K. Activation energy is", Ea, [Ea * 2.303, R_ * log10(r_) * T1 * T2 / (T2 - T1) / 1000, Ea / 2], "log(k₂/k₁) = (Ea/2.303R)(1/T₁ − 1/T₂).", " kJ mol⁻¹", 3)
for (a0, k_) in [(0.8, 0.02), (1.0, 0.05), (0.5, 0.01)]:
    N(CK, "t", f"A zero-order reaction has [A]₀ = {a0} M and k = {k_} M s⁻¹. Its half-life is", a0 / (2 * k_), [0.693 / k_, a0 / k_, 2 * k_ / a0], "t₁/₂ = [A]₀/2k.", " s", 3)
NUM(CK, "t", "For a first-order reaction, the time for 99.9% completion is n times its half-life (nearest integer). n equals", 10, "log 1000 × 2.303/0.693 ≈ 9.97.")
NUM(CK, "t", "Doubling [A] increases the rate 8 times. The order with respect to A is", 3, "2ⁿ = 8.")
NUM(CK, "t", "For 2A → B, rate of disappearance of A is 0.4 M s⁻¹. Rate of formation of B (in M s⁻¹, ×10) is", 2, "−½ d[A]/dt = d[B]/dt.")
NUM(CK, "t", "The unit of the rate constant of a reaction is mol⁻² L² s⁻¹. Its order is", 3, "(mol L⁻¹)^{1−n} s⁻¹.")

# ── Bonding / periodicity numericals ──
NUM(CB, "t", "Bond order of O₂²⁻ by MO theory is", 1, "(10 − 8)/2 with 18 electrons → (10 − 8)/2 = 1.")
NUM(CB, "t", "The number of lone pairs on the central atom of XeF₄ is", 2, "8 valence e⁻, 4 used in bonds → 2 lone pairs.")
NUM(CB, "t", "Number of σ bonds in CH₂=CH–C≡N is", 6, "3 C–H + C=C σ + C–C σ + C≡N σ.")
NUM(CB, "t", "Number of 90° F–S–F angles in SF₆ is", 12, "Each of 6 F has 4 cis neighbours: 6 × 4/2.")
NUM(CB, "t", "The number of species among O₂, O₂⁺, O₂⁻, N₂, N₂⁺, C₂, B₂ that are paramagnetic is", 5, "O₂, O₂⁺, O₂⁻, N₂⁺, B₂; N₂ and C₂ are diamagnetic.")
NUM(PER, "t", "The atomic number of the element in period 5, group 14 is", 50, "Sn.")
NUM(PER, "t", "The number of elements in the 4th period of the periodic table is", 18, "K to Kr.")
