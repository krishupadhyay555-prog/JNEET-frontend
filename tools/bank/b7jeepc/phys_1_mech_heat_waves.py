# JEE Main Physics batch 7 — mechanics, properties of matter, heat, oscillations, waves.
# Every value is computed here; wrong options are typical slips. g = 10 m s⁻² unless stated.
sq, pi, sin, cos, tan, rad = math.sqrt, math.pi, math.sin, math.cos, math.tan, math.radians
UM, KIN, LM, WEP, ROT, GR = ("Units and Measurement", "Kinematics", "Laws of Motion", "Work, Energy and Power",
                             "System of Particles and Rotational Motion", "Gravitation")
MPF, TPM, TD, KT, OSC, WV = ("Mechanical Properties of Solids and Fluids", "Thermal Properties of Matter", "Thermodynamics",
                             "Kinetic Theory", "Oscillations", "Waves")
g = 10

# ── Units and measurement ──
for (pa, pb, pc, ea, eb, ec) in [(2, 3, 1, 1, 2, 3), (3, 2, 2, 2, 1, 1), (1, 4, 2, 0.5, 1, 2), (2, 1, 3, 1.5, 2, 1)]:
    v = pa * ea + pb * eb + pc * ec
    N(UM, "m", f"For Q = a^{pa} b^{pb} / c^{pc}, the percentage errors in a, b and c are {ea}%, {eb}% and {ec}%. The maximum percentage error in Q is", v,
      [ea + eb + ec, pa * ea + pb * eb - pc * ec, v / 2], "Relative errors add, each weighted by the power.", "%", 2)
for (msd, n_, m_) in [(1, 20, 19), (0.5, 25, 24), (1, 50, 49), (0.5, 50, 49)]:
    lc = msd - msd * m_ / n_
    N(UM, "m", f"In a Vernier calliper, {n_} Vernier divisions coincide with {m_} main-scale divisions of {msd} mm. The least count is", lc, [msd * m_ / n_, lc * 10, lc / 10], "LC = 1 MSD − 1 VSD.", " mm", 2)
for (p_, n_, zero) in [(0.5, 50, 0.03), (1.0, 100, -0.02), (0.5, 100, 0.01)]:
    lc = p_ / n_
    N(UM, "t", f"A screw gauge has pitch {p_} mm and {n_} circular divisions. With zero error {zero:+.2f} mm, a reading of 3 MSD and 35 CSD gives a corrected diameter of".replace("+", "+").replace("-0", "−0"),
      3 * p_ + 35 * lc - zero, [3 * p_ + 35 * lc + zero, 3 * p_ + 35 * lc, 3 * p_ + 35 * lc - 2 * zero], "Reading = MSR + CSR × LC; corrected = reading − zero error.", " mm", 3)
NUM(UM, "t", "If force F, velocity v and time T are taken as fundamental units, the dimension of mass is [F^a v^b T^c]. The value of a + b + c is", 1 - 1 + 1, "M = F T v⁻¹: a = 1, b = −1, c = 1.")
NUM(UM, "t", "The number of significant figures in 0.007020 is", 4, "Leading zeros don't count; the trailing zero after 2 does.")
N(UM, "t", "The time period of a pendulum is measured as 2.00 s with an error of 0.02 s and its length 1.00 m with error 1 mm. The percentage error in g is", 0.1 + 2 * 1, [1 + 0.1, 2 + 0.2, 0.1 + 1 / 2], "g ∝ L/T²: 0.1% + 2(1%).", "%", 2)

# ── Kinematics ──
for (u_, th) in [(20, 30), (30, 45), (40, 60), (50, 53)]:
    s_, c_ = (0.8, 0.6) if th == 53 else (sin(rad(th)), cos(rad(th)))
    H = u_ ** 2 * s_ ** 2 / (2 * g); R = u_ ** 2 * 2 * s_ * c_ / g
    N(KIN, "t", f"A projectile is launched at {u_} m s⁻¹ at {th}° to the horizontal{' (take sin 53° = 0.8)' if th == 53 else ''}. The ratio of its range to maximum height is", R / H,
      [H / R, 2 * c_ / s_, 4 / s_], "R/H = 4 cot θ.", "", 3)
for (v1, v2, w_) in [(4, 3, 100), (5, 3, 120), (10, 6, 200), (13, 5, 60)]:
    t_ = w_ / sq(v1 ** 2 - v2 ** 2)
    N(KIN, "t", f"A swimmer can swim at {v1} m s⁻¹ in still water; the river flows at {v2} m s⁻¹ and is {w_} m wide. To reach the point directly opposite, he takes", t_,
      [w_ / v1, w_ / sq(v1 ** 2 + v2 ** 2), w_ / (v1 - v2)], "Resultant across = √(v² − u²).", " s", 3)
for (a_, b_) in [(3, 2), (2, 5), (4, 1)]:
    # x = a t² − b t³ ; velocity max when a = 0
    tm = a_ / (3 * b_); vmax = 2 * a_ * tm - 3 * b_ * tm ** 2
    N(KIN, "t", f"A particle moves along x with x = {a_}t² − {b_}t³ (SI). Its maximum velocity in the positive direction is", vmax,
      [a_ ** 2 / b_, 2 * a_ * tm, a_ ** 2 / (2 * b_)], "a = 2a₀ − 6b₀t = 0 at t = a₀/3b₀; v = a₀²/3b₀.", " m s⁻¹", 3)
NUM(KIN, "t", "A ball dropped from rest covers in the last second of its fall a distance equal to the distance covered in the first 3 s. The total time of fall (in s) is", 5, "½g(2t − 1) = ½g·9 → t = 5 s.")
NUM(KIN, "t", "A car accelerates from rest at 2 m s⁻² for 10 s and then retards to rest at 4 m s⁻². The total distance (in m) is", 100 + 50, "Speed 20 m s⁻¹: 100 m + 400/8 = 50 m.")
NUM(KIN, "t", "Rain falls vertically at 6 m s⁻¹ and a cyclist moves at 8 m s⁻¹. The speed of rain relative to the cyclist (in m s⁻¹) is", 10, "√(36 + 64).")
N(KIN, "t", "A particle moves in a circle of radius 2 m with speed increasing at 3 m s⁻². When its speed is 4 m s⁻¹, its net acceleration is", sq(9 + 64), [3, 8, 11], "aₜ = 3, a_c = v²/r = 8: √(9 + 64).", " m s⁻²", 3)

# ── Laws of motion ──
for (m1, m2) in [(3, 2), (5, 3), (4, 1), (6, 4)]:
    a_ = (m1 - m2) * g / (m1 + m2); T_ = 2 * m1 * m2 * g / (m1 + m2)
    N(LM, "m", f"Masses {m1} kg and {m2} kg hang over a light frictionless pulley (Atwood machine). The tension in the string is", T_, [m1 * g, (m1 - m2) * g, m1 * m2 * g / (m1 + m2)], "T = 2m₁m₂g/(m₁ + m₂).", " N", 3)
for (m_, th, mu) in [(2, 30, 0.2), (5, 37, 0.5), (4, 45, 0.3), (10, 53, 0.25)]:
    s_, c_ = {37: (0.6, 0.8), 53: (0.8, 0.6)}.get(th, (sin(rad(th)), cos(rad(th))))
    a_ = g * (s_ - mu * c_)
    N(LM, "t", f"A block slides down a rough incline of angle {th}° (μ = {mu}{', sin 37° = 0.6' if th == 37 else ', sin 53° = 0.8' if th == 53 else ''}). Its acceleration is", a_,
      [g * s_, g * (s_ + mu * c_), g * mu * c_], "a = g(sin θ − μ cos θ).", " m s⁻²", 3)
for (m_, v_, r_, mu) in [(1000, 0, 50, 0.5), (0, 0, 80, 0.4), (0, 0, 100, 0.25)]:
    vmax = sq(mu * g * r_)
    N(LM, "m", f"The maximum speed with which a car can take a flat circular turn of radius {r_} m when μ = {mu} is", vmax, [mu * g * r_, sq(g * r_), sq(mu * r_)], "mv²/r = μmg.", " m s⁻¹", 3)
for (r_, v_) in [(100, 20), (50, 10), (200, 30)]:
    th = math.degrees(math.atan(v_ ** 2 / (r_ * g)))
    N(LM, "t", f"The banking angle for a road of radius {r_} m designed for {v_} m s⁻¹ (no friction needed) is", th, [math.degrees(math.atan(r_ * g / v_ ** 2)), math.degrees(math.asin(min(1, v_ ** 2 / (r_ * g)))) + 1, th / 2], "tan θ = v²/rg.", "°", 3)
NUM(LM, "t", "A 2 kg block on a smooth table is pulled by a string over a pulley at the edge, attached to a hanging 3 kg mass. The acceleration (in m s⁻²) is", 6, "a = 3g/(2 + 3).")
NUM(LM, "t", "A man of mass 60 kg stands in a lift accelerating downward at 2 m s⁻². The scale reading (in N) is", 60 * 8, "N = m(g − a).")
NUM(LM, "t", "A bullet of 20 g moving at 500 m s⁻¹ is stopped in 0.01 s by a block. The average force (in N) is", 1000, "F = mv/t = 0.02 × 500/0.01.")
N(LM, "t", "A 4 kg block on a rough floor (μs = 0.5, μk = 0.4) is pushed with 15 N horizontally. The friction force is", 15, [20, 16, 0], "Limiting static friction 20 N > 15 N, so friction balances the push.", " N", 2)

# ── Work, energy, power ──
for (m_, h_, v_) in [(2, 20, 15), (5, 10, 12), (1, 45, 25)]:
    W_ = m_ * g * h_ - 0.5 * m_ * v_ ** 2
    N(WEP, "t", f"A {m_} kg body falls from rest through {h_} m and reaches the ground at {v_} m s⁻¹. Work done by air resistance has magnitude", W_, [m_ * g * h_, 0.5 * m_ * v_ ** 2, m_ * g * h_ + 0.5 * m_ * v_ ** 2], "mgh − ½mv².", " J", 3)
for (k_, x1, x2) in [(200, 0.1, 0.2), (400, 0.05, 0.15), (100, 0.2, 0.3)]:
    W_ = 0.5 * k_ * (x2 ** 2 - x1 ** 2)
    N(WEP, "m", f"Work needed to stretch a spring (k = {k_} N m⁻¹) from {x1} m to {x2} m extension is", W_, [0.5 * k_ * (x2 - x1) ** 2, k_ * (x2 - x1), 0.5 * k_ * x2 ** 2], "½k(x₂² − x₁²).", " J", 3)
for (m_, u_) in [(2, 3), (4, 5), (1, 8)]:
    N(WEP, "t", f"A {m_} kg ball moving at {u_} m s⁻¹ collides head-on elastically with an identical ball at rest. KE of the first ball after collision is", 0, [0.5 * m_ * u_ ** 2, 0.25 * m_ * u_ ** 2, 0.125 * m_ * u_ ** 2], "Velocities exchange in a 1-D elastic collision of equal masses.", " J", 2)
for (m1, m2, u_) in [(2, 3, 10), (1, 4, 5), (3, 1, 8)]:
    loss = 0.5 * m1 * m2 / (m1 + m2) * u_ ** 2
    N(WEP, "t", f"A {m1} kg mass moving at {u_} m s⁻¹ sticks to a {m2} kg mass at rest. The kinetic energy lost is", loss, [0.5 * m1 * u_ ** 2, 0.5 * m1 ** 2 / (m1 + m2) * u_ ** 2, loss / 2], "Loss = ½ μ u², μ = m₁m₂/(m₁ + m₂).", " J", 3)
NUM(WEP, "t", "A pump lifts 600 kg of water to a height of 20 m in 1 minute. The power (in W) is", 600 * 10 * 20 // 60, "mgh/t.")
NUM(WEP, "t", "A block released from rest on a frictionless track enters a vertical loop of radius R. The minimum release height for it to complete the loop is kR/2. The value of k is", 5, "v² at top = gR → h = 2R + R/2 = 5R/2.")
N(WEP, "t", "A particle under F = (3x² − 2x) N moves from x = 1 m to x = 3 m. The work done is", (27 - 9) - (1 - 1), [3 * 9 - 2 * 3, 26, 18 + 2], "W = [x³ − x²]₁³ = 18 − 0.", " J", 2)
N(WEP, "t", "The coefficient of restitution is 0.5. A ball dropped from 8 m reaches after the first bounce a height of", 8 * 0.25, [4, 1, 6], "h′ = e²h.", " m", 2)

# ── Rotation ──
for (M_, R_, sh) in [(2, 0.5, "ring"), (4, 0.2, "disc"), (5, 0.1, "solid sphere"), (3, 0.3, "hollow sphere")]:
    I_ = {"ring": 1, "disc": 0.5, "solid sphere": 0.4, "hollow sphere": 2 / 3}[sh] * M_ * R_ ** 2
    It = I_ + M_ * R_ ** 2
    N(ROT, "t", f"The moment of inertia of a {sh} of mass {M_} kg and radius {R_} m about a tangent parallel to a diameter{' (in its plane)' if sh in ('ring', 'disc') else ''} is",
      ({"ring": 0.5, "disc": 0.25, "solid sphere": 0.4, "hollow sphere": 2 / 3}[sh] + 1) * M_ * R_ ** 2,
      [{"ring": 0.5, "disc": 0.25, "solid sphere": 0.4, "hollow sphere": 2 / 3}[sh] * M_ * R_ ** 2, M_ * R_ ** 2, I_ + M_ * R_ ** 2 if sh in ("ring", "disc") else I_ + 2 * M_ * R_ ** 2], "Parallel axes: I_d + MR² (diameter MI: ring ½MR², disc ¼MR²).", " kg m²", 3)
for (sh, k2) in [("ring", 1), ("disc", 0.5), ("solid sphere", 0.4), ("hollow sphere", 2 / 3)]:
    for th in (30,):
        a_ = g * sin(rad(th)) / (1 + k2)
        N(ROT, "t", f"A {sh} rolls without slipping down an incline of 30°. Its acceleration is", a_, [g * sin(rad(th)), g * sin(rad(th)) / 2 if k2 != 1 else g * sin(rad(th)) / 3, g * sin(rad(th)) / (1 + 1 / k2) if k2 != 1 else 2.0], "a = g sin θ/(1 + k²/R²).", " m s⁻²", 3)
for (I1, w1, I2) in [(2, 10, 3), (4, 6, 2), (5, 12, 1)]:
    wf = I1 * w1 / (I1 + I2)
    N(ROT, "t", f"A disc (I = {I1} kg m²) spinning at {w1} rad s⁻¹ is joined coaxially by a non-rotating disc of I = {I2} kg m². Fractional loss of KE is", I2 / (I1 + I2),
      [I1 / (I1 + I2), I2 / (I1 + I2) / 2, 1 - (I1 / (I1 + I2)) ** 2], "KE_f/KE_i = I₁/(I₁ + I₂).", "", 3)
NUM(ROT, "t", "A rod of length 3 m and mass 2 kg is hinged at one end. Its moment of inertia about the hinge (in kg m²) is", 6, "ML²/3.")
NUM(ROT, "t", "A solid sphere rolls without slipping. The percentage of its kinetic energy that is rotational is (round to integer)", round(100 * 0.4 / 1.4), "Rot/total = (2/5)/(7/5) = 2/7 ≈ 29%.")
N(ROT, "t", "A wheel accelerates uniformly from rest to 120 rpm in 4 s. Number of revolutions in this time is", 4, [8, 2, 16], "Average 60 rpm = 1 rev s⁻¹ × 4 s.", "", 2)
N(ROT, "t", "Centre of mass of a uniform semicircular ring of radius 0.3 m lies from the centre at", 2 * 0.3 / pi, [4 * 0.3 / (3 * pi), 0.3 / 2, 0.3 / pi], "2R/π.", " m", 3)

# ── Gravitation ──
for (frac, what) in [(0.5, "half the radius"), (0.25, "one-fourth of the radius")]:
    N(GR, "t", f"The value of g at a depth equal to {what} of the earth (g₀ = 9.8 m s⁻²) is", 9.8 * (1 - frac), [9.8 * (1 - frac) ** 2, 9.8 / (1 + frac) ** 2, 9.8 * (1 + frac)], "g_d = g(1 − d/R).", " m s⁻²", 3)
for (h_frac) in [1, 2, 3]:
    N(GR, "t", f"A body weighs 72 N on the surface. Its weight at a height equal to {h_frac}R above the surface is", 72 / (1 + h_frac) ** 2, [72 / (1 + h_frac), 72 / h_frac ** 2, 72 / (2 + h_frac) ** 2], "W ∝ 1/(R + h)².", " N", 3)
for (r1, r2) in [(1, 4), (1, 9), (4, 9)]:
    N(GR, "t", f"Two satellites orbit at radii in the ratio {r1} : {r2}. The ratio of their periods T₁ : T₂ is", (r1 / r2) ** 1.5, [r1 / r2, (r1 / r2) ** 2, (r1 / r2) ** 0.5], "T² ∝ r³.", "", 3)
NUM(GR, "t", "The escape speed from a planet is 12 km s⁻¹. The escape speed (in km s⁻¹) from a planet with twice the radius and the same density is", 24, "vₑ ∝ R√ρ.")
NUM(GR, "t", "A satellite orbits close to the earth's surface. The ratio of escape speed to orbital speed, squared, is", 2, "vₑ = √2 v₀.")
N(GR, "t", "Energy required to move a 100 kg satellite from an orbit of radius 2R to 3R (R = 6400 km, g = 10 m s⁻²) is", 100 * 10 * 6.4e6 * (1 / 4 - 1 / 6), [100 * 10 * 6.4e6 * (1 / 2 - 1 / 3), 100 * 10 * 6.4e6 / 3, 100 * 10 * 6.4e6 * (1 / 4 - 1 / 9)], "ΔE = (GMm/2)(1/r₁ − 1/r₂) = (mgR²/2)(1/2R − 1/3R).", " J", 3)
N(GR, "t", "Gravitational potential energy of a system of three 1 kg masses at the corners of an equilateral triangle of side 1 m is", -3 * 6.67e-11, [-6.67e-11, 3 * 6.67e-11, -6 * 6.67e-11], "Three pairs, each −Gm²/a.", " J", 3)

# ── Solids and fluids ──
for (L_, A_, F_, Y_) in [(2, 1e-6, 100, 2e11), (1.5, 2e-6, 200, 1e11), (3, 5e-7, 50, 2e11)]:
    dl = F_ * L_ / (A_ * Y_)
    N(MPF, "m", f"A wire of length {L_} m and cross-section {fmt(A_, 1)} m² (Y = {fmt(Y_, 1)} Pa) is pulled by {F_} N. Its extension is", dl,
      [F_ / (A_ * Y_), dl * 2, F_ * L_ / Y_], "ΔL = FL/AY.", " m", 3)
for (r_, T_) in [(1e-3, 0.072), (2e-3, 0.05), (0.5e-3, 0.072)]:
    P_ = 4 * T_ / r_
    N(MPF, "t", f"Excess pressure inside a soap bubble of radius {r_ * 1e3:g} mm (surface tension {T_} N m⁻¹) is", P_, [2 * T_ / r_, 8 * T_ / r_, T_ / r_], "Two surfaces: 4T/r.", " Pa", 3)
for (A1, v1, A2) in [(4, 2, 1), (10, 1, 2), (6, 3, 2)]:
    v2 = A1 * v1 / A2; dP = 0.5 * 1000 * (v2 ** 2 - v1 ** 2)
    N(MPF, "t", f"Water flows through a horizontal pipe; cross-section changes from {A1} cm² to {A2} cm². Speed at the wide part is {v1} m s⁻¹. Pressure difference between the parts is", dP,
      [0.5 * 1000 * v2 ** 2, 0.5 * 1000 * (v2 ** 2 + v1 ** 2), 0.5 * 1000 * (v2 - v1) ** 2], "Continuity then Bernoulli.", " Pa", 3)
for (r_, rho_s, eta) in [(1e-3, 8000, 1.0), (2e-3, 3000, 0.5), (0.5e-3, 7000, 0.2)]:
    vt = 2 * r_ ** 2 * (rho_s - 1000) * g / (9 * eta)
    N(MPF, "t", f"A sphere of radius {r_ * 1e3:g} mm and density {rho_s} kg m⁻³ falls in a liquid of density 1000 kg m⁻³ and viscosity {eta} Pa s. Terminal speed is", vt,
      [2 * r_ ** 2 * rho_s * g / (9 * eta), vt * 9 / 2, r_ ** 2 * (rho_s - 1000) * g / (9 * eta)], "v = 2r²(ρ − σ)g/9η.", " m s⁻¹", 3)
NUM(MPF, "t", "Eight identical water drops each with terminal velocity 2 cm s⁻¹ coalesce. The new terminal velocity (in cm s⁻¹) is", 8, "R = 2r, v ∝ r² → 4 × 2.")
NUM(MPF, "t", "A cube of wood floats in water with 60% of its volume submerged. Its density (in kg m⁻³) is", 600, "ρ = 0.6 × 1000.")
N(MPF, "t", "Water rises 3 cm in a capillary. In a tube of half the radius on a planet where g is one-sixth of the earth's value, it would rise by", 3 * 2 * 6, [3 * 2, 3 * 6, 3 / 2 * 6], "h ∝ 1/(rg).", " cm", 2)

# ── Thermal properties ──
for (m1, t1, m2, t2) in [(100, 80, 200, 20), (50, 90, 150, 10), (300, 60, 100, 0)]:
    tf = (m1 * t1 + m2 * t2) / (m1 + m2)
    N(TPM, "m", f"{m1} g of water at {t1} °C is mixed with {m2} g of water at {t2} °C (no losses). Final temperature is", tf, [(t1 + t2) / 2, (m2 * t1 + m1 * t2) / (m1 + m2), tf + 5], "Heat lost = heat gained.", " °C", 3)
for (mi, mw, tw) in [(20, 100, 50), (50, 200, 40), (10, 100, 30)]:
    tf = (mw * tw - mi * 80) / (mi + mw)
    N(TPM, "t", f"{mi} g of ice at 0 °C is added to {mw} g of water at {tw} °C (L = 80 cal g⁻¹). Final temperature is", tf, [(mw * tw) / (mi + mw), tw - mi * 80 / mw, (mw * tw - mi * 80) / (mw - mi)], "Melt ice first, then mix the 0 °C water.", " °C", 3)
for (L_, alpha, dT) in [(2, 1.2e-5, 50), (5, 2.4e-5, 40), (1, 1.7e-5, 100)]:
    N(TPM, "m", f"A rod of length {L_} m (α = {alpha:.1e} K⁻¹) is heated through {dT} K. Its expansion is".replace("e-05", " × 10⁻⁵"), L_ * alpha * dT * 1000,
      [L_ * alpha * dT * 1000 * 2, L_ * alpha * dT * 1000 * 3, L_ * alpha * dT * 100], "ΔL = LαΔT (answer in mm).", " mm", 3)
NUM(TPM, "t", "Two rods of the same length and area with conductivities K and 3K are joined in series. The effective conductivity is nK; the value of 2n is", 3, "K_eff = 2K₁K₂/(K₁ + K₂) = 1.5K.")
NUM(TPM, "t", "A black body at 727 °C radiates power P. At 1727 °C it radiates nP. The value of n is", 16, "(2000/1000)⁴.")
N(TPM, "t", "Wien's constant is 2.9 × 10⁻³ m K. The peak wavelength from a body at 2900 K is", 1e-6, [1e-7, 2.9e-6, 1e-5], "λ_m = b/T.", " m", 2)
N(TPM, "t", "A body cools from 80 °C to 60 °C in 10 min in surroundings at 20 °C. By Newton's law (average form), it cools from 60 °C to 40 °C in", 10 * (70 - 20) / (50 - 20) * (20 / 20), [10, 20, 15], "Rate ∝ (T_avg − T₀): 20/10 ∝ 50, 20/t ∝ 30.", " min", 3)

# ── Thermodynamics ──
for (V1, V2, T_) in [(1, 2, 300), (2, 6, 400), (1, 4, 500)]:
    W_ = 8.314 * T_ * math.log(V2 / V1)
    N(TD, "t", f"Work done by 1 mol of an ideal gas expanding isothermally at {T_} K from {V1} L to {V2} L is", W_, [8.314 * T_ * (V2 / V1), 8.314 * T_ * math.log10(V2 / V1), 8.314 * (V2 - V1)], "W = nRT ln(V₂/V₁).", " J", 3)
for (T1, T2) in [(500, 300), (600, 400), (800, 200), (400, 300)]:
    N(TD, "m", f"The efficiency of a Carnot engine working between {T1} K and {T2} K is", 100 * (1 - T2 / T1), [100 * T2 / T1, 100 * (T1 - T2) / T2, 100 * (1 - T2 / T1) / 2], "η = 1 − T₂/T₁.", "%", 3)
for (T1, T2) in [(300, 250), (300, 270), (310, 260)]:
    N(TD, "t", f"COP of a Carnot refrigerator between {T2} K (cold) and {T1} K (hot) is", T2 / (T1 - T2), [T1 / (T1 - T2), (T1 - T2) / T1, T2 / T1], "β = T_c/(T_h − T_c).", "", 3)
for (gm, r_) in [(1.4, 2), (5 / 3, 8), (1.4, 32)]:
    N(TD, "t", f"A gas (γ = {gm:.2f}) is compressed adiabatically to 1/{r_} of its volume. The pressure increases by a factor of", r_ ** gm, [r_, r_ ** (gm - 1), r_ * gm], "PVᵞ = const.", "", 3)
NUM(TD, "t", "In a cyclic process, a gas absorbs 500 J and rejects 300 J. The net work done (in J) is", 200, "ΔU = 0 in a cycle.")
NUM(TD, "t", "2 mol of a monatomic gas are heated at constant pressure by 10 K (R = 8.3 J mol⁻¹ K⁻¹). The heat supplied (in J) is", 415, "Q = nC_pΔT = 2 × (5/2)(8.3) × 10.")
V(2 * 2.5 * 8.3 * 10, 415)
N(TD, "t", "For a diatomic gas at constant pressure, the fraction of heat used to increase internal energy is", 5 / 7, [2 / 7, 3 / 5, 7 / 5], "ΔU/Q = Cv/Cp = 5/7.", "", 3)

# ── Kinetic theory ──
for (T1, T2) in [(300, 1200), (200, 800), (400, 900)]:
    N(KT, "m", f"The rms speed of a gas at {T1} K is v. At {T2} K it is", sq(T2 / T1), [T2 / T1, sq(T1 / T2), (T2 / T1) ** 2], "v_rms ∝ √T (answer in units of v).", " v", 3)
for (M1, M2) in [(2, 32), (4, 16), (28, 44)]:
    N(KT, "m", f"Ratio of rms speeds of two gases of molar masses {M1} and {M2} at the same temperature is", sq(M2 / M1), [M2 / M1, sq(M1 / M2), (M2 / M1) ** 2], "v_rms ∝ 1/√M.", "", 3)
NUM(KT, "t", "Degrees of freedom of a rigid non-linear triatomic molecule at room temperature is", 6, "3 translational + 3 rotational.")
NUM(KT, "t", "A mixture of 1 mol of He and 1 mol of O₂ (rigid). Its molar heat capacity at constant volume is nR/2; the value of n is", 4, "(3/2 + 5/2)/2 = 2R → n = 4.")
N(KT, "t", "γ for a mixture of 2 mol of a monatomic gas and 3 mol of a diatomic gas is", (2 * 2.5 + 3 * 3.5) / (2 * 1.5 + 3 * 2.5), [(5 / 3 + 1.4) / 2, 1.5, 1.4], "γ = ΣnCp/ΣnCv.", "", 3)
Q(KT, "t", "At constant temperature, the mean free path of gas molecules doubles when the pressure is", "halved", ["doubled", "made four times", "reduced to one-fourth"], "λ = kT/(√2 πd²P) ∝ 1/P at fixed T.")

# ── Oscillations ──
for (A_, x_) in [(10, 6), (5, 3), (13, 5)]:
    N(OSC, "t", f"In SHM of amplitude {A_} cm, the ratio of kinetic to potential energy at displacement {x_} cm is", (A_ ** 2 - x_ ** 2) / x_ ** 2, [x_ ** 2 / (A_ ** 2 - x_ ** 2), (A_ - x_) / x_, A_ ** 2 / x_ ** 2], "KE ∝ A² − x², PE ∝ x².", "", 3)
for (k1, k2, m_) in [(100, 300, 1), (200, 200, 2), (150, 50, 0.5)]:
    T_s = 2 * pi * sq(m_ * (k1 + k2) / (k1 * k2)); T_p = 2 * pi * sq(m_ / (k1 + k2))
    N(OSC, "t", f"Springs of {k1} and {k2} N m⁻¹ are joined in series and carry a {m_} kg mass. The period is", T_s, [T_p, 2 * pi * sq(m_ / k1), T_s * 2], "k_s = k₁k₂/(k₁ + k₂).", " s", 3)
for (L_, a_) in [(1, 2.5), (2, 5), (0.5, 4)]:
    N(OSC, "t", f"A simple pendulum of length {L_} m hangs in a lift accelerating upward at {a_} m s⁻². Its period is", 2 * pi * sq(L_ / (g + a_)), [2 * pi * sq(L_ / g), 2 * pi * sq(L_ / (g - a_)), 2 * pi * sq(L_ / (g + 2 * a_))], "g_eff = g + a.", " s", 3)
NUM(OSC, "t", "A particle in SHM has maximum speed 10 cm s⁻¹ and maximum acceleration 50 cm s⁻². Its amplitude (in cm) is", 2, "v_m = Aω, a_m = Aω² → ω = 5, A = 2.")
NUM(OSC, "t", "The length of a seconds pendulum is increased by 21%. The percentage increase in its period is", 10, "T ∝ √L: √1.21 = 1.1.")
N(OSC, "t", "x = 3 sin ωt + 4 cos ωt describes SHM of amplitude", 5, [7, 1, 3.5], "√(3² + 4²).", " units", 2)

# ── Waves ──
for (L_, n_, v_) in [(1, 2, 340), (0.5, 1, 330), (0.85, 3, 340)]:
    N(WV, "t", f"An open pipe of length {L_} m (v = {v_} m s⁻¹). Frequency of its {['', 'fundamental', 'second harmonic', 'third harmonic'][n_]} is", n_ * v_ / (2 * L_),
      [n_ * v_ / (4 * L_), (2 * n_ - 1) * v_ / (4 * L_) if n_ > 1 else 2 * v_ / L_, n_ * v_ / L_], "Open pipe: f_n = nv/2L.", " Hz", 3)
for (L_, v_) in [(0.5, 340), (0.85, 340), (0.25, 320)]:
    N(WV, "t", f"A pipe closed at one end has length {L_} m (v = {v_} m s⁻¹). Its first overtone frequency is", 3 * v_ / (4 * L_), [2 * v_ / (4 * L_), v_ / (4 * L_), 2 * v_ / (2 * L_)], "Closed pipe: odd harmonics; first overtone = 3v/4L.", " Hz", 3)
for (T_, mu, L_) in [(100, 0.01, 1), (64, 0.004, 0.5), (90, 0.1, 1.5)]:
    v_ = sq(T_ / mu)
    N(WV, "t", f"A string of length {L_} m, linear density {mu} kg m⁻¹ and tension {T_} N. Its fundamental frequency is", v_ / (2 * L_), [v_ / L_, v_ / (4 * L_), sq(T_ * mu) / (2 * L_)], "f = (1/2L)√(T/μ).", " Hz", 3)
for (vs, f_) in [(34, 500), (20, 640), (40, 600)]:
    N(WV, "t", f"A source of {f_} Hz moves towards a stationary observer at {vs} m s⁻¹ (v = 340 m s⁻¹). The observed frequency is", f_ * 340 / (340 - vs),
      [f_ * (340 + vs) / 340, f_ * 340 / (340 + vs), f_ * (340 - vs) / 340], "f′ = f v/(v − v_s).", " Hz", 3)
NUM(WV, "t", "Two tuning forks produce 4 beats s⁻¹. One has frequency 256 Hz; loading the other with wax reduces beats to 2. The other's original frequency (in Hz) is", 260, "Loading lowers its frequency and beats drop, so it was above 256.")
NUM(WV, "t", "The intensity ratio of two waves is 9 : 1. The ratio of maximum to minimum intensity on superposition is n : 1; n equals", 4, "Amplitudes 3 : 1 → (4/2)² = 4.")
N(WV, "t", "y = 0.02 sin(30t − 4x) (SI). The wave speed is", 30 / 4, [4 / 30, 120, 0.02 * 30], "v = ω/k.", " m s⁻¹", 3)
