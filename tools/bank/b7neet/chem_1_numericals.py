# NEET Chemistry batch 7 — physical chemistry numericals. Every value below is computed when the
# builder runs; wrong options are common slips (wrong factor, missed stoichiometry, unit error).
L = math.log10
R, F, NA, h, c = 8.314, 96500, 6.022e23, 6.626e-34, 3e8
SB, AS, TH, EQ, RE, SO, CK = ("Some Basic Concepts of Chemistry", "Atomic Structure", "Thermodynamics", "Equilibrium",
                              "Redox Reactions and Electrochemistry", "Solutions", "Chemical Kinetics")
CL, CB = "Classification of Elements and Periodicity", "Chemical Bonding and Molecular Structure"

# ── Some Basic Concepts ──
n = 3.4 / 17
N(SB, "m", "Number of hydrogen atoms in 3.4 g of NH₃ is", n * 3 * NA, [n * NA, n * 4 * NA, 3.4 * 3 * NA], "0.2 mol NH₃ × 3 H × 6.022 × 10²³.")
N(SB, "t", "Mass of CaO formed by heating 25 g of CaCO₃ completely is", 25 / 100 * 56, [25 / 100 * 44, 25 * 56 / 44, 25], "CaCO₃ → CaO + CO₂; 0.25 mol gives 0.25 × 56 g.", " g")
N(SB, "t", "Volume of CO₂ at STP (22.4 L mol⁻¹) from 10 g CaCO₃ with excess HCl is", 0.1 * 22.4, [0.1 * 22.7 * 2, 0.2 * 22.4, 10 / 44 * 22.4], "0.1 mol CaCO₃ gives 0.1 mol CO₂.", " L")
N(SB, "t", "Mass of oxygen needed to burn 8 g of CH₄ completely is", 8 / 16 * 2 * 32, [8 / 16 * 32, 8 * 2 * 2 * 2, 8 / 16 * 3 * 32], "CH₄ + 2O₂ → CO₂ + 2H₂O: 0.5 mol × 2 × 32.", " g")
N(SB, "t", "If 4 g of H₂ and 32 g of O₂ react to form water, the mass of water formed is", 36, [72, 18, 32], "2H₂ + O₂ → 2H₂O; O₂ (1 mol) is limiting → 2 mol water.", " g", 2)
N(SB, "t", "Molarity of a solution of 4 g NaOH in 250 mL of solution is", 4 / 40 / 0.25, [4 / 40, 4 / 40 / 2.5, 4 / 0.25], "0.1 mol in 0.25 L.", " M", 2)
N(SB, "t", "Volume of water to be added to 200 mL of 0.5 M HCl to make it 0.2 M is", 200 * 0.5 / 0.2 - 200, [200 * 0.5 / 0.2, 200 * 0.2 / 0.5, 100], "M₁V₁ = M₂V₂ → V₂ = 500 mL; add 300 mL.", " mL")
N(SB, "t", "Mole fraction of solute in a 2 molal aqueous solution is", 2 / (2 + 1000 / 18), [2 / (1000 / 18), 2 / 1000, 2 / 18], "n(water) = 55.56; x = 2/57.56.", "", 3)
N(SB, "t", "Percentage of nitrogen by mass in urea (NH₂CONH₂) is", 28 / 60 * 100, [14 / 60 * 100, 28 / 46 * 100, 28 / 62 * 100], "28/60 × 100.", "%")
N(SB, "t", "Number of moles of electrons in 1.6 g of CH₄ is", 0.1 * 10, [0.1, 0.1 * 6, 0.1 * 8], "CH₄ has 10 electrons; 0.1 mol → 1 mol e⁻.", " mol", 2)
N(SB, "t", "Mass of 2.24 L of an ideal gas at STP is 4.4 g. Its molar mass is", 4.4 / 0.1, [4.4 / 2.24, 4.4 * 2.24, 22.4], "0.1 mol weighs 4.4 g.", " g mol⁻¹")
N(SB, "t", "A hydrocarbon has 85.7% C and 14.3% H; its molar mass is 56 g mol⁻¹. Number of carbon atoms per molecule is", 4, [2, 8, 6], "Empirical CH₂ (14); 56/14 = 4 → C₄H₈.", "", 1)
N(SB, "m", "Molality of a solution of 9 g glucose (M = 180) in 500 g water is", 9 / 180 / 0.5, [9 / 180, 9 / 180 * 0.5, 9 / 500], "0.05 mol / 0.5 kg.", " m", 2)
N(SB, "t", "Equivalent weight of H₂SO₄ in complete neutralisation is", 98 / 2, [98, 98 / 3, 98 / 4], "Basicity 2.", " g", 2)

# ── Atomic structure ──
N(AS, "t", "Energy of a photon of wavelength 400 nm is", h * c / 400e-9, [h * c / 4e-9, h / 400e-9, h * c / 400e-9 / 1.602e-19], "E = hc/λ.", " J")
N(AS, "t", "Frequency of radiation of wavelength 600 nm is", c / 600e-9, [600e-9 / c, c / 600e-6, c * 600e-9], "ν = c/λ.", " s⁻¹")
N(AS, "t", "Energy needed to remove the electron from the n = 2 level of a hydrogen atom is", 13.6 / 4, [13.6 / 2, 13.6, 13.6 * 3 / 4], "E₂ = −13.6/4 eV; ionisation from n = 2 needs 3.4 eV.", " eV")
N(AS, "t", "Radius of the second Bohr orbit of He⁺ is", 52.9 * 4 / 2, [52.9 * 4, 52.9 * 2 / 4, 52.9], "rₙ = 52.9 n²/Z pm.", " pm")
N(AS, "t", "Wavelength of the second line of the Balmer series of hydrogen (R = 1.097 × 10⁷ m⁻¹) is", 1e9 / (1.097e7 * (1 / 4 - 1 / 16)), [1e9 / (1.097e7 * (1 / 4 - 1 / 9)), 1e9 / (1.097e7 * (1 - 1 / 16)), 1e9 / (1.097e7 * (1 / 9 - 1 / 16))], "n = 4 → 2: 1/λ = R(1/4 − 1/16).", " nm")
N(AS, "t", "de Broglie wavelength of a 0.1 kg ball moving at 10 m s⁻¹ is", h / (0.1 * 10), [h / 0.1, h * 0.1 * 10 * 100, h / (0.1 * 10 * 1000)], "λ = h/mv: negligible for macroscopic bodies.", " m")
N(AS, "t", "The total number of orbitals in the shell with n = 4 is", 16, [8, 32, 4], "n² orbitals.", "", 2)
N(AS, "t", "Maximum number of electrons in a subshell with l = 3 is", 14, [7, 10, 6], "2(2l + 1).", "", 2)

# ── Thermodynamics ──
N(TH, "t", "An ideal gas expands from 2 L to 6 L against a constant external pressure of 1 atm. Work done (1 L atm = 101.3 J) is", -4 * 101.3, [4 * 101.3, -6 * 101.3, -2 * 101.3], "w = −P_ext ΔV = −4 L atm.", " J", 3)
N(TH, "t", "Heat absorbed by a system is 300 J and work done by the system is 120 J. Change in internal energy is", 300 - 120, [300 + 120, 120 - 300, 300], "ΔU = q + w = 300 + (−120).", " J", 3)
N(TH, "t", "Enthalpy of combustion of C (graphite) is −393.5 kJ mol⁻¹. Heat released when 3 g of carbon burns is", 393.5 / 4, [393.5 * 3, 393.5 / 12, 393.5 / 3], "0.25 mol × 393.5.", " kJ")
N(TH, "t", "For a reaction, ΔH = −10 kJ mol⁻¹ and ΔS = −20 J K⁻¹ mol⁻¹. ΔG at 300 K is", -10 + 300 * 20 / 1000, [-10 - 300 * 20 / 1000, -10, 300 * 20 / 1000], "ΔG = ΔH − TΔS = −10 + 6 = −4 kJ mol⁻¹.", " kJ mol⁻¹", 2)
N(TH, "t", "Temperature at which a reaction with ΔH = −20 kJ mol⁻¹ and ΔS = −50 J K⁻¹ mol⁻¹ is at equilibrium is", 20000 / 50, [50 / 20000, 20 / 50, 4000], "T = ΔH/ΔS; below 400 K it is spontaneous.", " K", 3)
N(TH, "t", "Entropy change when 1 mol of water vaporises at 373 K (ΔvapH = 40.7 kJ mol⁻¹) is", 40700 / 373, [40.7 / 373, 373 / 40.7, 40700 / 273], "ΔS = ΔH/T.", " J K⁻¹ mol⁻¹")
N(TH, "t", "Given ΔfH°: CO₂ = −393.5, H₂O(l) = −285.8, C₂H₆ = −84.7 kJ mol⁻¹. ΔcH° of ethane is", 2 * -393.5 + 3 * -285.8 + 84.7, [-393.5 - 285.8 + 84.7, 2 * -393.5 + 3 * -285.8 - 84.7, 2 * -393.5 + 2 * -285.8 + 84.7], "C₂H₆ + 7/2 O₂ → 2CO₂ + 3H₂O.", " kJ mol⁻¹", 4)
N(TH, "t", "Bond enthalpies (kJ mol⁻¹): C–H 414, Cl–Cl 243, C–Cl 330, H–Cl 431. ΔH of CH₄ + Cl₂ → CH₃Cl + HCl is", 414 + 243 - 330 - 431, [330 + 431 - 414 - 243, 414 + 243 - 330, 414 - 431], "Broken: C–H + Cl–Cl; formed: C–Cl + H–Cl.", " kJ mol⁻¹", 3)

# ── Equilibrium ──
N(EQ, "t", "pH of 0.01 M NaOH at 298 K is", 12, [2, 10, 13], "pOH = 2.", "", 2)
N(EQ, "t", "pH of 0.001 M H₂SO₄ (complete dissociation) is", -L(0.002), [3, -L(0.0005), 2], "[H⁺] = 0.002 M.")
N(EQ, "t", "Degree of ionisation of 0.1 M HCN (Kₐ = 4.9 × 10⁻¹⁰) is about", math.sqrt(4.9e-10 / 0.1), [4.9e-10 / 0.1, math.sqrt(4.9e-10), math.sqrt(4.9e-10 * 0.1)], "α = √(Kₐ/c) = 7 × 10⁻⁵.")
N(EQ, "t", "Solubility product of CaF₂ with solubility 2 × 10⁻⁴ M is", 4 * (2e-4) ** 3, [(2e-4) ** 3, 2 * (2e-4) ** 3, (2e-4) ** 2], "Ksp = s(2s)² = 4s³.")
N(EQ, "t", "pH of a buffer of 0.1 M NH₄OH and 0.1 M NH₄Cl (pKb = 4.75) is", 14 - 4.75, [4.75, 7, 14 - 4.75 + 1], "pOH = pKb + log(salt/base) = 4.75; pH = 9.25.")
N(EQ, "t", "For 2SO₂ + O₂ ⇌ 2SO₃, Kc = 278. Kc for SO₃ ⇌ SO₂ + ½O₂ is", 1 / math.sqrt(278), [1 / 278, math.sqrt(278), 278 / 2], "Reverse and halve: K' = (1/K)^{1/2}.")
N(EQ, "t", "Hydrogen ion concentration of a solution with pH 4.3 is", 10 ** -4.3, [10 ** -9.7, 4.3e-4, 10 ** -4], "[H⁺] = 10⁻ᵖᴴ.", " M")
N(EQ, "t", "pH of the solution obtained by mixing equal volumes of solutions of pH 2 and pH 4 is about", -L((1e-2 + 1e-4) / 2), [3, 2.7, 4], "[H⁺] = (10⁻² + 10⁻⁴)/2 ≈ 5.05 × 10⁻³.")

# ── Electrochemistry ──
N(RE, "t", "E°cell for Mg|Mg²⁺||Ag⁺|Ag (E°Mg²⁺/Mg = −2.37 V, E°Ag⁺/Ag = 0.80 V) is", 0.80 + 2.37, [0.80 - 2.37, 2.37 - 0.80, 2 * 0.80 + 2.37], "E° = E°cathode − E°anode.", " V")
N(RE, "t", "Charge needed to reduce 1 mol of Al³⁺ to Al is", 3 * F, [F, 2 * F, F / 3], "3 mol electrons × 96500 C.", " C")
N(RE, "t", "A current of 0.5 A is passed for 30 min through AgNO₃ solution. Mass of silver deposited (Ag = 108) is", 0.5 * 1800 / F * 108, [0.5 * 30 / F * 108, 0.5 * 1800 / F * 108 / 2, 0.5 * 1800 / F], "Q = 900 C → 9.33 mmol Ag.", " g")
N(RE, "t", "Molar conductivity of 0.05 M solution with conductivity 6.0 × 10⁻³ S cm⁻¹ is", 6e-3 * 1000 / 0.05, [6e-3 / 0.05, 6e-3 * 0.05 * 1000, 6e-3 * 100 / 0.05], "Λm = κ × 1000/M.", " S cm² mol⁻¹")
N(RE, "t", "Λ°m (NaCl) = 126.4, Λ°m (HCl) = 425.9 and Λ°m (CH₃COONa) = 91.0 S cm² mol⁻¹. Λ°m (CH₃COOH) is", 425.9 + 91.0 - 126.4, [425.9 + 126.4 - 91.0, 126.4 + 91.0 - 425.9, 425.9 - 91.0], "Kohlrausch's law.", " S cm² mol⁻¹", 4)
N(RE, "t", "EMF of Cu|Cu²⁺(0.01 M)||Ag⁺(0.1 M)|Ag at 298 K (E° = 0.46 V) is", 0.46 - 0.0591 / 2 * L(0.01 / 0.1 ** 2), [0.46 - 0.0591, 0.46 + 0.0591 / 2, 0.46 - 0.0591 / 2], "Q = [Cu²⁺]/[Ag⁺]² = 0.01/0.01 = 1, so E = E° = 0.46 V.", " V")
N(RE, "t", "Oxidation number of S in Na₂S₄O₆ is", 2.5, [2, 6, 4], "Average: 2(+1) + 4x − 12 = 0 → x = +2.5.", "", 2)

# ── Solutions ──
N(SO, "t", "Depression in freezing point of 0.1 m aqueous urea (Kf = 1.86 K kg mol⁻¹) is", 0.186, [1.86, 0.0186, 0.372], "ΔTf = Kf m.", " K")
N(SO, "t", "Freezing point of 0.1 m aqueous NaCl assuming complete dissociation (Kf = 1.86) is", -0.372, [-0.186, -0.0372, 0.372], "ΔTf = i Kf m = 2 × 1.86 × 0.1.", " °C")
N(SO, "t", "Boiling point elevation of 0.5 m K₂SO₄ (complete dissociation, Kb = 0.52) is", 3 * 0.52 * 0.5, [0.52 * 0.5, 2 * 0.52 * 0.5, 4 * 0.52 * 0.5], "i = 3.", " K")
N(SO, "t", "Vapour pressure of pure benzene is 640 mm Hg. A non-volatile solute lowers it to 600 mm Hg. Mole fraction of solute is", 40 / 640, [600 / 640, 40 / 600, 0.4], "Δp/p° = x(solute).")
N(SO, "t", "Osmotic pressure of 0.05 M glucose at 27 °C (R = 0.0821 L atm K⁻¹ mol⁻¹) is", 0.05 * 0.0821 * 300, [0.05 * 0.0821 * 27, 0.5 * 0.0821 * 300, 0.05 * 8.314 * 300], "π = CRT.", " atm")
N(SO, "t", "A solution of 0.4 g of a protein in 100 mL shows osmotic pressure 2.46 × 10⁻³ atm at 27 °C. Molar mass of the protein is", 0.4 * 0.0821 * 300 / (2.46e-3 * 0.1), [0.4 * 0.0821 * 300 / 2.46e-3, 0.4 / (2.46e-3 * 0.1), 0.4 * 8.314 * 300 / (2.46e-3 * 0.1)], "M = wRT/(πV).", " g mol⁻¹")
N(SO, "t", "Mole fraction of A in vapour above an ideal solution (x_A = 0.5, p°_A = 300, p°_B = 100 mm Hg) is", 150 / 200, [0.5, 50 / 200, 300 / 300 * 0.6], "y_A = 150/(150 + 50).")
N(SO, "t", "Henry's law constant of N₂ in water at 298 K is 1 × 10⁵ atm. Mole fraction of N₂ in water at a partial pressure of 0.8 atm is", 0.8 / 1e5, [1e5 / 0.8, 0.8 * 1e5, 1 / 1e5], "x = p/K_H.")
N(SO, "t", "Van't Hoff factor of a solute that dimerises 80% in benzene is", 1 - 0.8 / 2, [0.8, 1.8, 1 - 0.8], "i = 1 − α + α/2 = 0.6.", "", 2)

# ── Kinetics ──
N(CK, "t", "Half-life of a first-order reaction with k = 0.0693 min⁻¹ is", 10, [1, 100, 0.0693 / 2], "t½ = 0.693/k.", " min", 2)
N(CK, "t", "A first-order reaction is 20% complete in 10 min. Its rate constant is", 2.303 / 10 * L(100 / 80), [0.2 / 10, 2.303 / 10 * L(100 / 20), 0.0693], "k = (2.303/t) log(a/(a − x)).", " min⁻¹")
N(CK, "t", "For a zero-order reaction with k = 0.002 M s⁻¹ and [A]₀ = 0.1 M, time to complete it fully is", 0.1 / 0.002, [0.1 / 0.002 / 2, 0.693 / 0.002, 0.002 / 0.1], "t = [A]₀/k for completion.", " s", 2)
N(CK, "t", "Rate constants at 300 K and 310 K are 0.02 and 0.06 s⁻¹. Activation energy is about", 2.303 * R * L(3) * 300 * 310 / 10 / 1000, [2.303 * R * L(3) / 10, R * L(3) * 300 * 310 / 10 / 1000, 2.303 * R * L(2) * 300 * 310 / 10 / 1000], "log(k₂/k₁) = (Ea/2.303R)(T₂ − T₁)/(T₁T₂).", " kJ mol⁻¹")
N(CK, "t", "Rate = k[A][B]². If the volume of the vessel is halved, the rate becomes", 8, [4, 2, 0.125], "Each concentration doubles: 2 × 2² = 8.", " times", 2)
N(CK, "t", "The fraction of a first-order reactant remaining after 3 half-lives is", 1 / 8, [1 / 3, 1 / 6, 3 / 8], "(1/2)³.", "", 3)
N(CK, "t", "Time for 90% completion of a first-order reaction with k = 2.303 × 10⁻² s⁻¹ is", 100, [10, 30.1, 1000], "t = (2.303/k) log 10 = 100 s.", " s", 3)

# ── Periodicity & bonding (computed) ──
N(CB, "t", "Bond order of N₂⁺ is", 2.5, [3, 2, 1.5], "(9 − 4)/2 with 13 electrons using MO filling.", "", 2)
N(CB, "t", "Bond order of He₂⁺ is", 0.5, [0, 1, 1.5], "(2 − 1)/2.", "", 1)
N(CB, "t", "Number of lone pairs on Xe in XeF₂ is", 3, [2, 1, 4], "8 valence e⁻ − 2 used = 6 → 3 lone pairs.", "", 1)
N(CB, "t", "Formal charge on N in NO₃⁻ is", 1, [0, -1, 2], "5 − 0 − ½(8) = +1.", "", 1)
N(CB, "t", "Percentage s-character in sp² hybrid orbitals is", 100 / 3, [25, 50, 100 / 4 * 3], "One s in three hybrids.", "%")
N(CL, "t", "Number of elements in the 5th period of the periodic table is", 18, [8, 32, 10], "5s, 4d, 5p: 2 + 10 + 6.", "", 2)
N(CL, "t", "Atomic number of the element in period 4, group 16 is", 34, [16, 24, 36], "Selenium: [Ar] 3d¹⁰ 4s² 4p⁴.", "", 2)
