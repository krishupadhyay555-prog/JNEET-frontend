"""Batch 6 — JEE Main Physics (19 Dec 2026). Original numericals; every answer computed below, wrong
options from classic mistakes. Rows go through add() which checks all of them at once."""
import math
from qlib import mcq
from b6_chem_neet import f

g, k_e, e_, me, h, c_, mu0, eps0, G = 9.8, 9e9, 1.6e-19, 9.1e-31, 6.626e-34, 3e8, 4 * math.pi * 1e-7, 8.85e-12, 6.67e-11
P = []


def add(rows, exam="JEE"):
    errs = []
    for ch, d, q, c, w, e in rows:
        try:
            mcq(exam, "Physics", ch, "tough", d, q, c, w, e)
        except AssertionError as x:
            errs.append(str(x)[:160])
    assert not errs, "\n".join(errs)


def num(ch, d, q, val, wrong, e, unit="", n=3):
    P.append((ch, d, q, f"{f(val, n)}{unit}", [f"{f(w, n)}{unit}" for w in wrong], e))


UM, KIN, LM, WEP, ROT, GR = "Units and Measurement", "Kinematics", "Laws of Motion", "Work, Energy and Power", "System of Particles and Rotational Motion", "Gravitation"
MPF, TPM, TD, KT, OSC, WV = "Mechanical Properties of Solids and Fluids", "Thermal Properties of Matter", "Thermodynamics", "Kinetic Theory", "Oscillations", "Waves"
ES, CE, MCM, MM, EMI, AC, EMW = "Electrostatics", "Current Electricity", "Moving Charges and Magnetism", "Magnetism and Matter", "Electromagnetic Induction", "Alternating Current", "Electromagnetic Waves"
RO, WO, DN, AT, NU, SE, EX = "Ray Optics and Optical Instruments", "Wave Optics", "Dual Nature of Radiation and Matter", "Atoms", "Nuclei", "Semiconductor Electronics", "Experimental Skills"

# ── Units & measurement ──
num(UM, "tough", "The percentage error in measuring mass is 2% and in speed is 3%. The maximum percentage error in kinetic energy is",
    2 + 2 * 3, [2 + 3, 2 * 3, 2 * 2 + 3], "K = ½mv² → ΔK/K = Δm/m + 2Δv/v = 2 + 6 = 8%.", "%", 2)
P.append((UM, "tough", "The dimensional formula of the Planck constant is the same as that of", "angular momentum", ["energy", "linear momentum", "power"], "h = E/ν → [ML²T⁻¹], same as L = mvr."))
P.append((UM, "tough", "If force F, length L and time T are taken as fundamental units, the dimensions of mass are", "[F L⁻¹ T²]", ["[F L T⁻²]", "[F L⁻¹ T⁻²]", "[F² L T]"], "F = ma → m = F/a = F T²/L."))
P.append((UM, "tough", "The quantity 1/√(μ₀ε₀) has the dimensions of", "velocity", ["acceleration", "force", "resistance"], "It equals the speed of light c."))
num(UM, "tough", "A screw gauge has pitch 0.5 mm and 50 circular divisions. Its least count is", 0.5 / 50, [0.5 / 100, 0.5 * 50 / 1000, 0.1], "LC = pitch/divisions = 0.01 mm.", " mm", 2)

# ── Kinematics ──
u, th = 20, 30
num(KIN, "tough", "A ball is projected at 20 m s⁻¹ at 30° above horizontal (g = 10 m s⁻²). Its maximum height is", (u * math.sin(math.radians(th))) ** 2 / 20,
    [u ** 2 / 20, (u * math.cos(math.radians(th))) ** 2 / 20, (u * math.sin(math.radians(th))) ** 2 / 10], "H = u² sin²θ/2g = 100/20 = 5 m.", " m", 2)
num(KIN, "tough", "Range of a projectile at 15° is 50 m. Its range when projected at 45° with the same speed is", 100, [50, 70.7, 25], "R ∝ sin 2θ: sin 30° = ½ → max range = 100 m.", " m", 3)
num(KIN, "tough", "A body starting from rest covers 20 m in the 4th second of uniform acceleration. Its acceleration is", 20 / 3.5, [5, 2.5, 10], "sₙ = a(2n − 1)/2 → 20 = 3.5a → a = 5.71 m s⁻².", " m s⁻²")
num(KIN, "tough", "A boat crosses a 100 m wide river in minimum time. Speed of boat in still water 5 m s⁻¹, river flows at 3 m s⁻¹. The drift is",
    3 * 100 / 5, [100, 3 * 100 / 4, 0], "t = 100/5 = 20 s; drift = 3 × 20 = 60 m.", " m", 2)
num(KIN, "tough", "A stone dropped from a tower travels 25 m in the last second (g = 10 m s⁻²). Height of the tower is", 0.5 * 10 * 3 ** 2,
    [25, 0.5 * 10 * 2.5 ** 2, 0.5 * 10 * 4 ** 2], "10(2n − 1)/2 = 25 → n = 3 s; h = ½g t² = 45 m.", " m", 2)
P.append((KIN, "tough", "Position x = 4t² − t³ (m). The velocity when acceleration is zero is", "16/3 m s⁻¹", ["4 m s⁻¹", "8 m s⁻¹", "0"], "a = 8 − 6t = 0 → t = 4/3 s; v = 8t − 3t² = 32/3 − 16/3 = 16/3."))

# ── Laws of motion ──
num(LM, "tough", "Blocks of 2 kg and 3 kg on a smooth table are pushed by 20 N applied on the 2 kg block. Contact force between them is", 3 * 20 / 5,
    [2 * 20 / 5, 20, 20 / 5], "a = 20/5 = 4 m s⁻²; F on 3 kg = 3 × 4 = 12 N.", " N", 2)
num(LM, "tough", "In an Atwood machine with masses 3 kg and 5 kg (g = 10 m s⁻²), the tension in the string is", 2 * 3 * 5 * 10 / 8,
    [5 * 10, 3 * 10, (5 - 3) * 10 / 8 * 5], "T = 2m₁m₂g/(m₁ + m₂) = 300/8 = 37.5 N.", " N")
num(LM, "tough", "A block slides down a 37° incline with μ = 0.5 (g = 10 m s⁻², sin 37° = 0.6). Its acceleration is", 10 * (0.6 - 0.5 * 0.8),
    [10 * 0.6, 10 * (0.6 + 0.5 * 0.8), 10 * (0.8 - 0.5 * 0.6)], "a = g(sin θ − μ cos θ) = 10(0.6 − 0.4) = 2 m s⁻².", " m s⁻²", 2)
num(LM, "tough", "Maximum speed of a car on a level circular road of radius 50 m with μ = 0.2 (g = 10 m s⁻²) is", math.sqrt(0.2 * 10 * 50),
    [0.2 * 10 * 50, math.sqrt(10 * 50), math.sqrt(0.2 * 50)], "v = √(μrg) = 10 m s⁻¹.", " m s⁻¹", 2)
num(LM, "tough", "A 60 kg person stands in a lift accelerating downward at 2 m s⁻² (g = 10). The scale reads", 60 * 8, [600, 60 * 12, 60 * 2],
    "N = m(g − a) = 480 N.", " N", 2)
num(LM, "tough", "A 0.5 kg ball hits a wall at 10 m s⁻¹ normally and rebounds at 8 m s⁻¹ in 0.1 s. Average force is", 0.5 * 18 / 0.1,
    [0.5 * 2 / 0.1, 0.5 * 10 / 0.1, 0.5 * 18], "F = Δp/Δt = 0.5 × 18/0.1 = 90 N.", " N", 2)

# ── Work, energy, power ──
num(WEP, "tough", "A 2 kg block on a spring (k = 200 N m⁻¹) is released from compression 0.1 m on a smooth surface. Its maximum speed is",
    0.1 * math.sqrt(200 / 2), [2, math.sqrt(200 / 2), 0.5], "½kx² = ½mv² → v = x√(k/m) = 1 m s⁻¹.", " m s⁻¹", 2)
num(WEP, "tough", "A pump lifts 600 kg of water per minute through 20 m (g = 10). Its power is", 600 * 10 * 20 / 60,
    [600 * 10 * 20, 600 * 20 / 60, 600 * 10 * 20 / 3600], "P = mgh/t = 120000/60 = 2000 W.", " W", 3)
num(WEP, "tough", "A 1 kg ball moving at 6 m s⁻¹ collides elastically head-on with a stationary 2 kg ball. Velocity of the 2 kg ball after collision is",
    2 * 1 * 6 / 3, [6, 3, 6 / 3], "v₂ = 2m₁u₁/(m₁ + m₂) = 12/3 = 4 m s⁻¹.", " m s⁻¹", 2)
num(WEP, "tough", "In a perfectly inelastic collision, a 2 kg block at 6 m s⁻¹ sticks to a 4 kg block at rest. Kinetic energy lost is",
    0.5 * 2 * 36 - 0.5 * 6 * 2 ** 2, [0.5 * 2 * 36, 0.5 * 6 * 4, 0], "Final v = 12/6 = 2; KE: 36 → 12 J; loss 24 J.", " J", 2)
num(WEP, "tough", "Force F = (3x² − 2x) N acts on a body along x. Work done from x = 1 m to x = 2 m is", (8 - 4) - (1 - 1),
    [3 * 4 - 2 * 2, 2, 6], "W = [x³ − x²]₁² = (8 − 4) − (1 − 1) = 4 J.", " J", 2)
P.append((WEP, "tough", "A body is moved along a closed path in a conservative field. The net work done by the field is", "zero", ["positive", "negative", "equal to change in KE always positive"], "Conservative force: work is path-independent."))

# ── Rotation ──
num(ROT, "tough", "A solid sphere rolls without slipping down an incline of height 7 m (g = 10). Its speed at the bottom is", math.sqrt(10 / 7 * 10 * 7),
    [math.sqrt(2 * 10 * 7), math.sqrt(10 * 7), math.sqrt(4 / 3 * 10 * 7)], "v = √(2gh/(1 + 2/5)) = √(10gh/7) = 10 m s⁻¹.", " m s⁻¹", 2)
num(ROT, "tough", "Moment of inertia of a uniform rod (mass 3 kg, length 2 m) about an axis through one end perpendicular to it is", 3 * 4 / 3,
    [3 * 4 / 12, 3 * 4, 3 * 4 / 2], "I = ML²/3 = 4 kg m².", " kg m²", 2)
num(ROT, "tough", "A disc of MI 2 kg m² rotating at 10 rad s⁻¹ is joined coaxially by another disc of MI 3 kg m² at rest. Final angular speed is",
    2 * 10 / 5, [10, 2 * 10 / 3, 5], "L conserved: 20 = 5ω → ω = 4 rad s⁻¹.", " rad s⁻¹", 2)
num(ROT, "tough", "A torque of 20 N m acts on a wheel of MI 4 kg m² starting from rest. Angle turned in 4 s is", 0.5 * 5 * 16,
    [5 * 4, 5 * 16, 0.5 * 5 * 4], "α = 5 rad s⁻²; θ = ½αt² = 40 rad.", " rad", 2)
num(ROT, "tough", "Fraction of kinetic energy that is rotational for a rolling ring is", 0.5, [0.4, 2 / 7, 1 / 3], "Ring: I = MR², rotational KE = translational KE → ½.", "", 2)
num(ROT, "tough", "Centre of mass of masses 1 kg at (0,0), 2 kg at (3,0) and 3 kg at (0,6) has y-coordinate", 18 / 6, [6, 2, 1], "y = (3 × 6)/6 = 3 m.", " m", 2)

# ── Gravitation ──
num(GR, "tough", "Height above Earth's surface where g becomes g/4 (R = 6400 km) is", 6400, [3200, 12800, 6400 * 3], "g/4 → (R + h) = 2R → h = R.", " km", 3)
num(GR, "tough", "Escape speed from a planet of mass 4M_E and radius 2R_E is (v_E = 11.2 km s⁻¹)", 11.2 * math.sqrt(2),
    [11.2 * 2, 11.2, 11.2 / math.sqrt(2)], "v ∝ √(M/R) = √2.", " km s⁻¹")
num(GR, "tough", "A satellite's orbital radius is made 4 times. Its time period becomes", 8, [4, 2, 16], "T ∝ r^{3/2} → 4^{1.5} = 8 times.", " times", 2)
num(GR, "tough", "Energy needed to move a 100 kg satellite from Earth's surface to an orbit of radius 2R (g = 9.8 m s⁻², R = 6.4 × 10⁶ m) is",
    100 * 9.8 * 6.4e6 * 3 / 4 / 1e9, [100 * 9.8 * 6.4e6 / 2 / 1e9, 100 * 9.8 * 6.4e6 / 1e9, 100 * 9.8 * 6.4e6 / 4 / 1e9],
    "E = GMm/R − GMm/(4R) = ¾ mgR ≈ 4.70 × 10⁹ J (g = 9.8).", " × 10⁹ J")
P.append((GR, "tough", "If Earth suddenly stops rotating, g at the equator", "increases", ["decreases", "becomes zero", "remains unchanged"], "g' = g − ω²R at equator; with ω = 0, g' = g."))

# ── Fluids, solids ──
num(MPF, "tough", "A wire of length 2 m and area 1 mm² stretches 1 mm under 100 N. Young's modulus is", 100 * 2 / (1e-6 * 1e-3) / 1e11,
    [100 / (1e-6 * 1e-3) / 1e11, 100 * 2 / (1e-6) / 1e11, 100 * 1 / (1e-6 * 2e-3) / 1e11], "Y = FL/(AΔL) = 2 × 10¹¹ N m⁻².", " × 10¹¹ N m⁻²", 2)
num(MPF, "tough", "Water flows through a pipe of area 4 cm² at 2 m s⁻¹ into a narrower section of 1 cm². Speed in the narrow section is", 8, [0.5, 4, 16],
    "A₁v₁ = A₂v₂ → v₂ = 8 m s⁻¹.", " m s⁻¹", 2)
num(MPF, "tough", "Terminal velocity of a steel ball of radius 2 mm is 0.4 m s⁻¹. Terminal velocity of a 1 mm ball of the same material in the same liquid is",
    0.4 / 4, [0.2, 0.8, 1.6], "v ∝ r².", " m s⁻¹")
num(MPF, "tough", "Excess pressure inside a soap bubble of radius 1 cm (T = 0.03 N m⁻¹) is", 4 * 0.03 / 0.01, [2 * 0.03 / 0.01, 0.03 / 0.01, 8 * 0.03 / 0.01],
    "ΔP = 4T/r = 12 Pa (two surfaces).", " Pa", 2)
num(MPF, "tough", "Rise of water in a capillary of radius 0.1 mm (T = 0.07 N m⁻¹, contact angle 0, g = 10) is", 2 * 0.07 / (1e-4 * 1000 * 10) * 100,
    [0.07 / (1e-4 * 1000 * 10) * 100, 4 * 0.07 / (1e-4 * 1000 * 10) * 100, 2 * 0.07 / (1e-3 * 1000 * 10) * 100], "h = 2T/(rρg) = 0.14 m = 14 cm.", " cm", 2)
num(MPF, "tough", "A block floats with 3/5 of its volume submerged in water. Its density is", 600, [400, 1000, 1667], "ρ = (3/5) × 1000 kg m⁻³.", " kg m⁻³", 3)

# ── Thermal & thermo & KTG ──
num(TPM, "tough", "Heat to convert 10 g ice at 0 °C into water at 50 °C (L = 336 J g⁻¹, c = 4.2 J g⁻¹ °C⁻¹) is", 10 * 336 + 10 * 4.2 * 50,
    [10 * 336, 10 * 4.2 * 50, 10 * 336 - 10 * 4.2 * 50], "3360 + 2100 = 5460 J.", " J", 3)
num(TPM, "tough", "A metal rod of length 1 m (α = 2 × 10⁻⁵ K⁻¹) is heated by 100 K. Increase in length is", 1 * 2e-5 * 100 * 1000,
    [1 * 2e-5 * 1000, 2 * 2e-5 * 100 * 1000, 3 * 2e-5 * 100 * 1000], "ΔL = LαΔT = 2 mm.", " mm", 2)
num(TPM, "tough", "Two bodies at 727 °C and 327 °C radiate as black bodies. Ratio of their emitted power per unit area is",
    (1000 / 600) ** 4, [1000 / 600, (727 / 327) ** 4, (1000 / 600) ** 2], "P ∝ T⁴: (1000/600)⁴ ≈ 7.72.", "")
num(TD, "tough", "A Carnot engine works between 500 K and 300 K. If it absorbs 1000 J, work done is", 1000 * (1 - 300 / 500), [1000 * 300 / 500, 1000, 1000 * (1 - 500 / 800)],
    "η = 1 − T₂/T₁ = 0.4 → W = 400 J.", " J", 3)
num(TD, "tough", "A refrigerator works between 27 °C (room) and −3 °C. Its maximum coefficient of performance is", 270 / 30, [30 / 270, 300 / 30, 27 / 30],
    "β = T₂/(T₁ − T₂) = 270/30 = 9.", "", 2)
num(TD, "tough", "Monatomic gas (γ = 5/3) is compressed adiabatically to 1/8 of its volume. Its temperature becomes how many times?", 8 ** (2 / 3), [8, 2, 8 ** (5 / 3)],
    "TV^{γ−1} = const → T₂/T₁ = 8^{2/3} = 4.", " times", 2)
num(TD, "tough", "Heat given to 2 mol of a diatomic ideal gas at constant volume to raise its temperature by 10 K is (R = 8.3)", 2 * 2.5 * 8.3 * 10,
    [2 * 3.5 * 8.3 * 10, 2 * 1.5 * 8.3 * 10, 2.5 * 8.3 * 10], "Q = nC_vΔT = 2 × (5R/2) × 10 = 415 J.", " J", 3)
num(KT, "tough", "RMS speed of oxygen molecules at 300 K is about (R = 8.3, M = 0.032 kg mol⁻¹)", math.sqrt(3 * 8.3 * 300 / 0.032),
    [math.sqrt(8.3 * 300 / 0.032), math.sqrt(2 * 8.3 * 300 / 0.032), math.sqrt(3 * 8.3 * 300 / 0.016)], "v = √(3RT/M) ≈ 483 m s⁻¹.", " m s⁻¹")
num(KT, "tough", "Temperature at which rms speed of a gas is double its value at 27 °C is", 1200 - 273, [54, 327, 1200], "v ∝ √T → T = 4 × 300 = 1200 K = 927 °C.", " °C", 3)
num(KT, "tough", "γ for a mixture of 1 mol monatomic and 1 mol diatomic ideal gas is", (2.5 + 3.5) / (1.5 + 2.5), [5 / 3, 1.4, 1.53],
    "C_p/C_v = (5/2 + 7/2)R/(3/2 + 5/2)R = 6/4 = 1.5.", "", 3)

# ── Oscillations & waves ──
num(OSC, "tough", "A mass on a spring has period 2 s. If the mass is made four times, the period becomes", 4, [2, 8, 1], "T ∝ √m.", " s", 2)
num(OSC, "tough", "In SHM with amplitude 10 cm, the speed is half its maximum at displacement", 10 * math.sqrt(3) / 2, [5, 10 / math.sqrt(2), 7.5],
    "v = ω√(A² − x²) = ωA/2 → x = (√3/2)A ≈ 8.66 cm.", " cm")
num(OSC, "tough", "A simple pendulum has period 2 s on Earth. Its period on a planet where g is one-fourth is", 4, [1, 8, 2], "T ∝ 1/√g.", " s", 2)
num(OSC, "tough", "Two springs of constant 100 N m⁻¹ each are connected in series to a 1 kg mass. Time period is", 2 * math.pi * math.sqrt(1 / 50),
    [2 * math.pi * math.sqrt(1 / 200), 2 * math.pi * math.sqrt(1 / 100), 2 * math.pi * math.sqrt(1 / 25)], "k_eff = 50 N m⁻¹ → T = 2π√(1/50) ≈ 0.889 s.", " s")
num(WV, "tough", "A string of length 1 m and linear density 0.01 kg m⁻¹ is under 100 N tension. Fundamental frequency is", math.sqrt(100 / 0.01) / 2,
    [math.sqrt(100 / 0.01), math.sqrt(100 / 0.01) / 4, math.sqrt(100 * 0.01) / 2], "v = √(T/μ) = 100 m s⁻¹; f = v/2L = 50 Hz.", " Hz", 2)
num(WV, "tough", "An organ pipe closed at one end has length 33 cm (v = 330 m s⁻¹). Its fundamental frequency is", 330 / (4 * 0.33),
    [330 / (2 * 0.33), 330 / 0.33, 3 * 330 / (4 * 0.33)], "f = v/4L = 250 Hz.", " Hz", 3)
num(WV, "tough", "A source of 500 Hz moves towards a stationary observer at 30 m s⁻¹ (v = 330 m s⁻¹). Observed frequency is", 500 * 330 / 300,
    [500 * 300 / 330, 500 * 360 / 330, 500], "f' = f v/(v − v_s) = 550 Hz.", " Hz", 3)
num(WV, "tough", "Two tuning forks give 4 beats s⁻¹. One has 256 Hz; loading the other with wax reduces beats. Frequency of the other is", 260, [252, 256, 264],
    "Loading lowers frequency; beats reduce only if it was above: 260 Hz.", " Hz", 3)

# ── Electrostatics ──
num(ES, "tough", "Two charges 2 μC and −8 μC are 30 cm apart. The electric field is zero at a point from the 2 μC charge, on the far side, at distance",
    0.3, [0.1, 0.15, 0.6], "k(2)/x² = k(8)/(x + 0.3)² → x + 0.3 = 2x → x = 0.3 m.", " m", 2)
num(ES, "tough", "Capacitors 2 μF and 3 μF in series are connected to 100 V. Charge on each is", 1.2 * 100, [500, 200, 300],
    "C = 6/5 = 1.2 μF; Q = 120 μC.", " μC", 3)
num(ES, "tough", "Energy stored in a 10 μF capacitor charged to 200 V is", 0.5 * 10e-6 * 200 ** 2, [10e-6 * 200 ** 2, 0.5 * 10e-6 * 200, 0.25 * 10e-6 * 200 ** 2],
    "U = ½CV² = 0.2 J.", " J", 2)
num(ES, "tough", "Work done in moving 2 μC from infinity to a point 0.3 m from a 3 μC charge is", 9e9 * 3e-6 * 2e-6 / 0.3,
    [9e9 * 3e-6 * 2e-6 / 0.09, 9e9 * 3e-6 / 0.3 / 1e6, 9e9 * 3e-6 * 2e-6 * 0.3], "W = kQq/r = 0.18 J.", " J")
num(ES, "tough", "A charge 4 μC is at the centre of a cube. Electric flux through one face is", 4e-6 / (6 * 8.85e-12) / 1e4, [4e-6 / 8.85e-12 / 1e4, 4e-6 / (4 * 8.85e-12) / 1e4, 4e-6 / (8 * 8.85e-12) / 1e4],
    "Φ = q/6ε₀ ≈ 7.53 × 10⁴ N m² C⁻¹.", " × 10⁴ N m² C⁻¹")
num(ES, "tough", "A parallel-plate capacitor of 10 pF is filled with a dielectric of K = 5 between half the gap (slab thickness d/2). New capacitance is",
    10 * 2 * 5 / (5 + 1), [50, 30, 10 * 5 / 2], "Series of 2C and 2KC: C' = 2KC/(K + 1) = 100/6 ≈ 16.7 pF.", " pF")
P.append((ES, "tough", "Inside a uniformly charged conducting spherical shell, the electric field is", "zero everywhere", ["uniform and non-zero", "maximum at centre", "inversely proportional to r²"], "Gauss's law with no enclosed charge."))

# ── Current electricity ──
num(CE, "tough", "A battery of emf 12 V and internal resistance 1 Ω gives current to 5 Ω. Terminal voltage is", 12 * 5 / 6, [12, 2, 11], "I = 2 A; V = 2 × 5 = 10 V.", " V", 2)
num(CE, "tough", "A wire of resistance 16 Ω is stretched to double its length. New resistance is", 64, [32, 16, 8], "R ∝ L² at constant volume.", " Ω", 2)
num(CE, "tough", "In a balanced meter bridge with 4 Ω in the left gap, the null point is at 40 cm. Resistance in the right gap is", 4 * 60 / 40,
    [4 * 40 / 60, 4, 4 * 100 / 40], "R/S = l/(100 − l) → S = 4 × 60/40 = 6 Ω.", " Ω", 2)
num(CE, "tough", "Three 6 Ω resistors: two in parallel, then in series with the third. Equivalent resistance is", 3 + 6, [18, 2, 4], "3 + 6 = 9 Ω.", " Ω", 2)
num(CE, "tough", "Drift velocity of electrons in a copper wire of area 1 mm² carrying 1.6 A (n = 8 × 10²⁸ m⁻³) is", 1.6 / (8e28 * 1.6e-19 * 1e-6) * 1e4,
    [1.6 / (8e28 * 1e-6) * 1e4 / 1e19, 1.6 / (8e28 * 1.6e-19 * 1e-3) * 1e4, 1.6 / (8e28 * 1.6e-19 * 1e-6) * 1e5], "v = I/(nAe) = 1.25 × 10⁻⁴ m s⁻¹.", " × 10⁻⁴ m s⁻¹")
num(CE, "tough", "Power dissipated in 2 Ω when two such resistors in parallel are connected to an ideal 6 V cell is", 36 / 2, [9, 36, 72], "Each gets 6 V: P = V²/R = 18 W.", " W", 2)

# ── Magnetism, EMI, AC ──
num(MCM, "tough", "Magnetic field at the centre of a circular loop of radius 10 cm carrying 5 A is", mu0 * 5 / (2 * 0.1) * 1e5,
    [mu0 * 5 / (2 * math.pi * 0.1) * 1e5, mu0 * 5 / 0.1 * 1e5, mu0 * 5 / (4 * 0.1) * 1e5], "B = μ₀I/2R = 3.14 × 10⁻⁵ T.", " × 10⁻⁵ T")
num(MCM, "tough", "A proton (m = 1.67 × 10⁻²⁷ kg) moves at 10⁶ m s⁻¹ perpendicular to B = 0.1 T. Radius of its path is", 1.67e-27 * 1e6 / (1.6e-19 * 0.1) * 100,
    [1.67e-27 * 1e6 / (1.6e-19 * 0.1) * 10, 1.67e-27 * 1e6 / (1.6e-19 * 0.1) * 100 * 2, 1.67e-27 * 1e6 / (1.6e-19 * 0.1) * 100 / 2], "r = mv/qB ≈ 0.104 m = 10.4 cm.", " cm")
num(MCM, "tough", "Force per unit length between two parallel wires 10 cm apart carrying 10 A each is", mu0 * 100 / (2 * math.pi * 0.1) * 1e4,
    [mu0 * 10 / (2 * math.pi * 0.1) * 1e4, mu0 * 100 / (0.1) * 1e4, mu0 * 100 / (4 * math.pi * 0.1) * 1e4], "F/l = μ₀I₁I₂/2πd = 2 × 10⁻⁴ N m⁻¹.", " × 10⁻⁴ N m⁻¹", 2)
num(MCM, "tough", "A galvanometer of 50 Ω gives full-scale deflection at 5 mA. Shunt needed to convert it into a 5 A ammeter is", 50 * 0.005 / (5 - 0.005) * 1000,
    [50 * 0.005 / 5 * 1000 * 2, 50 * 5 / 0.005 / 1e6, 1000 / 50], "S = I_g G/(I − I_g) ≈ 0.050 Ω = 50.1 mΩ.", " mΩ")
num(EMI, "tough", "A 1 m rod moves at 5 m s⁻¹ perpendicular to B = 0.2 T. Induced emf is", 0.2 * 1 * 5, [0.2 * 5 / 2, 5, 0.2], "ε = Blv = 1 V.", " V", 2)
num(EMI, "tough", "Current in a 0.5 H coil drops from 4 A to 0 in 0.1 s. Average induced emf is", 0.5 * 4 / 0.1, [0.5 * 4, 4 / 0.1, 0.5 / 0.1], "ε = L ΔI/Δt = 20 V.", " V", 2)
num(EMI, "tough", "Energy stored in an inductor of 200 mH carrying 3 A is", 0.5 * 0.2 * 9, [0.2 * 9, 0.5 * 0.2 * 3, 0.2 * 3], "U = ½LI² = 0.9 J.", " J", 2)
num(AC, "tough", "In a series LCR circuit, R = 30 Ω, X_L = 80 Ω, X_C = 40 Ω, V_rms = 200 V. The rms current is", 200 / math.hypot(30, 40),
    [200 / (30 + 40), 200 / 30, 200 / math.hypot(30, 120)], "Z = √(30² + 40²) = 50 Ω → I = 4 A.", " A", 2)
num(AC, "tough", "Resonant frequency of L = 0.1 H and C = 10 μF is about", 1 / (2 * math.pi * math.sqrt(0.1 * 10e-6)), [1 / math.sqrt(0.1 * 10e-6), 1 / (2 * math.pi * 0.1 * 10e-6), 1 / (math.pi * math.sqrt(0.1 * 10e-6))],
    "f = 1/(2π√LC) ≈ 159 Hz.", " Hz")
num(AC, "tough", "Power factor of the circuit with R = 30 Ω, X_L − X_C = 40 Ω is", 30 / 50, [40 / 50, 30 / 40, 1], "cos φ = R/Z = 0.6.", "", 2)
num(AC, "tough", "A transformer has 100 primary and 500 secondary turns; primary at 220 V draws 5 A (ideal). Secondary current is", 1, [25, 5, 0.2], "I_s = I_p N_p/N_s = 1 A.", " A", 2)

# ── Optics & modern physics ──
num(RO, "tough", "Object 30 cm in front of a concave mirror of focal length 20 cm. Image distance is", 60, [12, 20, 30], "1/v = 1/f − 1/u = −1/20 + 1/30 → v = −60 cm (real).", " cm", 2)
num(RO, "tough", "Critical angle for glass of μ = 1.5 is about", math.degrees(math.asin(1 / 1.5)), [30, 48.6, 60], "sin C = 1/μ → C ≈ 41.8°.", "°")
num(RO, "tough", "Two thin lenses of focal lengths +20 cm and −30 cm in contact. Power of the combination is", 1 / 0.2 - 1 / 0.3, [1 / 0.2 + 1 / 0.3, -10, 1 / 0.5], "P = 5 − 3.33 = 1.67 D.", " D")
num(RO, "tough", "A compound microscope has objective 1 cm and eyepiece 5 cm focal lengths, tube length 20 cm. Magnification for image at D = 25 cm (approx. L/f₀ × (1 + D/fₑ)) is",
    20 / 1 * (1 + 25 / 5), [20 / 1 * 25 / 5, 6, 25 / 5], "m = (L/f₀)(1 + D/fₑ) = 20 × 6 = 120.", "", 3)
num(WO, "tough", "In YDSE, d = 0.5 mm, D = 1 m, λ = 600 nm. Fringe width is", 600e-9 * 1 / 0.5e-3 * 1000, [600e-9 / 0.5e-3 * 100, 600e-9 * 2 / 0.5e-3 * 1000, 600e-9 / 1e-3 * 1000],
    "β = λD/d = 1.2 mm.", " mm", 2)
num(WO, "tough", "Unpolarised light of intensity I₀ passes through two polarisers with axes at 60°. Transmitted intensity is", 0.5 * 0.25, [0.25, 0.5, 0.5 * 0.75],
    "I = (I₀/2) cos²60° = I₀/8.", " I₀")
num(WO, "tough", "Angular width of central maximum for single slit a = 0.1 mm, λ = 500 nm is", 2 * 500e-9 / 1e-4 * 1000, [500e-9 / 1e-4 * 1000, 4 * 500e-9 / 1e-4 * 1000, 2 * 500e-9 / 1e-3 * 1000],
    "2λ/a = 10⁻² rad = 10 mrad.", " mrad", 2)
num(DN, "tough", "Photoelectrons are stopped by 1.5 V when light of 3.5 eV falls. Work function is", 3.5 - 1.5, [3.5 + 1.5, 1.5, 3.5], "φ = hν − eV₀ = 2 eV.", " eV", 2)
num(DN, "tough", "de Broglie wavelength of a proton and an α-particle accelerated through the same potential are in the ratio", math.sqrt(8), [2, 4, math.sqrt(2)],
    "λ = h/√(2mqV): ratio = √(m_α q_α / m_p q_p) = √8 ≈ 2.83.", "")
num(AT, "tough", "Ratio of the longest wavelengths of Lyman and Balmer series of hydrogen is", (1 / 4 - 1 / 9) / (1 - 1 / 4), [4 / 9, 9 / 4, 1 / 4],
    "λ_L/λ_B = (5/36)/(3/4) = 5/27 ≈ 0.185.", "")
num(NU, "tough", "Half-life of a substance is 20 min. Time for 87.5% decay is", 60, [40, 80, 20 * 0.875], "Three half-lives (1 → ⅛).", " min", 2)
num(NU, "tough", "Binding energy per nucleon of ⁴He if its mass defect is 0.0304 u (1 u = 931 MeV) is", 0.0304 * 931 / 4, [0.0304 * 931, 0.0304 * 931 / 2, 931 / 4],
    "BE = 28.3 MeV → 7.08 MeV per nucleon.", " MeV")
num(NU, "tough", "Activity falls from 800 to 100 counts s⁻¹ in 6 h. Decay constant is", math.log(2) / 2, [math.log(8) / 2, 1 / 6, 6 / math.log(2) / 10],
    "Three half-lives in 6 h → t½ = 2 h → λ = 0.347 h⁻¹.", " h⁻¹")
num(SE, "tough", "A transistor has current gain β = 100. If base current changes by 20 μA, change in collector current is", 2, [0.2, 20, 5], "ΔI_C = β ΔI_B = 2 mA.", " mA", 2)
P += [
 (SE, "tough", "In a full-wave rectifier with 50 Hz input, the output ripple frequency is", "100 Hz", ["50 Hz", "25 Hz", "200 Hz"], "Both halves rectified."),
 (SE, "tough", "Output of a NAND gate is 0 only when", "both inputs are 1", ["both inputs are 0", "either input is 0", "inputs differ"], "NOT of AND."),
 (SE, "tough", "A Zener diode is used as a voltage regulator in", "reverse bias, breakdown region", ["forward bias", "reverse bias below breakdown", "zero bias"], "Voltage stays nearly constant."),
 (EX, "tough", "In the Vernier calliper experiment, a negative zero error is corrected by", "adding its magnitude to the observed reading", ["subtracting its magnitude", "ignoring it", "doubling the reading"], "True = observed − (zero error); negative error → add."),
 (EX, "tough", "In the experiment to find g with a simple pendulum, one plots", "L against T² (a straight line)", ["L against T", "T against 1/L", "L² against T"], "T² = 4π²L/g."),
 (EMW, "tough", "Which electromagnetic radiation has the shortest wavelength?", "γ-rays", ["X-rays", "UV", "microwaves"], "γ-rays come from nuclei."),
 (EMW, "tough", "In an EM wave, E₀ = 300 V m⁻¹. Then B₀ is", "10⁻⁶ T", ["10⁻⁸ T", "9 × 10¹⁰ T", "3 × 10⁻⁸ T"], "B₀ = E₀/c."),
 (MM, "tough", "Susceptibility of a diamagnetic material is", "small and negative", ["large and positive", "small and positive", "zero"], "Repelled by magnets."),
 (MM, "tough", "A bar magnet of moment 2 A m² in B = 0.5 T at 30° experiences a torque of", "0.5 N m", ["1 N m", "0.87 N m", "0.25 N m"], "τ = mB sin θ."),
]
add(P)
