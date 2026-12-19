# Question bank tools

* `audit_bank.py` — finds duplicates (exact / reworded / same-template clones) and holds the
  list of wrong answer keys that were re-solved by hand (`FIXES`). `--apply` writes the changes.
  Safe to re-run: it reports 0 once the bank is clean.
* `build_b3.py` — builds batch 3 (`*-batch3.json`) from `b3_physics.py`, `b3_chemistry.py`,
  `b3_biology.py`, `b3_maths.py`. Numericals are computed in code (maths answers are
  checked with sympy), options must be distinct, chapters must be current NTA chapters,
  and anything already in the bank is dropped.

After merging, the founder runs `node seed/seedQuestions.js --prune` (dry run) and then
`node seed/seedQuestions.js --prune --yes` from `backend/` so removed duplicates and fixed
keys reach the live database.
* `build_b6.py` — batch 6 (19 Dec 2026): 1,011 original questions (NEET Biology 349, NEET Chemistry 226,
  JEE Chemistry 160, JEE Physics 153, JEE Maths 123) from `b6_*.py`. Numericals computed in code, maths
  checked with sympy, statement-pair / "how many" keys derived from truth values (`b6_twostate.py`).
  Drops anything already in the bank or typed PYQs; files over 300 are split (`*-batch6b.json`).
  `audit_bank.py` now treats batch 6 as the copy to drop when a near-duplicate is found.
