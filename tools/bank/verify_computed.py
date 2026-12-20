"""Recompute bank answers in code (used by backend/scripts/buildAllIndiaPaper.js).

  echo '[{"key":"1","examMode":"JEE","questionText":"...","correct":"42 m"}]' | python3 tools/bank/verify_computed.py

Re-runs every code-built question batch (b3_*, b5_*, b6_*: numericals computed in Python, maths
checked with sympy inside the builders) WITHOUT writing any file, then answers for each
question: "ok" (the code makes the same question with the same correct option),
"mismatch" (code gives a different answer) or "not_computed" (no code builds it).
Prints one JSON object {key: status}.
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
import qlib
from audit_bank import mn
import b3_physics, b3_chemistry, b3_biology, b3_maths  # noqa: F401  (each registers its questions)
import b5_physics_a, b5_physics_b, b5_maths_a, b5_maths_b  # noqa: F401
import b6_biology_a, b6_biology_b, b6_biology_c, b6_chem_neet, b6_chem_jee, b6_chem_c, b6_physics_jee, b6_maths_jee, b6_pm_c, b6_extra_d  # noqa: F401

opt = lambda s: re.sub(r"\s+", "", str(s).lower()).replace("−", "-")
built = {}
for q in qlib.OUT:
    if q.get("type") == "mcq":
        built[(q["examMode"], mn(q["questionText"]))] = opt(q["options"][q["correctIndex"]])

out = {}
for item in json.load(sys.stdin):
    want = built.get((item["examMode"], mn(item["questionText"])))
    out[str(item["key"])] = "not_computed" if want is None else ("ok" if want == opt(item["correct"]) else "mismatch")
print(json.dumps(out))
