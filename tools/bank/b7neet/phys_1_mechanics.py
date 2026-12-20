# NEET Physics batch 7 — mechanics, properties of matter, heat, oscillations and waves (numericals).
# Every value is computed here; wrong options are typical slips. g = 10 m s⁻² unless stated.
sq, pi, sin, cos, rad = math.sqrt, math.pi, math.sin, math.cos, math.radians
UM, KIN, LM, WEP, ROT, GR = ("Units and Measurement", "Kinematics", "Laws of Motion", "Work, Energy and Power",
                             "System of Particles and Rotational Motion", "Gravitation")
MPF, TPM, TD, KT, OSC, WV = ("Mechanical Properties of Solids and Fluids", "Thermal Properties of Matter", "Thermodynamics",
                             "Kinetic Theory", "Oscillations", "Waves")

# Units & measurement
N(UM, "t", "The percentage error in the volume of a sphere when its radius is measured with 1.5% error is", 3 * 1.5, [1.5, 2 * 1.5, 1.5 ** 3], "V ∝ r³ → 3 × 1.5%.", "%", 2)
N(UM, "t", "A physical quantity P = a²b³/(c√d). Errors in a, b, c, d are 1%, 2%, 3%, 4%. Maximum % error in P is", 2 + 6 + 3 + 2, [1 + 2 + 3 + 4, 2 + 6 + 3 + 4, 2 + 6 - 3 - 2], "2(1) + 3(2) + 1(3) + ½(4) = 13%.", "%", 2)
N(UM, "t", "A Vernier calliper has 10 Vernier divisions equal to 9 main-scale divisions of 1 mm. Its least count is", 0.1, [0.9, 1, 0.01], "LC = 1 MSD − 1 VSD = 1 − 0.9 = 0.1 mm.", " mm", 1)
N(UM, "t", "The value of 1 J in a system where units of mass, length and time are 100 g, 10 cm and 0.1 s is", 1 / (0.1 * 0.1 ** 2 / 0.1 ** 2), [100, 0.1, 1000], "J = kg m² s⁻²; new unit = 0.1 kg × (0.1 m)² × (0.1 s)⁻² = 0.1 J → 1 J = 10 new units.", "", 2)
N(UM, "e", "Number of significant figures in 6.0200 × 10³ is", 5, [3, 4, 6], "All digits of the mantissa count, including trailing zeros after the decimal.", "", 1)

# Kinematics
N(KIN, "t", "A car moving at 72 km h⁻¹ is brought to rest in 4 s with uniform retardation. Distance covered is", 20 * 4 / 2, [20 * 4, 72 * 4 / 2, 5 * 4], "u = 20 m s⁻¹; s = (u/2)t = 40 m.", " m", 2)
N(KIN, "t", "A ball thrown vertically up returns to the thrower in 6 s. Its initial speed was", 10 * 3, [10 * 6, 10 * 3 / 2, 3], "Time to top = 3 s → u = gt = 30 m s⁻¹.", " m s⁻¹", 2)
N(KIN, "m", "A ball thrown up with 20 m s⁻¹ reaches a maximum height of", 400 / 20, [400 / 10, 20 / 10, 10], "H = u²/2g.", " m", 2)
N(KIN, "t", "A particle moves with v = 3t² − 2t (m s⁻¹). Displacement from t = 0 to t = 2 s is", 8 - 4, [12 - 4, 6, 10], "x = t³ − t² from 0 to 2 = 4 m.", " m", 2)
N(KIN, "t", "Two cars move in the same direction at 54 km h⁻¹ and 36 km h⁻¹. Relative speed of the faster with respect to the slower is", 5, [25, 18, 15], "15 − 10 = 5 m s⁻¹.", " m s⁻¹", 2)
N(KIN, "m", "A projectile is fired at 60° with speed 20 m s⁻¹. Its time of flight is", 2 * 20 * sin(rad(60)) / 10, [2 * 20 * cos(rad(60)) / 10, 20 * sin(rad(60)) / 10, 2 * 20 / 10], "T = 2u sin θ/g ≈ 3.46 s.", " s")
N(KIN, "m", "Horizontal range of a projectile at 30° with speed 40 m s⁻¹ is", 1600 * sin(rad(60)) / 10, [1600 * sin(rad(30)) / 10, 1600 / 10, 1600 * cos(rad(60)) / 10 * 2.5], "R = u² sin 2θ/g ≈ 139 m.", " m")
N(KIN, "t", "A stone is thrown horizontally at 15 m s⁻¹ from a 45 m high cliff. It lands at a horizontal distance of", 15 * 3, [15 * 9, 30, 15 * 4.5], "t = √(2h/g) = 3 s; x = 45 m.", " m", 2)
N(KIN, "m", "Angular speed of the minute hand of a clock is", 2 * pi / 3600, [2 * pi / 60, 2 * pi / 43200, pi / 3600], "One revolution in 3600 s.", " rad s⁻¹")
N(KIN, "t", "A particle moves in a circle of radius 2 m at 4 m s⁻¹. Centripetal acceleration is", 16 / 2, [4 / 2, 16, 32], "a = v²/r.", " m s⁻²", 2)
N(KIN, "t", "Rain falls vertically at 3 m s⁻¹ and a man walks at 4 m s⁻¹. Speed of rain relative to the man is", 5, [7, 1, 12], "√(3² + 4²).", " m s⁻¹", 1)

# Laws of motion
N(LM, "t", "A force of 10 N acts on a 2 kg body at rest for 3 s. Its final velocity is", 10 * 3 / 2, [10 / 2, 10 * 3, 10 * 3 * 2], "v = (F/m)t.", " m s⁻¹", 2)
N(LM, "t", "A 1 kg ball moving at 5 m s⁻¹ is caught and stopped in 0.1 s. Average force by the hands is", 5 / 0.1, [5, 0.5, 5 / 0.2], "F = Δp/Δt.", " N", 2)
N(LM, "t", "A man of mass 50 kg stands in a lift moving up with acceleration 2 m s⁻². Normal reaction on him is", 50 * 12, [50 * 10, 50 * 8, 50 * 2], "N = m(g + a).", " N", 3)
N(LM, "t", "A block of 5 kg rests on a horizontal surface (μs = 0.4). Minimum horizontal force needed to move it is", 0.4 * 50, [50, 0.4 * 5, 0.6 * 50], "f_max = μN.", " N", 2)
N(LM, "t", "Two masses 4 kg and 6 kg tied by a string over a frictionless pulley. Acceleration of the system is", (6 - 4) * 10 / 10, [10, (6 - 4) * 10 / 6, (6 + 4) * 10 / 2], "a = (m₂ − m₁)g/(m₁ + m₂).", " m s⁻²", 2)
N(LM, "t", "A bullet of 20 g fired at 400 m s⁻¹ from a gun of 4 kg. Recoil speed of gun is", 0.02 * 400 / 4, [400 / 4, 0.02 * 400, 4 * 400 / 0.02 / 1000], "Momentum conservation.", " m s⁻¹", 2)
N(LM, "t", "Safe speed on a road banked at 45° with radius 40 m (no friction) is", sq(40 * 10 * 1), [sq(40 * 10 / 2), 40, sq(40 * 10 * 2)], "v = √(rg tan θ).", " m s⁻¹")
N(LM, "t", "A 3 kg block on a smooth incline of 30° is held by a string parallel to the incline. Tension is", 3 * 10 * 0.5, [3 * 10, 3 * 10 * cos(rad(30)), 3 * 10 * 0.25], "T = mg sin θ.", " N", 2)
N(LM, "m", "Impulse given by a force F = 6t (N) from t = 0 to 2 s is", 3 * 4, [6 * 2 * 2 * 2, 6 * 4 / 4 * 3, 3 * 2], "∫ 6t dt = 3t².", " N s", 2)

# Work, energy, power
N(WEP, "m", "Work done to stretch a spring (k = 400 N m⁻¹) from 5 cm to 10 cm is", 0.5 * 400 * (0.01 - 0.0025), [0.5 * 400 * 0.05 ** 2, 0.5 * 400 * 0.01, 400 * 0.05 * 0.05], "½k(x₂² − x₁²) = 1.5 J.", " J", 2)
N(WEP, "t", "Kinetic energy of a body becomes four times. Its momentum becomes", 2, [4, 16, 1.414], "p ∝ √K.", " times", 1)
N(WEP, "m", "A motor lifts 200 kg through 10 m in 20 s. Its power is", 200 * 10 * 10 / 20, [200 * 10 / 20, 200 * 10 * 10, 200 * 10 * 10 / 20 / 1000], "P = mgh/t.", " W", 3)
N(WEP, "m", "A ball dropped from 20 m rebounds to 5 m. Fraction of energy lost is", 0.75, [0.25, 0.5, 0.8], "Energy ∝ height: 1 − 5/20.", "", 2)
N(WEP, "m", "Coefficient of restitution for the ball dropped from 20 m that rebounds to 5 m is", 0.5, [0.25, 0.75, 0.4], "e = √(h₂/h₁).", "", 1)
N(WEP, "t", "A 4 kg body moving at 3 m s⁻¹ collides with and sticks to a 2 kg body at rest. Their common velocity is", 12 / 6, [3, 1.5, 6], "Momentum conservation.", " m s⁻¹", 2)
N(WEP, "t", "A pendulum bob is released from a height of 0.8 m above its lowest point. Speed at the lowest point is", sq(2 * 10 * 0.8), [2 * 10 * 0.8, sq(10 * 0.8), 0.8], "v = √(2gh).", " m s⁻¹", 2)
N(WEP, "t", "Minimum speed at the lowest point for a stone on a string of length 1.6 m to complete a vertical circle is", sq(5 * 10 * 1.6), [sq(10 * 1.6), sq(2 * 10 * 1.6), sq(3 * 10 * 1.6)], "v = √(5gL).", " m s⁻¹", 2)
N(WEP, "t", "Potential energy of a body is U = 2x² − 8x (J). Position of stable equilibrium is", 2, [4, 0, 8], "dU/dx = 4x − 8 = 0.", " m", 1)

# Rotation
N(ROT, "t", "Moment of inertia of a ring of mass 2 kg and radius 0.5 m about a diameter is", 2 * 0.25 / 2, [2 * 0.25, 2 * 0.25 * 1.5, 2 * 0.25 / 4], "I = MR²/2.", " kg m²")
N(ROT, "t", "Moment of inertia of a disc of mass 4 kg, radius 0.2 m, about a tangent in its plane is", 4 * 0.04 * 5 / 4, [4 * 0.04 * 3 / 2, 4 * 0.04 / 4, 4 * 0.04 / 2], "I = MR²/4 + MR² = 5MR²/4.", " kg m²")
N(ROT, "t", "A wheel accelerates from rest at 2 rad s⁻². Its angular speed after 5 s is", 10, [2.5, 25, 5], "ω = αt.", " rad s⁻¹", 2)
N(ROT, "m", "A flywheel of MI 0.5 kg m² rotating at 20 rad s⁻¹ has rotational KE", 0.5 * 0.5 * 400, [0.5 * 400, 0.5 * 0.5 * 20, 0.5 * 20], "K = ½Iω².", " J", 3)
N(ROT, "t", "Torque needed to give a disc of MI 2 kg m² an angular acceleration of 3 rad s⁻² is", 6, [1.5, 0.67, 9], "τ = Iα.", " N m", 1)
N(ROT, "t", "A solid cylinder rolls without slipping at 4 m s⁻¹. Ratio of its rotational to total kinetic energy is", 1 / 3, [1 / 2, 2 / 3, 2 / 7], "Rotational: ¼mv²; total: ¾mv².", "", 3)
N(ROT, "m", "Centre of mass of two particles 2 kg at x = 0 and 3 kg at x = 5 m lies at", 15 / 5, [2.5, 2, 3.5], "x = Σmx/Σm.", " m", 2)
N(ROT, "t", "A skater spinning at 4 rev s⁻¹ pulls in her arms, reducing her MI to half. New angular speed is", 8, [2, 4, 16], "L = Iω conserved.", " rev s⁻¹", 1)
N(ROT, "t", "Radius of gyration of a uniform rod of length 3 m about a perpendicular axis through its centre is", 3 / sq(12), [3 / sq(3), 3 / 2, 3 / 12], "k = L/√12.", " m")

# Gravitation
N(GR, "t", "Acceleration due to gravity at a depth equal to half the Earth's radius (g = 9.8) is", 9.8 / 2, [9.8 / 4, 9.8, 9.8 * 3 / 4], "g_d = g(1 − d/R).", " m s⁻²", 2)
N(GR, "t", "Weight of a body on Earth is 72 N. Its weight at a height equal to half the Earth's radius is", 72 / (1.5 ** 2), [72 / 2, 72 / 4, 72 * 1.5], "g ∝ 1/(R + h)².", " N", 2)
N(GR, "t", "Escape velocity from Earth is 11.2 km s⁻¹. From a planet with same density and twice the radius, it is", 22.4, [11.2, 5.6, 44.8], "v_e ∝ R√ρ.", " km s⁻¹", 3)
N(GR, "t", "Time period of a satellite orbiting close to Earth's surface (R = 6.4 × 10⁶ m, g = 10) is about", 2 * pi * sq(6.4e6 / 10) / 60, [2 * pi * sq(6.4e6 / 10) / 3600, sq(6.4e6 / 10) / 60, 24 * 60 / 60], "T = 2π√(R/g) ≈ 84 min.", " min", 2)
N(GR, "m", "Gravitational force between two 10 kg masses 1 m apart (G = 6.67 × 10⁻¹¹) is", 6.67e-11 * 100, [6.67e-11 * 10, 6.67e-11 * 20, 6.67e-11], "F = Gm₁m₂/r².", " N")
N(GR, "m", "Two planets have orbital radii in ratio 1 : 4. Ratio of their time periods is", 1 / 8, [1 / 4, 1 / 16, 1 / 2], "T ∝ r^{3/2}.", "", 3)
N(GR, "t", "Gravitational potential energy of a 1 kg body on Earth's surface (gR = 6.4 × 10⁷ J kg⁻¹) is", -6.4e7, [6.4e7, -3.2e7, -1.28e8], "U = −GMm/R = −mgR.", " J", 2)

# Fluids & solids
N(MPF, "m", "Pressure due to a 10 m column of water (ρ = 1000 kg m⁻³) is", 1000 * 10 * 10, [1000 * 10, 10 * 10, 1000 * 1000], "P = hρg.", " Pa", 2)
N(MPF, "t", "In a hydraulic lift, pistons have areas 0.01 m² and 0.5 m². A force of 100 N on the small piston can lift a load of", 100 * 50, [100 / 50, 100 * 5, 100], "F₂ = F₁A₂/A₁.", " N", 2)
N(MPF, "t", "Stress in a wire of cross-section 2 mm² carrying a load of 40 N is", 40 / 2e-6, [40 / 2e-3, 40 * 2e-6, 40 / 2], "σ = F/A.", " N m⁻²", 2)
N(MPF, "e", "Strain in a 2 m wire stretched by 1 mm is", 1e-3 / 2, [1e-3, 2 / 1e-3, 1e-3 * 2], "Strain = ΔL/L.", "", 2)
N(MPF, "t", "Water flows at 5 m s⁻¹ through a pipe of radius 2 cm. Its speed where the radius is 1 cm is", 20, [10, 2.5, 5], "A₁v₁ = A₂v₂, A ∝ r².", " m s⁻¹", 2)
N(MPF, "t", "Velocity of efflux from a hole 5 m below the water surface in a tank is", 10, [5, sq(50), 100], "v = √(2gh).", " m s⁻¹", 2)
N(MPF, "t", "Surface energy needed to blow a soap bubble of radius 1 cm (T = 0.03 N m⁻¹) is", 2 * 4 * pi * 1e-4 * 0.03, [4 * pi * 1e-4 * 0.03, 8 * pi * 1e-2 * 0.03, 4 * pi * 1e-4 * 0.03 / 2], "Two surfaces: W = T × 2 × 4πr².", " J")
N(MPF, "m", "Excess pressure inside a water drop of radius 0.5 mm (T = 0.07 N m⁻¹) is", 2 * 0.07 / 0.5e-3, [4 * 0.07 / 0.5e-3, 0.07 / 0.5e-3, 2 * 0.07 / 0.5e-2], "ΔP = 2T/r for a drop.", " Pa", 2)
N(MPF, "t", "Terminal velocity of a 2 mm-radius ball is 6 cm s⁻¹. That of a 4 mm-radius ball of the same material in the same fluid is", 24, [12, 6, 48], "v ∝ r².", " cm s⁻¹", 2)

# Heat & thermodynamics
N(TPM, "m", "Temperature at which Celsius and Fahrenheit readings are equal is", -40, [40, 0, -32], "F = 9C/5 + 32 = C → C = −40.", "", 2)
N(TPM, "m", "A 100 °C reading on the Celsius scale corresponds on the Kelvin scale to", 373.15, [100, 273.15, 212], "K = °C + 273.15.", " K", 5)
N(TPM, "t", "Heat needed to raise 2 kg of water from 20 °C to 70 °C (c = 4200 J kg⁻¹ K⁻¹) is", 2 * 4200 * 50, [4200 * 50, 2 * 4200 * 70, 2 * 4200 * 20], "Q = mcΔT.", " J", 2)
N(TPM, "t", "A brass rod 2 m long (α = 2 × 10⁻⁵ K⁻¹) is heated by 50 K. Change in length is", 2 * 2e-5 * 50 * 1000, [2e-5 * 50 * 1000, 2 * 2e-5 * 50, 2 * 3 * 2e-5 * 50 * 1000], "ΔL = LαΔT = 2 mm.", " mm", 2)
N(TPM, "t", "Coefficient of volume expansion of a solid with α = 1.2 × 10⁻⁵ K⁻¹ is", 3 * 1.2e-5, [1.2e-5, 2 * 1.2e-5, 1.2e-5 ** 3], "γ = 3α.", " K⁻¹")
N(TPM, "t", "10 g of ice at 0 °C is mixed with 10 g of water at 80 °C (L = 80 cal g⁻¹). Final temperature is", 0, [40, 20, 10], "Heat from water = 800 cal = heat to melt ice exactly; final at 0 °C.", " °C", 1)
N(TPM, "t", "Wien's law: a body has peak emission at 500 nm. Its temperature (b = 2.9 × 10⁻³ m K) is", 2.9e-3 / 500e-9, [2.9e-3 * 500e-9, 500e-9 / 2.9e-3, 2.9e-3 / 500e-6], "T = b/λ_m.", " K")
N(TD, "m", "Efficiency of a Carnot engine working between 400 K and 300 K is", 25, [75, 33.3, 133], "η = 1 − T₂/T₁.", "%", 2)
N(TD, "t", "In an isobaric process at 2 × 10⁵ Pa, a gas expands from 1 L to 3 L. Work done by the gas is", 2e5 * 2e-3, [2e5 * 3e-3, 2e5 * 2, 2e5 * 1e-3], "W = PΔV.", " J", 2)
N(TD, "t", "A gas absorbs 500 J of heat and does 200 J of work. Change in internal energy is", 300, [700, -300, 200], "ΔU = Q − W.", " J", 2)
N(TD, "m", "COP of a refrigerator working between −23 °C and 27 °C is", 250 / 50, [300 / 50, 50 / 250, 23 / 50], "β = T₂/(T₁ − T₂).", "", 2)
N(KT, "m", "RMS speed of a gas is 300 m s⁻¹ at 27 °C. At 327 °C it is", 300 * sq(2), [600, 300, 150], "v ∝ √T: 600/300 K ratio 2.", " m s⁻¹")
N(KT, "t", "Average kinetic energy of a gas molecule at 300 K (k = 1.38 × 10⁻²³ J K⁻¹) is", 1.5 * 1.38e-23 * 300, [1.38e-23 * 300, 0.5 * 1.38e-23 * 300, 3 * 1.38e-23 * 300], "E = (3/2)kT.", " J")
N(KT, "e", "Ratio Cp/Cv for a diatomic gas (rigid rotor) is", 1.4, [1.67, 1.33, 1.5], "Cv = 5R/2, Cp = 7R/2.", "", 2)
N(KT, "m", "Degrees of freedom of a non-linear triatomic molecule (no vibration) is", 6, [3, 5, 7], "3 translational + 3 rotational.", "", 1)
N(KT, "t", "A gas at 2 atm and 27 °C is heated at constant volume to 327 °C. New pressure is", 4, [2, 24.2, 1], "P ∝ T (in K): 600/300.", " atm", 1)

# Oscillations & waves
N(OSC, "m", "Time period of a simple pendulum of length 1 m (g = π² m s⁻²) is", 2, [1, 4, pi], "T = 2π√(L/g) = 2 s.", " s", 1)
N(OSC, "m", "A spring of k = 100 N m⁻¹ with a 1 kg mass. Its oscillation frequency is", sq(100) / (2 * pi), [sq(100), 2 * pi * sq(100), 100 / (2 * pi)], "f = (1/2π)√(k/m).", " Hz")
N(OSC, "t", "Maximum speed of a particle in SHM with amplitude 5 cm and period 2 s is", 2 * pi / 2 * 5, [5 / 2, 2 * pi * 5, pi * 5 / 2], "v_max = Aω.", " cm s⁻¹")
N(OSC, "t", "Maximum acceleration of a particle in SHM with amplitude 2 cm and angular frequency 10 rad s⁻¹ is", 0.02 * 100, [0.02 * 10, 2 * 100, 0.02 * 1000], "a_max = Aω².", " m s⁻²", 2)
N(OSC, "t", "A spring is cut into two equal halves. Spring constant of each half becomes", 2, [0.5, 4, 1], "k ∝ 1/length.", " times", 1)
N(OSC, "t", "Total energy of a particle (m = 0.1 kg) in SHM with amplitude 0.1 m and ω = 10 rad s⁻¹ is", 0.5 * 0.1 * 100 * 0.01, [0.1 * 100 * 0.01, 0.5 * 0.1 * 10 * 0.01, 0.5 * 0.1 * 100 * 0.1], "E = ½mω²A².", " J", 2)
N(WV, "m", "Speed of a wave of frequency 500 Hz and wavelength 0.66 m is", 330, [500 / 0.66, 0.66 / 500, 660], "v = fλ.", " m s⁻¹", 3)
N(WV, "m", "Fundamental frequency of an open pipe of length 50 cm (v = 340 m s⁻¹) is", 340, [170, 680, 85], "f = v/2L.", " Hz", 3)
N(WV, "t", "Third harmonic of a closed pipe has frequency 300 Hz. Its fundamental frequency is", 100, [150, 300 / 5, 900], "Closed pipe: f₃ = 3f₁.", " Hz", 3)
N(WV, "t", "A string fixed at both ends vibrates in 3 loops at 240 Hz. Its fundamental frequency is", 80, [240, 120, 720], "fₙ = n f₁.", " Hz", 2)
N(WV, "t", "Tension in a string is made four times. Speed of transverse waves becomes", 2, [4, 16, 0.5], "v ∝ √T.", " times", 1)
N(WV, "m", "Two sources of 256 Hz and 260 Hz produce beats. Beat frequency is", 4, [2, 516, 8], "|f₁ − f₂|.", " Hz", 1)
N(WV, "t", "An observer moves towards a stationary 400 Hz source at 34 m s⁻¹ (v = 340 m s⁻¹). Apparent frequency is", 400 * (340 + 34) / 340, [400 * 340 / (340 - 34), 400 * (340 - 34) / 340, 400], "f' = f(v + v₀)/v.", " Hz", 3)
N(WV, "t", "Speed of sound in a gas at 27 °C is 330 m s⁻¹. At 127 °C it is", 330 * sq(400 / 300), [330 * 400 / 300, 330, 330 * 127 / 27], "v ∝ √T.", " m s⁻¹")
