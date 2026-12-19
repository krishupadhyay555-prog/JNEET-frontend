"""Batch 6 — Chemistry C (19 Dec 2026): NEET + JEE statement-pair / count questions and more computed
numericals. Truth values sit next to each statement; numbers are computed here."""
import math
from b6_twostate import two, count
from b6_chem_neet import add, f, SB, AS, CL, CB, TH, EQ, RE, SO, CK, PB, DF, CO, OB, HC, HA, AL, AK, AM, BM, PC


def TN(ch, s1, v1, s2, v2, e): two("NEET", "Chemistry", ch, s1, v1, s2, v2, e)
def TJ(ch, s1, v1, s2, v2, e): two("JEE", "Chemistry", ch, s1, v1, s2, v2, e)
def CN(ch, stem, items, e): count("NEET", "Chemistry", ch, stem, items, e)
def CJ(ch, stem, items, e): count("JEE", "Chemistry", ch, stem, items, e)


# ── NEET statement pairs ──
TN(SB, "One mole of any gas occupies 22.4 L at STP (273 K, 1 atm).", True, "Molality changes with temperature.", False, "Molality uses mass of solvent, so it is temperature-independent.")
TN(AS, "The Bohr model explains the spectrum of hydrogen-like species.", True, "The Bohr model explains the Zeeman and Stark effects.", False, "It fails for splitting in magnetic/electric fields.")
TN(AS, "Isoelectronic species have the same number of electrons.", True, "Na⁺ and Mg²⁺ are isoelectronic with Ne.", True, "All have 10 electrons.")
TN(CL, "Atomic radius decreases across a period.", True, "Ionisation enthalpy generally decreases across a period.", False, "It generally increases across a period.")
TN(CB, "In sp³d² hybridisation, the d orbitals used are d_{x²−y²} and d_{z²}.", True, "In sp³d hybridisation of PCl₅, the d orbital used is d_{xy}.", False, "PCl₅ uses d_{z²}.")
TN(CB, "Hydrogen bonding in o-nitrophenol is intramolecular.", True, "p-Nitrophenol has a lower boiling point than o-nitrophenol.", False, "p-Nitrophenol (intermolecular H-bond) boils higher.")
TN(TH, "Enthalpy is a state function.", True, "Work done is a state function.", False, "Work and heat are path functions.")
TN(TH, "For an isolated system, ΔU = 0.", True, "Entropy of an isolated system decreases in a spontaneous process.", False, "It increases.")
TN(EQ, "Kp = Kc when Δn(g) = 0.", True, "The value of K changes when a catalyst is added.", False, "A catalyst does not change K.")
TN(EQ, "The common-ion effect lowers the solubility of a sparingly soluble salt.", True, "Adding NH₄Cl to NH₄OH increases its ionisation.", False, "It suppresses ionisation of NH₄OH.")
TN(RE, "Standard hydrogen electrode has an assigned potential of zero.", True, "A more negative E° means a stronger oxidising agent.", False, "More negative E° → stronger reducing agent.")
TN(RE, "Molar conductivity increases with dilution for both strong and weak electrolytes.", True, "Conductivity (κ) increases with dilution.", False, "κ decreases on dilution (fewer ions per unit volume).")
TN(SO, "Colligative properties depend on the number of solute particles.", True, "Relative lowering of vapour pressure equals the mole fraction of the solvent.", False, "It equals the mole fraction of the solute.")
TN(CK, "Molecularity can be zero or fractional.", False, "Order of a reaction can be zero or fractional.", True, "Molecularity is always a whole number (1, 2, 3).")
TN(PB, "Nitrogen does not form pentahalides.", True, "Phosphorus forms both PCl₃ and PCl₅.", True, "N lacks d orbitals.")
TN(PB, "Ozone is a powerful oxidising agent.", True, "O₃ is diamagnetic and has a bent structure.", True, "Bond angle about 117°.")
TN(DF, "Zn, Cd and Hg are not regarded as typical transition elements.", True, "Zn²⁺ salts are generally coloured.", False, "Zn²⁺ is d¹⁰, so salts are white.")
TN(DF, "KMnO₄ is purple due to charge transfer.", True, "K₂Cr₂O₇ is used as a primary standard in volumetric analysis.", True, "Both are standard facts.")
TN(CO, "Werner's primary valency is ionisable.", True, "Secondary valency equals the oxidation state of the metal.", False, "Secondary valency equals the coordination number.")
TN(CO, "Tetrahedral complexes rarely show low-spin configurations.", True, "For tetrahedral complexes, Δₜ ≈ (4/9) Δₒ.", True, "Δₜ is too small to pair electrons.")
TN(OB, "Resonance structures differ only in the position of electrons.", True, "Resonance hybrid is less stable than any contributing structure.", False, "The hybrid is more stable.")
TN(HC, "Benzene undergoes substitution more easily than addition.", True, "Benzene decolourises bromine water readily.", False, "It does not, due to aromatic stability.")
TN(HA, "SN2 reactions proceed with inversion of configuration.", True, "SN1 reactions of optically active substrates give mostly racemisation.", True, "Planar carbocation is attacked from both faces.")
TN(AL, "Phenol is more acidic than ethanol.", True, "Phenol reacts with NaHCO₃ to evolve CO₂.", False, "Phenol is too weak to react with NaHCO₃.")
TN(AK, "Aldehydes are more reactive than ketones towards nucleophilic addition.", True, "Benzaldehyde gives Fehling's test.", False, "Aromatic aldehydes do not give Fehling's test.")
TN(AM, "Tertiary amines do not react with Hinsberg's reagent.", True, "Aniline is more basic than ammonia.", False, "Aniline is less basic.")
TN(BM, "Glucose gives a positive Tollens' test.", True, "Glucose does not give Schiff's test and does not form a hydrogen sulphite adduct.", True, "Evidence for the cyclic structure.")
TN(PC, "Group I cations are precipitated as chlorides.", True, "Ag⁺ belongs to group IV of qualitative analysis.", False, "Ag⁺, Pb²⁺, Hg₂²⁺ are group I.")

# ── JEE statement pairs ──
TJ(TH, "For a reversible adiabatic expansion of an ideal gas, TV^{γ−1} is constant.", True, "In an irreversible adiabatic expansion, the entropy of the system stays constant.", False, "Entropy of the system increases in irreversible adiabatic processes.")
TJ(EQ, "For an endothermic reaction, K increases with temperature.", True, "Le Chatelier's principle applies to physical as well as chemical equilibria.", True, "van 't Hoff equation.")
TJ(RE, "In the Daniell cell, electrons flow from Zn to Cu in the external circuit.", True, "The salt bridge allows electrons to move between the half-cells.", False, "Ions move through the salt bridge; electrons move through the wire.")
TJ(CK, "The half-life of a first-order reaction is independent of initial concentration.", True, "Radioactive decay follows second-order kinetics.", False, "It is first order.")
TJ(CB, "The bond order of N₂⁺ and N₂⁻ is the same (2.5).", True, "N₂⁺ is more stable than N₂⁻.", True, "Both have bond order 2.5; N₂⁻ has an extra electron in an antibonding orbital, so N₂⁺ is more stable.")
TJ(PB, "Among halogens, fluorine shows only −1 oxidation state.", True, "HF is a stronger acid than HI in water.", False, "HI is stronger (weaker H–I bond).")
TJ(PB, "Noble gases have very low boiling points due to weak dispersion forces.", True, "Helium has the highest boiling point among noble gases.", False, "Helium has the lowest; boiling point increases down the group.")
TJ(DF, "Cr²⁺ is a stronger reducing agent than Fe²⁺.", True, "Mn³⁺ is a stronger oxidising agent than Cr³⁺.", True, "Cr²⁺ → Cr³⁺ (d³, stable); Mn³⁺ → Mn²⁺ (d⁵, stable).")
TJ(CO, "[Co(NH₃)₆]³⁺ is diamagnetic.", True, "[CoF₆]³⁻ is diamagnetic.", False, "[CoF₆]³⁻ is high spin with 4 unpaired electrons.")
TJ(OB, "Hyperconjugation explains the stability of the tert-butyl carbocation.", True, "Inductive effect involves complete transfer of π electrons.", False, "Inductive effect is permanent polarisation of σ bonds.")
TJ(HC, "Toluene undergoes electrophilic substitution faster than benzene.", True, "Nitrobenzene undergoes electrophilic substitution faster than benzene.", False, "–NO₂ deactivates the ring.")
TJ(HA, "Aryl halides are less reactive than alkyl halides towards nucleophilic substitution.", True, "Electron-withdrawing groups at ortho/para positions increase the reactivity of aryl halides towards nucleophiles.", True, "They stabilise the Meisenheimer intermediate.")
TJ(AK, "Formic acid reduces Tollens' reagent.", True, "Acetic acid reduces Tollens' reagent.", False, "Only HCOOH has an aldehyde-like H.")
TJ(AM, "Diazonium salts of aromatic amines are more stable than those of aliphatic amines.", True, "Benzenediazonium chloride is stored as a dry solid for months.", False, "It is used immediately in cold solution; dry salts can explode.")
TJ(BM, "Fructose is a ketohexose.", True, "Fructose reduces Tollens' reagent in alkaline medium.", True, "It isomerises to aldoses in base.")

# ── Count questions ──
CN(CB, "How many of the following molecules are polar?", [("NH₃", True), ("CO₂", False), ("H₂O", True), ("CCl₄", False), ("CHCl₃", True)], "Symmetric CO₂ and CCl₄ are non-polar.")
CN(CB, "How many of the following have sp³ hybridised central atoms?", [("CH₄", True), ("NH₃", True), ("H₂O", True), ("BF₃", False), ("BeCl₂", False)], "BF₃ sp², BeCl₂ sp.")
CN(CL, "How many of the following are s-block elements?", [("Na", True), ("Ca", True), ("K", True), ("Al", False), ("Zn", False)], "Group 1 and 2 elements are s-block; Al is p-block, Zn d-block.")
CN(EQ, "How many of the following can act as Brønsted acids as well as bases?", [("H₂O", True), ("HCO₃⁻", True), ("HSO₄⁻", True), ("NH₄⁺", False), ("Cl⁻", False)], "Amphiprotic species.")
CN(RE, "In how many of the following does the named element have oxidation number +6?",
   [("S in H₂SO₄", True), ("Cr in CrO₄²⁻", True), ("Mn in MnO₄²⁻", True), ("S in H₂S₂O₈", True), ("Cr in Cr₂O₃", False)], "Cr₂O₃ has Cr³⁺.")
CN(SO, "How many of the following are colligative properties?", [("Osmotic pressure", True), ("Elevation of boiling point", True), ("Depression of freezing point", True), ("Relative lowering of vapour pressure", True), ("Viscosity", False)], "Viscosity is not colligative.")
CN(PB, "How many of the following are paramagnetic?", [("O₂", True), ("NO", True), ("NO₂", True), ("N₂O₄", False), ("O₃", False)], "Odd-electron species and O₂.")
CN(PB, "How many of the following oxides are acidic?", [("SO₂", True), ("CO₂", True), ("N₂O₅", True), ("CO", False), ("Na₂O", False)], "CO is neutral; Na₂O basic.")
CN(DF, "How many of the following ions are coloured in aqueous solution?", [("Ti³⁺", True), ("Cu²⁺", True), ("Zn²⁺", False), ("Sc³⁺", False), ("Mn²⁺", True)], "d⁰ and d¹⁰ ions are colourless.")
CN(CO, "How many of the following are bidentate ligands?", [("en", True), ("ox²⁻", True), ("gly⁻", True), ("NH₃", False), ("EDTA⁴⁻", False)], "EDTA is hexadentate.")
CN(OB, "How many of the following show +R (electron-donating resonance) effect when attached to benzene?", [("–OH", True), ("–NH₂", True), ("–OCH₃", True), ("–NO₂", False), ("–CHO", False)], "–NO₂ and –CHO are −R.")
CN(HC, "How many of the following are aromatic?", [("Benzene", True), ("Naphthalene", True), ("Pyridine", True), ("Cyclohexene", False), ("Cyclooctatetraene", False)], "COT is non-planar, non-aromatic.")
CN(AL, "How many of the following give positive iodoform test?", [("Ethanol", True), ("Propan-2-ol", True), ("Acetone", True), ("Methanol", False), ("Propan-1-ol", False)], "Needs CH₃CO– or CH₃CH(OH)–.")
CN(AK, "How many of the following undergo aldol condensation?", [("CH₃CHO", True), ("CH₃COCH₃", True), ("C₆H₅COCH₃", True), ("HCHO", False), ("C₆H₅CHO", False)], "Need α-hydrogen.")
CN(AM, "How many of the following are primary amines?", [("CH₃NH₂", True), ("C₆H₅NH₂", True), ("(CH₃)₃C–NH₂", True), ("(CH₃)₂NH", False), ("(CH₃)₃N", False)], "Classification by number of C on N.")
CN(BM, "How many of the following are reducing sugars?", [("Glucose", True), ("Fructose", True), ("Maltose", True), ("Lactose", True), ("Sucrose", False)], "Sucrose has no free anomeric OH.")
CJ(TH, "How many of the following are extensive properties?", [("Mass", True), ("Volume", True), ("Internal energy", True), ("Density", False), ("Molar heat capacity", False)], "Density and molar quantities are intensive.")
CJ(CK, "How many of the following factors change the rate constant of a reaction?", [("Temperature", True), ("Catalyst", True), ("Concentration of reactants", False), ("Nature of the reactants", True), ("Pressure of a gaseous reactant (at fixed T)", False)], "k depends on temperature, catalyst (path/Ea) and nature of reactants, not on concentration.")
CJ(PB, "How many of the following have a lone pair on the central atom?", [("XeF₄", True), ("SF₄", True), ("ClF₃", True), ("PCl₅", False), ("SF₆", False)], "PCl₅ and SF₆ have none.")
CJ(CO, "How many of the following complexes are diamagnetic?", [("[Ni(CO)₄]", True), ("[Fe(CN)₆]⁴⁻", True), ("[Co(NH₃)₆]³⁺", True), ("[CoF₆]³⁻", False), ("[Fe(H₂O)₆]²⁺", False)], "High-spin Co³⁺ and Fe²⁺ complexes are paramagnetic.")
CJ(OB, "How many of the following are chiral?", [("2-Chlorobutane", True), ("Lactic acid", True), ("Glyceraldehyde", True), ("Glycine", False), ("Propan-2-ol", False)], "Glycine and propan-2-ol have no stereocentre.")
CJ(HA, "How many of the following give SN1 faster than SN2 with a weak nucleophile in polar protic solvent?", [("(CH₃)₃CCl", True), ("C₆H₅CH₂Cl", True), ("CH₂=CHCH₂Cl", True), ("CH₃Cl", False), ("CH₃CH₂Cl", False)], "Stable carbocations: tertiary, benzylic, allylic.")
CJ(AK, "How many of the following reagents can convert a ketone into a secondary alcohol?", [("LiAlH₄", True), ("NaBH₄", True), ("H₂/Ni", True), ("Zn-Hg/HCl", False), ("NH₂NH₂/KOH", False)], "The last two give alkanes.")
CJ(PC, "How many of the following anions give a gas with dilute H₂SO₄?", [("CO₃²⁻", True), ("S²⁻", True), ("SO₃²⁻", True), ("NO₂⁻", True), ("SO₄²⁻", False)], "CO₂, H₂S, SO₂ and NO₂ (brown) respectively.")

# ── more computed numericals (both exams) ──
R, F_ = 8.314, 96500
N = []
N.append((EQ, "tough", "pH of a solution made by mixing 100 mL of 0.1 M HCl and 100 mL of 0.05 M NaOH is",
          f"{-math.log10(0.005 / 0.2):.2f}", [f"{-math.log10(0.1):.2f}", f"{-math.log10(0.05):.2f}", "7.00"], "Excess H⁺ = 10 − 5 = 5 mmol in 200 mL → 0.025 M → pH 1.60."))
N.append((SO, "tough", "Mass of glucose (M = 180) to be dissolved in 250 g water to lower its freezing point by 0.372 K (Kf = 1.86) is",
          f"{f(0.372 / 1.86 * 0.25 * 180)} g", [f"{f(0.372 / 1.86 * 180)} g", f"{f(0.372 / 1.86 * 0.25 * 342)} g", f"{f(0.372 * 1.86 * 0.25 * 180)} g"], "m = 0.2 → 0.05 mol in 0.25 kg → 9 g."))
N.append((CK, "tough", "For a zero-order reaction with k = 0.02 mol L⁻¹ s⁻¹ and [A]₀ = 1 M, time to complete half the reaction is",
          "25 s", ["50 s", "34.7 s", "12.5 s"], "t½ = [A]₀/2k = 1/0.04 = 25 s."))
N.append((RE, "tough", "Resistance of a conductivity cell with 0.1 M KCl (κ = 0.0129 S cm⁻¹) is 100 Ω. The cell constant is",
          f"{f(0.0129 * 100)} cm⁻¹", [f"{f(0.0129 / 100, 3)} cm⁻¹", f"{f(100 / 0.0129, 3)} cm⁻¹", "12.9 cm⁻¹"], "G* = κR = 1.29 cm⁻¹."))
N.append((TH, "tough", "Standard enthalpy of formation of NH₃ is −46 kJ mol⁻¹. ΔH for 2NH₃ → N₂ + 3H₂ is",
          "+92 kJ", ["−92 kJ", "+46 kJ", "−46 kJ"], "Reverse of forming 2 mol: +2 × 46."))
N.append((SB, "tough", "Number of moles of electrons needed to reduce 1 mol of Cr₂O₇²⁻ to Cr³⁺ is", "6", ["3", "2", "12"], "2 Cr: +6 → +3."))
N.append((AS, "tough", "Energy of an electron in the 3rd orbit of Li²⁺ is", f"{f(-13.6 * 9 / 9)} eV", [f"{f(-13.6 / 9)} eV", f"{f(-13.6 * 3)} eV", f"{f(-13.6 * 9)} eV"], "E = −13.6 Z²/n² = −13.6 × 9/9."))
N.append((EQ, "tough", "Ionic product of water at 310 K is 2.7 × 10⁻¹⁴. pH of neutral water at this temperature is",
          f"{-math.log10(math.sqrt(2.7e-14)):.2f}", ["7.00", f"{-math.log10(2.7e-14):.2f}", "7.28"], "pH = ½ pKw = 6.78 (still neutral, [H⁺] = [OH⁻])."))
N.append((SO, "tough", "Vapour pressure of a solution of 6 g of a non-volatile solute in 100 g water (p° = 30 mm Hg) is 29.7 mm Hg. Molar mass of solute is about",
          f"{round(6 * 18 / (100 * 0.3 / 30) / (1) )} g mol⁻¹", ["60 g mol⁻¹", "54 g mol⁻¹", "180 g mol⁻¹"], "Δp/p° = 0.01 ≈ (6/M)/(100/18) → M ≈ 108 g mol⁻¹ (dilute approximation)."))
N.append((RE, "tough", "Faradays needed to convert 1 mol MnO₄⁻ to MnO₂ are", "3", ["5", "1", "4"], "+7 → +4."))
N.append((TH, "tough", "When 1 mol of water freezes at 0 °C (ΔfusH = 6.0 kJ mol⁻¹), the entropy change of the system is",
          f"{f(-6000 / 273)} J K⁻¹", [f"{f(6000 / 273)} J K⁻¹", "0", "−6.0 J K⁻¹"], "Freezing releases heat: ΔS = −6000/273 ≈ −22.0 J K⁻¹."))
add(N, exam="NEET")
add(N[:2] + N[3:4] + N[7:8], exam="JEE")
