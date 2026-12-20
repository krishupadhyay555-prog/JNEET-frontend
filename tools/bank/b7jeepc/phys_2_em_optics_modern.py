# JEE Main Physics batch 7 — electrostatics, current, magnetism, EMI, AC, EM waves, optics, modern physics, semiconductors.
# Every value is computed here; wrong options are typical slips. k = 9 × 10⁹ SI, e = 1.6 × 10⁻¹⁹ C, h = 6.6 × 10⁻³⁴ J s.
sq, pi, sin, cos, rad, log = math.sqrt, math.pi, math.sin, math.cos, math.radians, math.log
ES, CE, MCM, MM, EMI, AC, EMW = ("Electrostatics", "Current Electricity", "Moving Charges and Magnetism", "Magnetism and Matter",
                                  "Electromagnetic Induction", "Alternating Current", "Electromagnetic Waves")
RO, WO, DN, AT, NU, SE, EX = ("Ray Optics and Optical Instruments", "Wave Optics", "Dual Nature of Radiation and Matter", "Atoms",
                              "Nuclei", "Semiconductor Electronics", "Experimental Skills")
k, e, h, c, me, mu0 = 9e9, 1.6e-19, 6.6e-34, 3e8, 9.1e-31, 4 * pi * 1e-7

# ── Electrostatics ──
for (q1, q2, r_) in [(2, 8, 0.3), (1, 4, 0.6), (3, 12, 0.9), (4, 9, 1.0)]:
    x_ = r_ * sq(q1) / (sq(q1) + sq(q2))
    N(ES, "t", f"Charges {q1} μC and {q2} μC are {r_} m apart. The point between them where the field is zero is at a distance from the {q1} μC charge of", x_ * 100,
      [r_ * q1 / (q1 + q2) * 100, r_ * sq(q2) / (sq(q1) + sq(q2)) * 100, r_ / 2 * 100], "√q₁/x = √q₂/(r − x) for like charges.", " cm", 3)
for (C1, C2, V_) in [(2, 3, 10), (4, 6, 12), (1, 2, 30), (3, 6, 9)]:
    Cs = C1 * C2 / (C1 + C2)
    N(ES, "m", f"Capacitors of {C1} μF and {C2} μF in series across {V_} V. Charge on each is", Cs * V_, [(C1 + C2) * V_, C1 * V_, Cs * V_ / 2], "Q = C_s V.", " μC", 3)
for (C1, V1, C2, V2) in [(2, 100, 3, 0), (4, 50, 1, 0), (5, 20, 5, 10)]:
    Vc = (C1 * V1 + C2 * V2) / (C1 + C2); loss = 0.5 * C1 * C2 / (C1 + C2) * (V1 - V2) ** 2
    N(ES, "t", f"A {C1} μF capacitor at {V1} V is connected to a {C2} μF capacitor at {V2} V (like plates joined). Energy lost (in μJ) is", loss,
      [0.5 * C1 * V1 ** 2, 0.5 * (C1 + C2) * Vc ** 2, loss * 2], "ΔU = C₁C₂(V₁ − V₂)²/2(C₁ + C₂).", " μJ", 3)
for (K_, frac) in [(2, 0.5), (4, 0.5), (3, 1 / 3)]:
    Cn = 1 / ((1 - frac) + frac / K_)
    N(ES, "t", f"A slab of dielectric constant {K_} and thickness {'half' if frac == 0.5 else 'one-third'} of the gap is inserted in a parallel-plate capacitor of capacitance C₀. The new capacitance is", Cn,
      [K_, 1 + (K_ - 1) * frac, K_ * frac], "C = ε₀A/(d − t + t/K).", " C₀", 3)
for (q_, a_) in [(1e-6, 0.1), (2e-6, 0.3), (5e-9, 0.05)]:
    U_ = 3 * k * q_ ** 2 / a_
    N(ES, "t", f"Three equal charges of {fmt(q_, 1)} C sit at the corners of an equilateral triangle of side {a_} m. Work done to assemble them is", U_, [k * q_ ** 2 / a_, 2 * k * q_ ** 2 / a_, 3 * k * q_ / a_], "Three pairs: 3kq²/a.", " J", 3)
for (sig_, ) in [(8.85e-6,), (1.77e-5,)]:
    N(ES, "t", f"Electric field just outside a charged conductor with surface density {fmt(sig_, 3)} C m⁻² is", sig_ / 8.85e-12, [sig_ / (2 * 8.85e-12), sig_ * 8.85e-12, 2 * sig_ / 8.85e-12], "E = σ/ε₀ (conductor).", " N C⁻¹", 3)
NUM(ES, "t", "A charge q is placed at the centre of a cube. The flux through one face is q/(nε₀). The value of n is", 6, "Total q/ε₀ shared by 6 faces.")
NUM(ES, "t", "64 identical drops each at potential 2 V combine into one big drop. Its potential (in V) is", 32, "V ∝ n^{2/3}: 2 × 16.")
NUM(ES, "t", "A 4 μF capacitor charged to 50 V is connected across an uncharged 1 μF capacitor. The final common potential (in V) is", 40, "Q = 200 μC shared over 5 μF.")
NUM(ES, "t", "Work done (in J) to move a 2 μC charge between two points on an equipotential surface at 100 V is", 0, "No potential difference.")
N(ES, "t", "A dipole of moment 2 × 10⁻⁸ C m is in a field of 10⁴ N C⁻¹ at 30° to it. The torque is", 2e-8 * 1e4 * 0.5, [2e-8 * 1e4, 2e-8 * 1e4 * sq(3) / 2, 2e-8 * 0.5], "τ = pE sin θ.", " N m", 2)

# ── Current electricity ──
for (E_, r_, R_) in [(12, 1, 5), (6, 0.5, 2.5), (9, 2, 7), (10, 1, 4)]:
    I_ = E_ / (R_ + r_)
    N(CE, "m", f"A cell of emf {E_} V and internal resistance {r_} Ω drives current through {R_} Ω. The terminal voltage is", I_ * R_, [E_, I_ * r_, E_ + I_ * r_], "V = E − Ir.", " V", 3)
for (R_, n_) in [(10, 5), (12, 4), (9, 3)]:
    N(CE, "t", f"A wire of resistance {R_} Ω is stretched to {n_} times its length (volume constant). Its new resistance is", R_ * n_ ** 2, [R_ * n_, R_ / n_, R_ * n_ ** 3], "R ∝ l² at constant volume.", " Ω", 3)
for (R_, n_) in [(12, 4), (16, 2), (9, 3)]:
    N(CE, "t", f"A wire of {R_} Ω is cut into {n_} equal parts which are joined in parallel. The equivalent resistance is", R_ / n_ ** 2, [R_ / n_, R_ * n_, R_ / n_ ** 3], "Each part R/n; n in parallel → R/n².", " Ω", 3)
for (l1, l2, R_) in [(40, 60, 10), (30, 70, 21), (55, 45, 9)]:
    N(CE, "t", f"In a metre bridge, balance is at {l1} cm with an unknown X in the left gap and {R_} Ω in the right. X equals", R_ * l1 / l2, [R_ * l2 / l1, R_ * l1 / 100, R_ * l2 / 100], "X/R = l/(100 − l).", " Ω", 3)
for (L1, L2, E1) in [(60, 40, 1.5), (75, 50, 1.2), (80, 64, 2)]:
    N(CE, "m", f"In a potentiometer, cells balance at {L1} cm and {L2} cm. If the first has emf {E1} V, the second has emf", E1 * L2 / L1, [E1 * L1 / L2, E1 * (L1 - L2) / L1, E1 * L2 / 100], "E ∝ balancing length.", " V", 3)
for (l1, l2) in [(60, 50), (75, 60), (80, 70)]:
    N(CE, "t", f"A cell balances at {l1} cm on open circuit and at {l2} cm when shunted with 10 Ω. Its internal resistance is", 10 * (l1 - l2) / l2, [10 * (l1 - l2) / l1, 10 * l2 / l1, 10 * (l1 + l2) / l2 / 10], "r = R(l₁ − l₂)/l₂.", " Ω", 3)
for (Ig, G_, I_) in [(0.005, 20, 1), (0.01, 50, 5), (0.002, 100, 2)]:
    N(CE, "t", f"A galvanometer of resistance {G_} Ω gives full deflection at {Ig * 1000:g} mA. The shunt to convert it into an ammeter of range {I_} A is", Ig * G_ / (I_ - Ig) * 1000,
      [G_ * (I_ - Ig) / Ig * 1000, Ig * G_ / I_ * 2000, (I_ - Ig) / (Ig * G_) * 1000], "S = I_gG/(I − I_g).", " mΩ", 3)
for (Ig, G_, V_) in [(0.002, 50, 10), (0.001, 100, 5), (0.005, 20, 50)]:
    N(CE, "t", f"The series resistance to convert a galvanometer ({G_} Ω, full scale {Ig * 1000:g} mA) into a voltmeter of range {V_} V is", V_ / Ig - G_, [V_ / Ig, V_ / Ig + G_, V_ * G_ / Ig / 1000], "R = V/I_g − G.", " Ω", 3)
NUM(CE, "t", "Two bulbs rated 100 W, 220 V and 60 W, 220 V are connected in series to 220 V. The ratio of power in the 60 W bulb to that in the 100 W bulb, multiplied by 3, is", 5, "Series: P ∝ R ∝ 1/P_rated → 100/60 = 5/3.")
NUM(CE, "t", "Twelve identical 2 Ω wires form the edges of a cube. The resistance (in Ω) between diagonally opposite corners multiplied by 6 is", 10, "R = 5r/6 = 5/3 Ω → ×6 = 10.")
NUM(CE, "t", "The drift speed of electrons in a copper wire carrying 1.6 A, area 1 mm², n = 10²⁹ m⁻³, is x × 10⁻⁵ m s⁻¹. x equals", 10, "v = I/(neA) = 1.6/(10²⁹ × 1.6 × 10⁻¹⁹ × 10⁻⁶) = 10⁻⁴.")
N(CE, "t", "The colour code brown–black–orange–gold gives a resistance of", 10e3, [1e3, 1e5, 1e2], "1, 0, ×10³ → 10 kΩ ± 5%.", " Ω", 2)

# ── Moving charges and magnetism ──
for (I_, R_, n_) in [(2, 0.1, 50), (5, 0.2, 100), (1, 0.05, 20)]:
    B_ = mu0 * n_ * I_ / (2 * R_)
    N(MCM, "m", f"Field at the centre of a {n_}-turn circular coil of radius {R_} m carrying {I_} A is", B_, [mu0 * n_ * I_ / (2 * pi * R_), B_ * 2, mu0 * I_ / (2 * R_)], "B = μ₀NI/2R.", " T", 3)
for (I1, I2, d_) in [(5, 10, 0.1), (2, 3, 0.05), (10, 8, 0.2)]:
    F_ = mu0 * I1 * I2 / (2 * pi * d_)
    N(MCM, "m", f"Force per metre between two long parallel wires {d_} m apart carrying {I1} A and {I2} A is", F_, [F_ * 2 * pi, F_ * 2, F_ / 2], "μ₀I₁I₂/2πd.", " N m⁻¹", 3)
for (V_, B_) in [(100, 0.01), (400, 0.02), (900, 0.05)]:
    v_ = sq(2 * e * V_ / me); r_ = me * v_ / (e * B_)
    N(MCM, "t", f"An electron accelerated through {V_} V enters a uniform field of {B_} T at right angles. The radius of its path is", r_ * 1000, [me * sq(e * V_ / me) / (e * B_) * 1000, r_ * 2000, me * v_ ** 2 / (e * B_) * 1e-3], "r = mv/eB with v = √(2eV/m).", " mm", 3)
for (B_, q_, m_) in [(0.5, 1.6e-19, 1.67e-27), (1, 1.6e-19, 9.1e-31)]:
    f_ = q_ * B_ / (2 * pi * m_)
    N(MCM, "t", f"Cyclotron frequency of a {'proton' if m_ > 1e-28 else 'electron'} in a {B_} T field is", f_, [q_ * B_ / m_, f_ / 2, 2 * pi * q_ * B_ / m_], "f = qB/2πm.", " Hz", 3)
NUM(MCM, "t", "A wire bent into a semicircle of radius π cm carries 2 A. The field at its centre is n × 10⁻⁵ T. n equals", 2, "B = μ₀I/4R = (4π × 10⁻⁷ × 2)/(4 × π × 10⁻²) = 2 × 10⁻⁵ T.")
NUM(MCM, "t", "A solenoid of 1000 turns per metre carries 2 A. The field inside is n × 10⁻⁴ π T. The value of n is", 8, "B = μ₀nI = 4π × 10⁻⁷ × 2000 = 8π × 10⁻⁴.")
N(MCM, "t", "Torque on a 50-turn coil of area 0.01 m² carrying 2 A in a 0.4 T field when its plane is parallel to the field is", 50 * 0.01 * 2 * 0.4, [0, 50 * 0.01 * 2 * 0.4 / 2, 0.01 * 2 * 0.4], "τ = NIAB sin 90°.", " N m", 2)

# ── Magnetism and matter ──
for (chi,) in [(0.002,), (-2e-4,), (499,)]:
    N(MM, "m", f"A material has susceptibility {chi}. Its relative permeability is", 1 + chi, [chi, 1 - chi, chi - 1], "μᵣ = 1 + χ.", "", 4 if abs(chi) < 0.01 else 3)
for (M_, ) in [(2.0,), (5.0,)]:
    N(MM, "t", f"A bar magnet of moment {M_} A m² in a 0.1 T field is turned from 0° to 90°. Work done is", M_ * 0.1, [M_ * 0.1 * 2, 0, M_ * 0.1 / 2], "W = MB(cos 0° − cos 90°).", " J", 2)
Q(MM, "t", "Which property is independent of temperature for a diamagnetic material?", "Its susceptibility", ["Its Curie constant", "Its domain size", "Its coercivity"], "Diamagnetism is temperature independent; Curie's law applies to paramagnets.")
Q(MM, "t", "For a paramagnetic sample, the magnetisation at 300 K is M. At 150 K under the same field it is", "2M", ["M/2", "M", "4M"], "Curie's law: χ ∝ 1/T.")
Q(MM, "t", "A material suitable for permanent magnets should have", "high retentivity and high coercivity", ["low retentivity and low coercivity", "high retentivity and low coercivity", "low hysteresis loss only"], "Must resist demagnetisation.")
Q(MM, "t", "Material for transformer cores should have", "low coercivity and a thin hysteresis loop", ["high coercivity", "high retentivity and large loop area", "negative susceptibility"], "Minimise hysteresis loss each cycle.")
Q(MM, "t", "Above the Curie temperature a ferromagnet becomes", "paramagnetic", ["diamagnetic", "superconducting", "more strongly ferromagnetic"], "Thermal agitation destroys domain alignment.")
NUM(MM, "t", "The magnetic field on the axis of a short bar magnet at distance d is B. The field at the same distance on its equatorial line is B/n. n equals", 2, "Axial 2μ₀M/4πd³, equatorial μ₀M/4πd³.")
N(MM, "t", "A short bar magnet of moment 0.4 A m² — field on its axis 0.2 m away is", 1e-7 * 2 * 0.4 / 0.2 ** 3, [1e-7 * 0.4 / 0.2 ** 3, 1e-7 * 2 * 0.4 / 0.2 ** 2, 2 * 0.4 / 0.2 ** 3], "B = (μ₀/4π)(2M/d³).", " T", 3)

# ── EMI ──
for (N_, A_, B1, B2, t_) in [(100, 0.02, 0.5, 0.1, 0.2), (50, 0.1, 0.2, 0, 0.5), (200, 0.01, 1, 0.5, 0.1)]:
    N(EMI, "m", f"A {N_}-turn coil of area {A_} m² has the normal field change from {B1} T to {B2} T in {t_} s. The average induced emf is", N_ * A_ * abs(B1 - B2) / t_,
      [A_ * abs(B1 - B2) / t_, N_ * A_ * abs(B1 - B2) / (2 * t_), N_ * A_ * abs(B1 - B2) * t_], "ε = NΔΦ/Δt.", " V", 3)
for (B_, L_, v_) in [(0.5, 1, 4), (0.2, 2, 10), (1.0, 0.5, 6)]:
    N(EMI, "m", f"A {L_} m rod moves at {v_} m s⁻¹ perpendicular to a {B_} T field. Emf across its ends is", B_ * L_ * v_, [B_ * L_ * v_ / 2, 2 * B_ * L_ * v_, B_ * L_ / v_], "ε = Blv.", " V", 3)
for (B_, L_, w_) in [(0.2, 1, 10), (0.5, 0.4, 20), (1, 0.2, 50)]:
    N(EMI, "t", f"A {L_} m rod rotates at {w_} rad s⁻¹ about one end in a {B_} T field parallel to the axis. Emf between its ends is", 0.5 * B_ * w_ * L_ ** 2, [B_ * w_ * L_ ** 2, 0.25 * B_ * w_ * L_ ** 2, 2 * B_ * w_ * L_ ** 2], "ε = ½BωL².", " V", 3)
for (L_, I_) in [(0.2, 5), (0.5, 4), (2, 3)]:
    N(EMI, "m", f"Energy stored in an inductor of {L_} H carrying {I_} A is", 0.5 * L_ * I_ ** 2, [L_ * I_ ** 2, 0.5 * L_ * I_, L_ * I_], "½LI².", " J", 3)
for (L_, R_) in [(2, 4), (0.5, 10), (3, 6)]:
    tau = L_ / R_
    N(EMI, "t", f"In an LR circuit (L = {L_} H, R = {R_} Ω) switched on at t = 0, the time for current to reach half its final value is", tau * log(2), [tau, tau * 2, tau * math.log10(2)], "I = I₀(1 − e^{−t/τ}) → t = τ ln 2.", " s", 3)
NUM(EMI, "t", "The mutual inductance of two coils is 0.5 H. If the current in one changes from 0 to 10 A in 0.1 s, the emf induced in the other (in V) is", 50, "ε = M dI/dt.")
NUM(EMI, "t", "The self-inductance of a solenoid becomes n times when the number of turns per unit length is tripled (same length and area). n equals", 9, "L ∝ n².")
N(EMI, "t", "A square loop of side 10 cm and resistance 0.5 Ω is pulled out of a 0.5 T field at 2 m s⁻¹. The current is", 0.5 * 0.1 * 2 / 0.5, [0.5 * 0.1 * 2, 0.5 * 0.01 * 2 / 0.5, 0.5 * 0.1 * 2 / 0.25], "I = Blv/R.", " A", 2)

# ── AC ──
for (R_, XL, XC) in [(30, 80, 40), (40, 50, 20), (6, 12, 4), (80, 150, 90)]:
    Z_ = sq(R_ ** 2 + (XL - XC) ** 2)
    N(AC, "m", f"In a series LCR circuit R = {R_} Ω, X_L = {XL} Ω, X_C = {XC} Ω. The power factor is", R_ / Z_, [R_ / (R_ + XL + XC), (XL - XC) / Z_, R_ / sq(R_ ** 2 + XL ** 2 + XC ** 2)], "cos φ = R/Z.", "", 3)
for (L_, C_) in [(0.1, 10e-6), (0.5, 2e-6), (2e-3, 5e-9)]:
    f0 = 1 / (2 * pi * sq(L_ * C_))
    N(AC, "m", f"Resonant frequency of an LC circuit with L = {fmt(L_, 1)} H and C = {fmt(C_, 1)} F is", f0, [1 / sq(L_ * C_), 2 * pi * sq(L_ * C_), f0 * 2], "f₀ = 1/(2π√LC).", " Hz", 3)
for (Vr, Ir, ph) in [(220, 5, 37), (100, 2, 53), (200, 4, 45)]:
    pf = {37: 0.8, 53: 0.6}.get(ph, cos(rad(ph)))
    N(AC, "t", f"An AC circuit draws {Ir} A rms at {Vr} V rms with a phase difference of {ph}°{' (cos 37° = 0.8)' if ph == 37 else ' (cos 53° = 0.6)' if ph == 53 else ''}. Average power is", Vr * Ir * pf,
      [Vr * Ir, Vr * Ir * pf / 2, Vr * Ir * (1 - pf)], "P = V_rms I_rms cos φ.", " W", 3)
for (Np, Ns, Vp) in [(100, 500, 220), (2000, 100, 240), (500, 2500, 120)]:
    N(AC, "m", f"An ideal transformer with {Np} primary and {Ns} secondary turns is fed {Vp} V. Output voltage is", Vp * Ns / Np, [Vp * Np / Ns, Vp * Ns, Vp], "Vs/Vp = Ns/Np.", " V", 3)
NUM(AC, "t", "The rms value of current i = 3 + 4 sin ωt (A) is √n A. The value of n is", 17, "I² average = 9 + 16/2 = 17.")
NUM(AC, "t", "At resonance in a series LCR circuit with R = 10 Ω and supply 200 V rms, the current (in A) is", 20, "Z = R at resonance.")
N(AC, "t", "The quality factor of a series LCR circuit with L = 1 H, C = 1 μF and R = 100 Ω is", (1 / 100) * sq(1 / 1e-6), [100, 1000, 1], "Q = (1/R)√(L/C).", "", 2)

# ── EM waves ──
for (E0,) in [(30,), (60,), (120,)]:
    N(EMW, "m", f"An EM wave in vacuum has peak electric field {E0} V m⁻¹. Its peak magnetic field is", E0 / c, [E0 * c, E0 / c ** 2, E0 / (2 * c)], "B₀ = E₀/c.", " T", 3)
for (I_,) in [(1000,), (1400,)]:
    N(EMW, "t", f"Sunlight of intensity {I_} W m⁻² falls normally on a perfectly absorbing surface. Radiation pressure is", I_ / c, [2 * I_ / c, I_ * c, I_ / (2 * c)], "P = I/c (absorber).", " Pa", 3)
Q(EMW, "m", "The correct order of increasing wavelength is", "γ-rays < X-rays < UV < visible", ["X-rays < γ-rays < UV < visible", "visible < UV < X-rays < γ-rays", "UV < γ-rays < X-rays < visible"], "Frequency decreases from γ to visible.")
Q(EMW, "t", "Which EM waves are used in LASIK eye surgery?", "Ultraviolet", ["Infrared", "Microwaves", "X-rays"], "Excimer lasers emit UV.")
Q(EMW, "t", "The displacement current between capacitor plates equals", "ε₀ dΦ_E/dt", ["μ₀ dΦ_B/dt", "ε₀ Φ_E", "dQ/dt outside the wires only"], "Maxwell's correction to Ampère's law.")
N(EMW, "t", "Average energy density of an EM wave with E₀ = 100 V m⁻¹ is", 0.5 * 8.85e-12 * 100 ** 2, [8.85e-12 * 100 ** 2, 0.25 * 8.85e-12 * 100 ** 2, 0.5 * 8.85e-12 * 100], "u = ½ε₀E₀² (electric + magnetic averaged).", " J m⁻³", 3)

# ── Ray optics ──
for (f_, u_) in [(20, -30), (15, -10), (-20, -30), (10, -25)]:
    v_ = 1 / (1 / f_ + 1 / u_)
    N(RO, "m", f"An object is {abs(u_)} cm in front of a {'convex' if f_ > 0 else 'concave'} lens of focal length {abs(f_)} cm. The image distance from the lens is", abs(v_),
      [abs(1 / (1 / f_ - 1 / u_)), abs(f_ + u_), abs(v_) * 2], "1/v − 1/u = 1/f with sign convention.", " cm", 3)
for (f_, u_) in [(-15, -10), (-20, -30), (10, -20)]:
    v_ = 1 / (1 / f_ - 1 / u_)
    m_ = -v_ / u_
    N(RO, "t", f"An object is {abs(u_)} cm in front of a {'concave' if f_ < 0 else 'convex'} mirror of focal length {abs(f_)} cm. The magnification has magnitude", abs(m_),
      [abs(u_ / v_), abs(v_ / f_), abs(m_) + 0.5], "1/v + 1/u = 1/f; m = −v/u.", "", 3)
for (n_, R1, R2) in [(1.5, 20, -20), (1.6, 30, -60), (1.5, 15, 0)]:
    P_ = (n_ - 1) * (1 / R1 - (1 / R2 if R2 else 0))
    N(RO, "t", f"A lens (μ = {n_}) has radii {R1} cm and {'∞ (plano-convex)' if not R2 else str(R2) + ' cm'}. Its focal length is", 1 / P_, [1 / P_ / 2, 2 / P_, 1 / (n_ * (1 / R1 - (1 / R2 if R2 else 0)))], "Lens maker: 1/f = (μ − 1)(1/R₁ − 1/R₂).", " cm", 3)
for (A_, dm) in [(60, 30), (60, 38), (60, 48)]:
    n_ = sin(rad((A_ + dm) / 2)) / sin(rad(A_ / 2))
    N(RO, "t", f"A prism of angle {A_}° gives minimum deviation {dm}°. Its refractive index is", n_, [sin(rad(A_ + dm)) / sin(rad(A_)), (A_ + dm) / A_, sin(rad(dm)) / sin(rad(A_ / 2))], "μ = sin((A + δ)/2)/sin(A/2).", "", 3)
for (fo, fe) in [(100, 5), (150, 10), (200, 4)]:
    N(RO, "m", f"An astronomical telescope with objective {fo} cm and eyepiece {fe} cm, in normal adjustment, has magnifying power", fo / fe, [fe / fo, fo * fe, (fo + fe) / fe], "m = f₀/fₑ.", "", 3)
NUM(RO, "t", "A fish 4 m below the surface of water (μ = 4/3) appears to an observer above to be at a depth (in m) of", 3, "Apparent depth = real/μ.")
NUM(RO, "t", "Two thin lenses of power +5 D and −2 D are in contact. The focal length of the combination (in cm) rounded to an integer is", round(100 / 3), "P = 3 D → f = 33.3 cm.")
N(RO, "t", "Critical angle for glass (μ = 1.5) to air is", math.degrees(math.asin(1 / 1.5)), [math.degrees(math.asin(1 / 1.5 ** 2)), math.degrees(math.atan(1.5)), math.degrees(math.acos(1 / 1.5))], "sin C = 1/μ.", "°", 3)
N(RO, "t", "The minimum length of a plane mirror to see full image of a 1.8 m person is", 0.9, [1.8, 0.45, 3.6], "Half the height.", " m", 2)

# ── Wave optics ──
for (lam, d_, D_) in [(600e-9, 0.5e-3, 1), (500e-9, 0.2e-3, 1.5), (450e-9, 0.3e-3, 2)]:
    beta = lam * D_ / d_
    N(WO, "m", f"In YDSE with λ = {lam * 1e9:g} nm, slit separation {d_ * 1e3:g} mm and screen at {D_} m, the fringe width is", beta * 1e3, [beta * 1e3 / 2, beta * 2e3, beta * 1e6], "β = λD/d.", " mm", 3)
for (a_, lam) in [(0.1e-3, 500e-9), (0.2e-3, 600e-9)]:
    N(WO, "t", f"Single slit of width {a_ * 1e3:g} mm, light λ = {lam * 1e9:g} nm, screen at 1 m. Width of the central maximum is", 2 * lam * 1 / a_ * 1e3, [lam / a_ * 1e3, 4 * lam / a_ * 1e3, lam / (2 * a_) * 1e3], "2λD/a.", " mm", 3)
for (I0, th) in [(100, 60), (64, 30), (80, 53)]:
    N(WO, "t", f"Unpolarised light of intensity {I0} W m⁻² passes two polarisers with axes at {th}°{" (cos 53° = 0.6)" if th == 53 else ""}. Emerging intensity is", I0 / 2 * ({53: 0.6}.get(th, cos(rad(th)))) ** 2, [I0 * ({53: 0.6}.get(th, cos(rad(th)))) ** 2, I0 / 2, I0 / 2 * (1 - ({53: 0.6}.get(th, cos(rad(th)))) ** 2)], "I = (I₀/2) cos²θ.", " W m⁻²", 3)
for (n_,) in [(1.5,), (sq(3),), (1.33,)]:
    N(WO, "m", f"Brewster angle for a surface of refractive index {n_:.3g} is", math.degrees(math.atan(n_)), [math.degrees(math.asin(1 / n_)), math.degrees(math.atan(1 / n_)), 90 - math.degrees(math.asin(1 / n_))], "tan θ_B = μ.", "°", 3)
NUM(WO, "t", "In YDSE the intensity at the central maximum is I₀. At a point where the path difference is λ/3, the intensity is I₀/n. n equals", 4, "I = I₀cos²(φ/2), φ = 2π/3 → cos²60° = 1/4.")
NUM(WO, "t", "If the YDSE apparatus is immersed in water (μ = 4/3), the fringe width becomes n/4 of its value in air. n equals", 3, "β ∝ λ → β/μ.")
Q(WO, "t", "When one slit in YDSE is covered with a thin transparent sheet, the fringe pattern", "shifts towards the covered slit with unchanged fringe width", ["shifts away from the covered slit", "disappears", "narrows"], "Extra optical path (μ − 1)t on that side.")

# ── Dual nature ──
for (lam_nm, phi) in [(300, 2.0), (400, 1.8), (250, 3.2)]:
    E_ = h * c / (lam_nm * 1e-9) / e
    N(DN, "t", f"Light of {lam_nm} nm falls on a metal with work function {phi} eV (hc = 1240 eV nm). Maximum KE of photoelectrons is", 1240 / lam_nm - phi,
      [1240 / lam_nm, 1240 / lam_nm + phi, phi], "K_max = hc/λ − φ.", " eV", 3)
for (V_,) in [(100,), (400,), (900,)]:
    N(DN, "t", f"de Broglie wavelength of an electron accelerated through {V_} V is", 1.227 / sq(V_), [1.227 / V_, 12.27 / sq(V_), 1.227 * sq(V_)], "λ = 1.227/√V nm.", " nm", 3)
for (m1, m2) in [(1, 4), (1, 1836)]:
    N(DN, "t", f"Two particles of mass ratio {m1} : {m2} have equal kinetic energy. Ratio of their de Broglie wavelengths λ₁ : λ₂ is", sq(m2 / m1), [m2 / m1, sq(m1 / m2), (m2 / m1) ** 2], "λ = h/√(2mK).", "", 3)
NUM(DN, "t", "The stopping potential for light of wavelength 248 nm on a metal of work function 3 eV is (hc = 1240 eV nm), in V,", 2, "5 − 3 = 2 V.")
NUM(DN, "t", "If the frequency of incident light is doubled, the maximum KE of photoelectrons changes from 2 eV to 6 eV. The work function (in eV) is", 2, "K₁ = hν − φ = 2, K₂ = 2hν − φ = 6 → hν = 4, φ = 2.")
N(DN, "t", "Number of photons emitted per second by a 33 W source of wavelength 600 nm is", 33 / (h * c / 600e-9), [33 / (h * 600e-9), 33 * h * c / 600e-9, 33 / (h * c)], "n = Pλ/hc.", "", 3)

# ── Atoms ──
for (n1, n2) in [(2, 3), (1, 2), (3, 4), (2, 4)]:
    E_ = 13.6 * (1 / n1 ** 2 - 1 / n2 ** 2)
    N(AT, "m", f"Energy of the photon emitted when a hydrogen electron falls from n = {n2} to n = {n1} is", E_, [13.6 / n2 ** 2, 13.6 * (1 / n1 - 1 / n2), 13.6 * (1 / n1 ** 2 + 1 / n2 ** 2)], "13.6(1/n₁² − 1/n₂²) eV.", " eV", 3)
for (Z_, n_) in [(2, 1), (3, 2), (2, 3)]:
    N(AT, "t", f"Ionisation energy of a hydrogen-like ion with Z = {Z_} from level n = {n_} is", 13.6 * Z_ ** 2 / n_ ** 2, [13.6 * Z_ / n_ ** 2, 13.6 / n_ ** 2, 13.6 * Z_ ** 2 / n_ ** 2 * 2], "E = 13.6 Z²/n² eV.", " eV", 3)
NUM(AT, "t", "The number of spectral lines possible when hydrogen electrons fall from n = 5 to the ground state is", 10, "n(n − 1)/2.")
NUM(AT, "t", "The ratio of the radius of the 3rd Bohr orbit to the 1st orbit in hydrogen is", 9, "r ∝ n².")
N(AT, "t", "Ratio of the longest wavelengths of the Lyman and Balmer series is", (1 / 4 - 1 / 9) / (1 - 1 / 4), [(1 - 1 / 4) / (1 / 4 - 1 / 9), 1 / 4, 5 / 36], "λ ∝ 1/(1/n₁² − 1/n₂²).", "", 3)
Q(AT, "t", "In Rutherford's scattering, the number of α-particles scattered through θ varies as", "1/sin⁴(θ/2)", ["1/sin²(θ/2)", "sin⁴(θ/2)", "1/θ"], "Rutherford formula.")
Q(AT, "t", "The speed of the electron in the n-th Bohr orbit of hydrogen is proportional to", "1/n", ["n", "n²", "1/n²"], "v = (2.18 × 10⁶/n) m s⁻¹.")

# ── Nuclei (binding energy, fission/fusion — no radioactivity) ──
for (A_, Z_, Mn) in [(4, 2, 4.0026), (12, 6, 12.0000), (16, 8, 15.9949)]:
    dm = Z_ * 1.00783 + (A_ - Z_) * 1.00867 - Mn
    N(NU, "t", f"Binding energy per nucleon of a nucleus with A = {A_}, Z = {Z_}, atomic mass {Mn} u (m_H = 1.00783 u, m_n = 1.00867 u, 1 u = 931.5 MeV) is", dm * 931.5 / A_,
      [dm * 931.5, dm * 931.5 / Z_, dm / A_], "Δm × 931.5/A.", " MeV", 3)
for (A1, A2) in [(27, 125), (8, 64), (1, 216)]:
    N(NU, "m", f"Ratio of nuclear radii of nuclei with mass numbers {A1} and {A2} is", (A1 / A2) ** (1 / 3), [A1 / A2, (A1 / A2) ** 0.5, (A1 / A2) ** (2 / 3)], "R ∝ A^{1/3}.", "", 3)
NUM(NU, "t", "Nuclear density is nearly independent of mass number because R ∝ A^{1/n}. n equals", 3, "Volume ∝ A.")
NUM(NU, "t", "In a fission of ²³⁵U, 200 MeV is released. Number of fissions per second (in units of 10¹⁶) needed for 3.2 MW, rounded to an integer, is", 10, "3.2 × 10⁶/(200 × 1.6 × 10⁻¹³) = 10¹⁷.")
Q(NU, "t", "Energy is released in fusion of light nuclei because", "binding energy per nucleon of the product is higher", ["mass number increases", "neutrons are absorbed", "Coulomb repulsion is absent"], "Rise on the BE/A curve.")

# ── Semiconductors ──
for (ni, Nd) in [(1.5e16, 1e21), (2e16, 5e22), (1e16, 1e20)]:
    N(SE, "t", f"Silicon (nᵢ = {fmt(ni, 2)} m⁻³) is doped with {fmt(Nd, 1)} donors m⁻³. Hole concentration is", ni ** 2 / Nd, [ni, Nd / ni, ni ** 2 / Nd * 10], "np = nᵢ².", " m⁻³", 2)
Q(SE, "t", "In a full-wave rectifier with 50 Hz input, the output ripple frequency is", "100 Hz", ["50 Hz", "25 Hz", "200 Hz"], "Both halves rectified.")
Q(SE, "t", "The Boolean output of a NAND gate with both inputs 1 is", "0", ["1", "undefined", "same as inputs"], "NOT(1·1).")
Q(SE, "t", "A NOR gate followed by a NOT gate acts as", "OR gate", ["AND gate", "NAND gate", "XOR gate"], "NOT(NOR) = OR.")
Q(SE, "t", "Both inputs of a NAND gate are tied together. The circuit acts as", "a NOT gate", ["an AND gate", "an OR gate", "a buffer"], "NAND(A, A) = Ā.")
Q(SE, "t", "In forward bias, the width of the depletion layer of a p–n junction", "decreases", ["increases", "stays the same", "becomes infinite"], "External field opposes the barrier field.")
Q(SE, "t", "A Zener diode in a regulator circuit is operated in", "reverse breakdown", ["forward bias", "reverse bias below breakdown", "zero bias"], "Voltage across it stays nearly constant beyond breakdown.")
Q(SE, "t", "LEDs are made from compound semiconductors rather than Si because", "Si and Ge are indirect band-gap materials", ["Si is too expensive", "Si cannot be doped", "Si has no band gap"], "Radiative recombination needs a direct gap.")
NUM(SE, "t", "The output of the logic expression Y = (A + B)·C̄ for A = 1, B = 0, C = 0 is", 1, "(1 + 0)·1 = 1.")
NUM(SE, "t", "A photodiode responds to light of wavelength up to 1240 nm. Its band gap (in eV) is", 1, "E = 1240/λ(nm).")

# ── Experimental skills ──
Q(EX, "t", "In the experiment to find g with a simple pendulum, a graph of L versus T² is", "a straight line through the origin with slope g/4π²", ["a parabola", "a straight line of slope 4π²/g on L–T² axes", "a hyperbola"], "L = (g/4π²)T².")
Q(EX, "t", "In a metre-bridge experiment, the end error is minimised by", "interchanging the known and unknown resistances and averaging", ["using a longer wire", "increasing the cell voltage", "using a galvanometer of lower resistance"], "Swapping cancels end corrections.")
Q(EX, "t", "In the Searle's method for Young's modulus, the reference wire is used to", "compensate for thermal expansion and sagging of the support", ["double the load", "measure the diameter", "act as a shunt"], "Both wires change equally with temperature.")
Q(EX, "t", "With real-is-positive magnitudes, the graph of 1/v against 1/u for a convex lens is a straight line with slope", "−1", ["+1", "0", "f"], "1/u + 1/v = 1/f.")
Q(EX, "t", "In determining the specific heat of a solid by mixtures, the main source of error is", "heat loss to surroundings during transfer", ["the mass of the stirrer only", "the latent heat of water", "the colour of the calorimeter only"], "Radiation/convection losses while transferring the hot solid.")
Q(EX, "t", "To measure the internal resistance of a cell, a potentiometer is preferred over a voltmeter because", "it draws no current at balance", ["it has higher resolution only", "it works on AC", "it has a lower range"], "Null method gives the true emf.")
Q(EX, "t", "The resistivity of a wire is found using a screw gauge for diameter. If the diameter has 1% error, the error contributed to resistivity is", "2%", ["1%", "0.5%", "4%"], "ρ ∝ d².")
Q(EX, "t", "In the Vernier calliper, if the zero of the Vernier lies to the right of the main-scale zero when jaws are closed, the zero error is", "positive and must be subtracted", ["negative and must be subtracted", "positive and must be added", "zero"], "Reading is more than true value.")
Q(EX, "t", "In the experiment on the I–V characteristic of a p–n junction, the reverse current is of the order of", "microamperes", ["amperes", "milliamperes always", "picoamperes always"], "Minority carriers only.")
Q(EX, "t", "When determining surface tension by capillary rise, the meniscus height should be measured", "to the bottom of the meniscus", ["to the top of the meniscus", "to the tube's open end", "from the water surface outside the tube only after drying"], "Standard correction r/3 added for a hemispherical meniscus.")
Q(EX, "t", "In finding the focal length of a concave mirror by the u–v method, when u = 2f the image is", "real, inverted and of the same size", ["virtual and erect", "real and magnified", "at infinity"], "Object at centre of curvature.")
Q(EX, "t", "In the meter-bridge experiment, the balance point should preferably be near the middle of the wire because", "the percentage error in the ratio is minimum there", ["the wire is thicker there", "the galvanometer is more sensitive at ends", "current is maximum there"], "Relative error Δl/l + Δl/(100 − l) is least at 50 cm.")
