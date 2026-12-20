"""Build batch 7 — NEET Biology (20 Dec 2026):  python3 tools/bank/build_b7_bio.py
Reads the original questions in tools/bank/b7bio/*.txt (compact format below), checks them and writes
backend/seed/questions/biology-neet-batch7a…d.json (~250 each). Anything that duplicates the bank
(exact, reworded or same-template clone — the audit_bank.py detector), a typed PYQ, or a bank file
from a still-open PR (EXTRA_SEED=<dir of .json files>) is dropped; the old copy is kept.

Format (one question per line; "|" separates fields; difficulty t = tough, m = moderate, e = easy):
  ## <chapter>                                  current NTA chapter for the lines below
  Q t: <question> | <correct> | <wrong> | <wrong> | <wrong> | <explanation>
  S t: <statement I> | T/F | <statement II> | T/F | <explanation>            (two statements)
  A t: <assertion> | T/F | <reason> | T/F | Y/N | <explanation>             (Y = R explains A)
  C t: <stem> | +<true item> | -<false item> | … (4–5 items) | <explanation>  (how many are correct)
  M t: <stem> | <left> = <right> | … (4 pairs) | <explanation>                (match the lists)
Every key is derived from the truth values / pairs written in the line, so it cannot drift."""
import collections, glob, hashlib, itertools, json, os, re, shutil, sys, types
sys.path.insert(0, os.path.dirname(__file__))
import qlib, audit_bank as A

HERE = os.path.dirname(__file__)
SRC = os.path.join(HERE, "b7bio")
PREFIX = "biology-neet-batch7"
REMOVED = {"Transport in Plants", "Mineral Nutrition", "Digestion and Absorption",
           "Strategies for Enhancement in Food Production", "Environmental Issues"}   # NTA 2024 syllabus
DIFF = {"t": "tough", "m": "moderate", "e": "easy"}
ST = {(True, True): "Both Statement I and Statement II are correct", (False, False): "Both Statement I and Statement II are incorrect",
      (True, False): "Statement I is correct but Statement II is incorrect", (False, True): "Statement I is incorrect but Statement II is correct"}
AR = {(True, True, True): "A and R are both true, and R correctly explains A",
      (True, True, False): "A and R are both true, but R does not explain A",
      (True, False, None): "A is true but R is false", (False, True, None): "A is false but R is true"}
ROMAN = ["i", "ii", "iii", "iv"]


def tf(s):
    assert s in ("T", "F"), s
    return s == "T"


def rng(text):
    return int(hashlib.sha1(text.encode()).hexdigest()[:8], 16)


def parse(path):
    ch = None
    for ln, line in enumerate(open(path, encoding="utf-8"), 1):
        line = line.strip()
        if not line or line.startswith("//"):
            continue
        if line.startswith("## "):
            ch = line[3:].strip()
            assert ch in qlib.CHAPTERS[("NEET", "Biology")] and ch not in REMOVED, (path, ln, ch)
            continue
        kind, d = line[0], DIFF[line[1:line.index(":")].strip()]
        f = [x.strip() for x in line[line.index(":") + 1:].split(" | ")]
        where = f"{os.path.basename(path)}:{ln}"
        try:
            if kind == "Q":
                assert len(f) == 6, len(f)
                q, c, w, e = f[0], f[1], f[2:5], f[5]
            elif kind == "S":
                assert len(f) == 5, len(f)
                q = f"Given below are two statements.\nStatement I: {f[0]}\nStatement II: {f[2]}\nChoose the correct answer."
                key = (tf(f[1]), tf(f[3])); c = ST[key]; w = [v for k, v in ST.items() if k != key]; e = f[4]
            elif kind == "A":
                assert len(f) == 6, len(f)
                a, r, y = tf(f[1]), tf(f[3]), f[4]
                assert a or r, "both false is not a NEET option"
                key = (a, r, (y == "Y") if a and r else None)
                assert y in "YN" and (a and r or y == "N"), y
                q = f"Given below are two statements: one is labelled Assertion (A) and the other Reason (R).\nAssertion (A): {f[0]}\nReason (R): {f[2]}\nChoose the correct answer."
                c = AR[key]; w = [v for k, v in AR.items() if k != key]; e = f[5]
            elif kind == "C":
                items, e = f[1:-1], f[-1]
                assert 4 <= len(items) <= 5 and all(i[0] in "+-" for i in items), items
                k = sum(i[0] == "+" for i in items)
                q = f[0] + "\n" + "\n".join(f"({'ABCDE'[i]}) {s[1:].strip()}" for i, s in enumerate(items))
                pool = sorted((str(n) for n in range(len(items) + 1) if n != k), key=lambda s: (abs(int(s) - k), s))
                c, w = str(k), pool[:3]
            elif kind == "M":
                pairs, e = [p.split(" = ") for p in f[1:-1]], f[-1]
                assert len(pairs) == 4 and all(len(p) == 2 for p in pairs), pairs
                order = list(range(4)); r0 = rng(f[0])
                order = sorted(order, key=lambda i: (r0 >> (i * 3)) % 97 + i * 0.001)   # deterministic shuffle of List II
                if order == [0, 1, 2, 3]:
                    order = [1, 3, 0, 2]
                lab = {orig: ROMAN[pos] for pos, orig in enumerate(order)}
                q = (f"{f[0]}\nList I: " + "  ".join(f"({'ABCD'[i]}) {p[0]}" for i, p in enumerate(pairs))
                     + "\nList II: " + "  ".join(f"({ROMAN[pos]}) {pairs[orig][1]}" for pos, orig in enumerate(order))
                     + "\nChoose the correct answer.")
                mapping = lambda perm: ", ".join(f"{'ABCD'[i]}-{lab[perm[i]]}" for i in range(4))
                c = mapping([0, 1, 2, 3])
                perms = [p for p in itertools.permutations(range(4)) if sum(p[i] != i for i in range(4)) >= 2]
                perms.sort(key=lambda p: rng(f[0] + str(p)))
                w = [mapping(p) for p in perms[:3]]
            else:
                raise AssertionError(f"unknown kind {kind}")
            assert not re.search(r"\b(all|none) of the above\b", " ".join([q, c] + w), re.I), "no all/none of the above"
            qlib.mcq("NEET", "Biology", ch, "concept", d, q, c, w, e)
        except AssertionError as x:
            raise SystemExit(f"{where}: {x}")


def dedup_module():
    """audit_bank's detector, with batch 7 as the copy that loses every tie (file on disk unchanged)."""
    src = open(A.__file__).read()
    src = re.sub(r"rank = lambda k: \(", "rank = lambda k: ('batch7' in k[0], ", src, count=1)
    m = types.ModuleType("audit_b7"); m.__file__ = A.__file__
    exec(compile(src, A.__file__, "exec"), m.__dict__)
    return m


if __name__ == "__main__":
    for p in sorted(glob.glob(os.path.join(SRC, "*.txt"))):
        parse(p)
    qs = []
    for q in qlib.OUT:
        q = dict(q); q.pop("_cat"); qs.append(q)
    # exact duplicates against the bank, open-PR bank files and typed PYQs
    known = set()
    extra = os.environ.get("EXTRA_SEED")
    srcs = [f for f in glob.glob(os.path.join(A.ROOT, "*.json")) if PREFIX not in f] + (glob.glob(os.path.join(extra, "*.json")) if extra else [])
    for f in srcs:
        known |= {A.mn(q["questionText"]) for q in json.load(open(f)) if q["examMode"] == "NEET"}
    for f in glob.glob(os.path.join(A.ROOT, "..", "..", "content", "pyq", "*.json")):
        d = json.load(open(f))
        known |= {A.mn(q["text"]) for q in d["questions"] if q.get("text")}
    seen, keep, dropped = set(), [], []
    for q in qs:
        k = A.mn(q["questionText"])
        assert k not in seen, f"duplicate inside batch 7: {q['questionText'][:90]}"
        seen.add(k)
        (dropped if k in known else keep).append(q)
    # near-duplicates (reworded / same template) with the audit detector
    for old in glob.glob(os.path.join(A.ROOT, PREFIX + "*.json")):
        os.remove(old)
    tmp = os.path.join(A.ROOT, PREFIX + "_all.json")
    json.dump(keep, open(tmp, "w"), ensure_ascii=False)
    copied = []
    if extra:
        for f in glob.glob(os.path.join(extra, "*.json")):
            dst = os.path.join(A.ROOT, "_extra_" + os.path.basename(f))
            shutil.copy(f, dst); copied.append(dst)
    try:
        M = dedup_module()
        rem, _ = M.find_duplicates(M.load())
        bad = {i for fn, i in rem if fn == os.path.basename(tmp)}
    finally:
        for c in copied:
            os.remove(c)
        os.remove(tmp)
    dropped += [q for i, q in enumerate(keep) if i in bad]
    keep = [q for i, q in enumerate(keep) if i not in bad]
    n = max(1, round(len(keep) / 250))
    size = -(-len(keep) // n)
    for i in range(n):
        part = keep[i * size:(i + 1) * size]
        fn = f"{PREFIX}{'abcdefgh'[i]}.json"
        with open(os.path.join(A.ROOT, fn), "w") as fh:
            fh.write(json.dumps(part, indent=2, ensure_ascii=False) + "\n")
        print(f"✓ {fn}: {len(part)}")
    print("difficulty:", dict(collections.Counter(q["difficulty"] for q in keep)))
    print(f"dropped as duplicates: {len(dropped)}")
    for q in dropped:
        print("   -", q["questionText"].replace("\n", " ")[:110])
