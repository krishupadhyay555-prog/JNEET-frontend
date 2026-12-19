"""Build batch 6 (19 Dec 2026):  python3 tools/bank/build_b6.py
Original questions from b6_*.py (NEET Biology/Chemistry, JEE Chemistry/Physics/Maths). Writes
backend/seed/questions/*-batch6.json (one file per exam + subject). Anything that already exists in
the bank (exact, reworded or same-template clone — same detector as audit_bank.py) or matches the
text of a typed PYQ is dropped from batch 6; the old copy is kept."""
import os, sys, json, re, collections, glob
sys.path.insert(0, os.path.dirname(__file__))
import qlib, audit_bank as A
import b6_biology_a, b6_biology_b, b6_biology_c, b6_chem_neet, b6_chem_jee, b6_chem_c, b6_physics_jee, b6_maths_jee, b6_pm_c, b6_extra_d  # noqa: F401  (each registers its questions)

NAME = {("NEET", "Biology"): "biology-neet", ("NEET", "Chemistry"): "chemistry-neet", ("JEE", "Chemistry"): "chemistry-jee",
        ("JEE", "Physics"): "physics-jee", ("JEE", "Mathematics"): "mathematics-jee"}
FILES = {k: f"{v}-batch6.json" for k, v in NAME.items()}
minus = re.compile(r"(?<![\w^{(\[-])-(?=\d)")          # "= -2" → "= −2" (never inside p-n, e^{-x})
fix = lambda s: minus.sub("−", s)

for old in glob.glob(os.path.join(A.ROOT, "*-batch6b.json")):   # second halves are rebuilt below
    os.remove(old)
bank = collections.defaultdict(set)
for fn in os.listdir(A.ROOT):
    if fn.endswith(".json") and fn not in FILES.values():
        for q in json.load(open(os.path.join(A.ROOT, fn))):
            bank[q["examMode"]].add(A.mn(q["questionText"]))
import glob
PYQ = os.path.join(os.path.dirname(A.ROOT), "..", "content", "pyq")
for fn in glob.glob(os.path.join(PYQ, "*.json")):
    d = json.load(open(fn))
    for q in d["questions"]:
        if q.get("text"):
            bank[d["exam"]].add(A.mn(q["text"]))
out = collections.defaultdict(list); seen = set(); cat = collections.Counter(); skipped = []
for q in qlib.OUT:
    q = dict(q); c = q.pop("_cat")
    q["questionText"] = fix(q["questionText"]); q["explanation"] = fix(q["explanation"]); q["options"] = [fix(o) for o in q["options"]]
    k = (q["examMode"], A.mn(q["questionText"]))
    assert k not in seen, f"duplicate in batch: {q['questionText'][:80]}"
    seen.add(k)
    if k[1] in bank[q["examMode"]]:
        skipped.append(q["questionText"]); continue
    out[FILES[(q["examMode"], q["subject"])]].append(q); cat[(q["examMode"], q["subject"], c)] += 1
for fn, qs in out.items():
    with open(os.path.join(A.ROOT, fn), "w") as fh:
        fh.write(json.dumps(qs, indent=2, ensure_ascii=False) + "\n")

# near-duplicates (reworded / clones) against the whole bank → drop the batch-5 copy
allf = A.load()
remove, _ = A.find_duplicates(allf)
assert not any(fn not in FILES.values() for fn, _ in remove if False)
drop = collections.defaultdict(set)
for fn, i in remove:
    if fn in FILES.values():
        drop[fn].add(i)
for fn in out:
    keep = [q for i, q in enumerate(allf[fn]) if i not in drop[fn]]
    skipped += [q["questionText"] for i, q in enumerate(allf[fn]) if i in drop[fn]]
    with open(os.path.join(A.ROOT, fn), "w") as fh:
        fh.write(json.dumps(keep, indent=2, ensure_ascii=False) + "\n")
    print(f"✓ {fn}: {len(keep)} questions")
diff = collections.Counter(q["difficulty"] for fn in out for q in json.load(open(os.path.join(A.ROOT, fn))))
print("difficulty:", dict(diff))
print(f"dropped as already in bank: {len(skipped)}")
for s_ in skipped: print("   -", s_[:110])

# files over ~300 questions are split in two (~250 per file is easier to review and seed)
for fn in list(out):
    path = os.path.join(A.ROOT, fn)
    qs = json.load(open(path))
    if len(qs) > 300:
        half = (len(qs) + 1) // 2
        second = fn.replace("-batch6.json", "-batch6b.json")
        for name, part in ((fn, qs[:half]), (second, qs[half:])):
            with open(os.path.join(A.ROOT, name), "w") as fh:
                fh.write(json.dumps(part, indent=2, ensure_ascii=False) + "\n")
            print(f"  split → {name}: {len(part)}")
