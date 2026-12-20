# JEE Main Physics batch 7 — numerical-answer set (integer answers) plus concept MCQs for thin chapters.
# Each NUM value is computed here from the data in the stem.
sq, pi = math.sqrt, math.pi
UM, KIN, LM, WEP, ROT, GR = ("Units and Measurement", "Kinematics", "Laws of Motion", "Work, Energy and Power",
                             "System of Particles and Rotational Motion", "Gravitation")
MPF, TPM, TD, KT, OSC, WV = ("Mechanical Properties of Solids and Fluids", "Thermal Properties of Matter", "Thermodynamics",
                             "Kinetic Theory", "Oscillations", "Waves")
ES, CE, MCM, MM, EMI, AC, EMW = ("Electrostatics", "Current Electricity", "Moving Charges and Magnetism", "Magnetism and Matter",
                                  "Electromagnetic Induction", "Alternating Current", "Electromagnetic Waves")
RO, WO, DN, AT, NU, SE, EX = ("Ray Optics and Optical Instruments", "Wave Optics", "Dual Nature of Radiation and Matter", "Atoms",
                              "Nuclei", "Semiconductor Electronics", "Experimental Skills")


def I(v):
    assert abs(v - round(v)) < 1e-9, v
    return round(v)


# integer-answer families
for (u_, a_, n_) in [(2, 4, 5), (10, 2, 8), (0, 6, 4)]:
    NUM(KIN, "t", f"A body starts with {u_} m s⁻¹ and accelerates uniformly at {a_} m s⁻². The distance (in m) covered in the {n_}th second is", I(u_ + a_ * (2 * n_ - 1) / 2), "sₙ = u + a(2n − 1)/2.")
for (m_, F_, t_) in [(5, 20, 3), (2, 6, 4), (10, 50, 2)]:
    NUM(LM, "m", f"A constant force of {F_} N acts on a {m_} kg body at rest for {t_} s. Its momentum (in kg m s⁻¹) is then", F_ * t_, "Δp = FΔt.")
for (m_, v_) in [(2, 10), (4, 5), (0.5, 20)]:
    NUM(WEP, "m", f"The kinetic energy (in J) of a {m_} kg body moving at {v_} m s⁻¹ is", I(0.5 * m_ * v_ ** 2), "½mv².")
for (M_, L_) in [(3, 2), (6, 1), (12, 3)]:
    NUM(ROT, "t", f"The moment of inertia (in kg m²) of a uniform rod of mass {M_} kg and length {L_} m about its centre, multiplied by 12, is", I(M_ * L_ ** 2), "ML²/12 × 12.")
for (Y_, strain) in [(2e11, 1e-3), (1e11, 2e-3)]:
    NUM(MPF, "t", f"Elastic energy density (in units of 10⁵ J m⁻³) in a wire with Y = {fmt(Y_, 1)} Pa under strain {fmt(strain, 1)} is", I(0.5 * Y_ * strain ** 2 / 1e5), "u = ½Y(strain)².")
NUM(MPF, "t", "A liquid drop of radius 1 mm splits into 1000 identical droplets. The surface energy increases by a factor of", 10, "Total area ∝ n^{1/3} for fixed volume.")
NUM(TPM, "t", "100 g of ice at −10 °C is converted to water at 0 °C. Heat needed (in cal) with c_ice = 0.5 cal g⁻¹ K⁻¹ and L = 80 cal g⁻¹ is", 100 * 0.5 * 10 + 100 * 80, "500 + 8000.")
NUM(TPM, "t", "A metal sheet with a circular hole is heated. If α = 2 × 10⁻⁵ K⁻¹ and ΔT = 100 K, the percentage increase in the area of the hole, multiplied by 10, is", 4, "Area expands like the metal: 2αΔT = 0.4%.")
NUM(TD, "t", "One mole of an ideal monatomic gas is heated at constant volume from 300 K to 400 K. Increase in internal energy (in J), with R = 8 J mol⁻¹ K⁻¹, is", I(1.5 * 8 * 100), "ΔU = nC_vΔT.")
NUM(TD, "t", "A heat engine takes 1000 J per cycle and has efficiency 40%. The heat rejected per cycle (in J) is", 600, "Q₂ = Q₁(1 − η).")
NUM(KT, "t", "The average kinetic energy per molecule of a gas at 27 °C is x × 10⁻²¹ J (k = 1.38 × 10⁻²³ J K⁻¹). The nearest integer to x is", round(1.5 * 1.38e-23 * 300 / 1e-21), "3kT/2 = 6.21 × 10⁻²¹ J.")
NUM(KT, "t", "At what temperature (in K) will the rms speed of hydrogen equal that of oxygen at 320 K?", 20, "T/M equal: 320/32 = T/2.")
NUM(OSC, "t", "A mass of 1 kg on a spring of 400 N m⁻¹ is pulled 5 cm and released. Its maximum speed (in cm s⁻¹) is", I(0.05 * sq(400) * 100), "v = Aω = 0.05 × 20 m s⁻¹.")
NUM(WV, "t", "The fundamental of a closed pipe equals the first overtone of an open pipe. The ratio of the open pipe length to the closed pipe length is", 4, "v/4L_c = 2v/2L_o → L_o = 4L_c.")
NUM(WV, "t", "A wire under tension 100 N has fundamental 200 Hz. The tension (in N) needed for 400 Hz is", 400, "f ∝ √T.")
NUM(ES, "t", "Two point charges 3 μC and −3 μC are 3 cm apart. The magnitude of the dipole moment is x × 10⁻⁸ C m. x equals", I(3e-6 * 0.03 / 1e-8), "p = qd = 9 × 10⁻⁸.")
NUM(ES, "t", "A parallel-plate capacitor of 10 μF is charged to 20 V. The energy stored (in mJ) is", 2, "½CV² = ½ × 10⁻⁵ × 400 = 2 × 10⁻³ J.")
NUM(ES, "t", "Potential at the centre of a square of side √2 m with charges of 1 nC at each corner is (in V)", I(4 * 9e9 * 1e-9 / 1), "Distance to centre 1 m: 4kq/r = 36 V.")
NUM(CE, "t", "Kirchhoff loop: a 12 V battery with internal resistance 1 Ω is connected to 2 Ω and 3 Ω in series. The current (in A) is", 2, "I = 12/(1 + 2 + 3).")
NUM(CE, "t", "Three 6 Ω resistors: two in parallel and that combination in series with the third. Equivalent resistance (in Ω) is", 9, "3 + 6.")
NUM(CE, "t", "Heat (in kJ) produced by a 1 kW heater in 2 minutes is", 120, "Pt.")
NUM(MCM, "t", "A proton moves at 10⁶ m s⁻¹ perpendicular to a 1 T field. The magnetic force is x × 10⁻¹⁴ N. x equals", 16, "F = qvB = 1.6 × 10⁻¹³ N.")
NUM(MCM, "t", "A galvanometer of 100 Ω deflects fully at 1 mA. The resistance (in Ω) to be placed in series to read 10 V full scale is", 9900, "R = V/I_g − G.")
NUM(EMI, "t", "A coil of inductance 5 H carries a current falling uniformly from 4 A to 0 in 0.1 s. The induced emf (in V) is", 200, "L dI/dt.")
NUM(EMI, "t", "A 0.5 m conductor moves at 2 m s⁻¹ in a 0.4 T field perpendicular to both. The induced emf (in mV) is", 400, "Blv = 0.4 V.")
NUM(AC, "t", "The peak voltage of 220 V rms mains, rounded to the nearest integer (in V), is", round(220 * sq(2)), "V₀ = √2 V_rms.")
NUM(AC, "t", "The reactance (in Ω) of a 1/π H inductor at 50 Hz is", 100, "X_L = 2πfL.")
NUM(EMW, "t", "The wavelength (in m) of an FM radio wave of 100 MHz is", 3, "λ = c/f.")
NUM(EMW, "t", "An EM wave has B₀ = 2 × 10⁻⁸ T in vacuum. Its E₀ (in V m⁻¹) is", 6, "E₀ = cB₀.")
NUM(RO, "t", "A convex lens of focal length 20 cm forms a real image of the same size as the object. The object distance (in cm) is", 40, "u = 2f.")
NUM(RO, "t", "The magnifying power of a simple microscope of focal length 5 cm, image at 25 cm, is", 6, "m = 1 + D/f.")
NUM(WO, "t", "In YDSE the 10th bright fringe is at 5 mm from the centre. The fringe width in mm, multiplied by 10, is", 5, "y₁₀ = 10β → β = 0.5 mm.")
NUM(WO, "t", "Light of wavelength 600 nm enters glass (μ = 1.5). Its wavelength (in nm) inside is", 400, "λ/μ.")
NUM(DN, "t", "The energy (in eV) of a photon of wavelength 620 nm (hc = 1240 eV nm) is", 2, "1240/620.")
NUM(DN, "t", "The momentum of a photon of energy 3 eV is x × 10⁻²⁸ kg m s⁻¹ (c = 3 × 10⁸ m s⁻¹). x equals", I(3 * 1.6e-19 / 3e8 / 1e-28), "p = E/c = 1.6 × 10⁻²⁷.")
NUM(AT, "t", "The ground-state energy of He⁺ in eV (magnitude, nearest integer) is", round(13.6 * 4), "13.6 Z².")
NUM(AT, "t", "The ratio of speeds of an electron in the 1st and 3rd Bohr orbits of hydrogen is", 3, "v ∝ 1/n.")
NUM(NU, "t", "The mass defect is 0.1 u. The energy equivalent, to the nearest MeV (1 u = 931.5 MeV), is", round(93.15), "0.1 × 931.5.")
NUM(NU, "t", "A nucleus of mass number 64 has radius 4.8 fm. The radius (in fm) of a nucleus with A = 27 is", 3.6, "R ∝ A^{1/3}: 4.8 × 3/4.")
NUM(SE, "t", "A transistor amplifier has β = 100 and base current 20 μA. The collector current (in mA) is", 2, "I_C = βI_B.")
NUM(SE, "t", "In a half-wave rectifier with 60 Hz input, the number of output pulses per second is", 60, "One pulse per cycle.")
NUM(UM, "t", "The number of significant figures in 3.0800 × 10⁻⁴ is", 5, "All digits of the mantissa.")
NUM(UM, "t", "If L = 2.331 cm and B = 2.1 cm, the area L × B with the correct significant figures has n digits. n equals", 2, "Least s.f. of inputs = 2 → 4.9 cm².")
NUM(GR, "t", "A planet has the same density as the earth and twice its radius. Acceleration due to gravity on it is n times that on the earth. n equals", 2, "g ∝ ρR.")

# concept MCQs (thin chapters)
Q(EMW, "t", "Which of the following is NOT produced by accelerating charges?", "Sound waves", ["Radio waves", "X-rays", "Visible light"], "Sound is mechanical.")
Q(EMW, "t", "Microwave ovens heat food mainly by", "making water molecules oscillate at their resonant rotation frequency", ["ionising food atoms", "nuclear excitation", "infrared reflection only"], "Dielectric heating of polar molecules.")
Q(EMW, "t", "In an EM wave travelling along +z with E along +x, the magnetic field is along", "+y", ["−y", "+z", "+x"], "E × B is along propagation.")
Q(EMW, "t", "The ratio of the average electric to magnetic energy densities in an EM wave is", "1", ["c", "1/c", "c²"], "Shared equally.")
Q(MM, "t", "The magnetic moment of a current loop is doubled if", "the current is doubled at fixed area", ["the radius is doubled at fixed current", "the field is doubled", "the number of turns is halved"], "m = NIA.")
Q(MM, "t", "Gauss's law for magnetism states that", "the net magnetic flux through any closed surface is zero", ["magnetic charges exist", "B is always conservative", "flux equals μ₀I enclosed"], "No monopoles.")
Q(MM, "t", "A bar magnet is cut into two equal pieces along its length (parallel to the axis). Each piece has", "half the pole strength and half the moment", ["the same moment", "double the moment", "half the length"], "Cross-section halves, length unchanged.")
Q(DN, "t", "In the photoelectric effect, the saturation current depends on", "the intensity of light", ["the frequency only", "the work function only", "the stopping potential"], "More photons → more electrons.")
Q(DN, "t", "Davisson–Germer experiment confirmed", "the wave nature of electrons", ["the particle nature of light", "the quantisation of charge", "the nuclear model"], "Electron diffraction from nickel.")
Q(DN, "t", "Stopping potential versus frequency graphs for different metals are", "parallel straight lines with slope h/e", ["lines through the origin", "curves", "lines with slopes equal to the work functions"], "eV₀ = hν − φ.")
Q(AT, "t", "The Balmer series of hydrogen lies in the", "visible region", ["ultraviolet region only", "infrared region", "X-ray region"], "Transitions to n = 2.")
Q(AT, "t", "The angular momentum of an electron in the third orbit of hydrogen is", "3h/2π", ["h/2π", "9h/2π", "3h/π"], "nh/2π.")
Q(NU, "t", "The binding energy per nucleon is maximum near", "A ≈ 56", ["A ≈ 4", "A ≈ 238", "A ≈ 12"], "Iron peak.")
Q(NU, "t", "Nuclear forces are", "short range, charge independent and saturating", ["long range and charge dependent", "purely attractive at all distances", "electromagnetic in origin"], "Repulsive at very short distance too.")
Q(SE, "t", "In an n-type semiconductor at room temperature, the majority carriers and immobile ions are", "electrons and positive donor ions", ["holes and negative ions", "electrons and negative ions", "holes and positive ions"], "Donors give up electrons.")
Q(SE, "t", "The truth table output 0, 1, 1, 0 for inputs 00, 01, 10, 11 corresponds to", "XOR gate", ["NOR gate", "AND gate", "NAND gate"], "Output 1 when inputs differ.")
Q(SE, "t", "As temperature rises, the resistivity of a pure semiconductor", "decreases", ["increases", "remains constant", "first increases then falls"], "More carriers.")
Q(TPM, "t", "A thermometer reads 40° on scale X when Celsius reads 20° and 80° when Celsius reads 60°. Celsius 0° corresponds on scale X to", "20°", ["0°", "−20°", "40°"], "X = C + 20.")
Q(KT, "t", "Equal volumes of all gases at the same temperature and pressure contain", "equal numbers of molecules", ["equal masses", "equal kinetic energies per molecule only", "equal densities"], "Avogadro.")
Q(WO, "t", "On the screen in YDSE with white light, the central fringe is", "white, with coloured fringes on either side", ["dark", "red", "violet"], "Zero path difference for all λ.")
Q(EMI, "t", "Eddy currents are reduced in transformer cores by", "laminating the core", ["using a solid core", "increasing frequency", "using copper cores"], "Insulated laminations break loops.")
Q(UM, "t", "Which pair has the same dimensions?", "Torque and work", ["Force and power", "Momentum and energy", "Stress and strain"], "Both ML²T⁻².")
Q(UM, "t", "The dimensions of Planck's constant are the same as those of", "angular momentum", ["energy", "power", "linear momentum"], "ML²T⁻¹.")
