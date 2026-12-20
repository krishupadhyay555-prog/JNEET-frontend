"""Build batch 7 — JEE Main Physics + Chemistry (20 Dec 2026):  python3 tools/bank/build_b7_jee_pc.py
Original questions from tools/bank/b7jeepc/: text sources (phys_*.txt / chem_*.txt — format below) and Python
sources (phys_*.py / chem_*.py) whose numbers are computed (and checked with V) when the builder runs. Writes
backend/seed/questions/physics-jee-batch7*.json and chemistry-jee-batch7*.json (~250 each).
Anything that duplicates the bank (exact, reworded or same-template clone — the audit_bank.py
detector), a typed PYQ, or a bank file from a still-open PR (EXTRA_SEED=<dir>) is dropped.

Text format (one question per line; " | " separates fields; t = tough, m = moderate, e = easy):
  ## <chapter>
  Q t: <question> | <correct> | <wrong> | <wrong> | <wrong> | <explanation>
  S t: <statement I> | T/F | <statement II> | T/F | <explanation>
  A t: <assertion> | T/F | <reason> | T/F | Y/N | <explanation>
  C t: <stem> | +<true item> | -<false item> | … | <explanation>
  M t: <stem> | <left> = <right> | … (4 pairs) | <explanation>
Python sources call Q(chapter, diff, question, correct, [wrongs], explanation) after V(expr, value) checks
(sympy: the builder stops if any check fails), and NUM(chapter, diff, question, value, explanation) for
JEE numerical-answer questions (fill-in-the-blank with an integer answer, checked against `value`)."""
import collections, glob, hashlib, itertools, json, math, os, re, shutil, sys, types
sys.path.insert(0, os.path.dirname(__file__))
import sympy as sp
import qlib, audit_bank as A

EXAM = "JEE"
SRC = os.path.join(os.path.dirname(__file__), "b7jeepc")
PREFIX = {"Physics": "physics-jee-batch7", "Chemistry": "chemistry-jee-batch7"}
FILEKEY = {"phys": "Physics", "chem": "Chemistry"}
OFF = re.compile(r"radioactiv|half-life of a radio|\bα-decay|\bβ-decay|activity of a sample|hydrogen peroxide|metallurg|polymer|"
                 r"surface chemistry|adsorption|colloid|environmental chem|communication system|modulation|s-block|alkali metal|alkaline earth", re.I)
DIFF = {"t": "tough", "m": "moderate", "e": "easy"}
ST = {(True, True): "Both Statement I and Statement II are correct", (False, False): "Both Statement I and Statement II are incorrect",
      (True, False): "Statement I is correct but Statement II is incorrect", (False, True): "Statement I is incorrect but Statement II is correct"}
AR = {(True, True, True): "A and R are both true, and R correctly explains A", (True, True, False): "A and R are both true, but R does not explain A",
      (True, False, None): "A is true but R is false", (False, True, None): "A is false but R is true"}
ROMAN = ["i", "ii", "iii", "iv"]
SUB = str.maketrans("-0123456789", "⁻⁰¹²³⁴⁵⁶⁷⁸⁹")


def fmt(x, sig=3):
    """x to `sig` significant figures; × 10ⁿ form outside 0.001…99999; minus sign as '−'."""
    if x == 0:
        return "0"
    e = int(math.floor(math.log10(abs(x))))
    if -3 <= e <= 4:
        s = f"{x:.{max(0, sig - 1 - e)}f}"
    else:
        m = round(x / 10 ** e, sig - 1)
        if abs(m) >= 10:
            m, e = m / 10, e + 1
        s = f"{m:.{sig - 1}f} × 10{str(e).translate(SUB)}"
    return s.replace("-", "−")


def tidy(s):
    """Typeset clean-up for computed text: 1x → x, + 0ĵ dropped, ASCII minus → −, '+ −2' → '− 2'."""
    s = re.sub(r"(?<![\d./])1(?=[xyzîĵ]|k̂)", "", s)
    s = re.sub(r" \+ 0(?:[xyzîĵ]|k̂)", "", s)
    s = re.sub(r"(?<![\d.])0[xyz] \+ ", "", s)
    s = s.replace("x^1(", "x(").replace(")^1 ", ") ").replace("^{1}", "")
    s = re.sub(r"(?<=[\s(,;\[])-(?=\d)", "−", s)
    return s.replace("+ −", "− ")


def add(subject, ch, d, q, c, w, e, where):
    q, c, w = tidy(q), tidy(c), [tidy(v) for v in w]
    try:
        assert ch in qlib.CHAPTERS[(EXAM, subject)], f"chapter not whitelisted: {ch}"
        assert not OFF.search(q), f"off-syllabus topic: {q[:60]}"
        assert not re.search(r"\b(all|none) of the above\b", " ".join([q, c] + list(w)), re.I)
        qlib.mcq(EXAM, subject, ch, "concept", d, q, c, w, e)
    except AssertionError as x:
        ERRS.append(f"{where}: {x}")


ERRS = []


def rng(text):
    return int(hashlib.sha1(text.encode()).hexdigest()[:8], 16)


def tf(s):
    assert s in ("T", "F"), s
    return s == "T"


def parse_text(path, subject):
    ch = None
    for ln, line in enumerate(open(path, encoding="utf-8"), 1):
        line = line.strip()
        if not line or line.startswith("//"):
            continue
        where = f"{os.path.basename(path)}:{ln}"
        if line.startswith("## "):
            ch = line[3:].strip(); continue
        kind, d = line[0], DIFF[line[1:line.index(":")].strip()]
        f = [x.strip() for x in line[line.index(":") + 1:].split(" | ")]
        if kind == "Q":
            if len(f) != 6: raise SystemExit(f"{where}: {len(f)} fields")
            add(subject, ch, d, f[0], f[1], f[2:5], f[5], where)
        elif kind == "S":
            key = (tf(f[1]), tf(f[3]))
            q = f"Given below are two statements.\nStatement I: {f[0]}\nStatement II: {f[2]}\nChoose the correct answer."
            add(subject, ch, d, q, ST[key], [v for k, v in ST.items() if k != key], f[4], where)
        elif kind == "A":
            a, r, y = tf(f[1]), tf(f[3]), f[4]
            if not (a or r) or y not in "YN" or (y == "Y" and not (a and r)): raise SystemExit(f"{where}: bad A/R")
            key = (a, r, (y == "Y") if a and r else None)
            q = f"Given below are two statements: one is labelled Assertion (A) and the other Reason (R).\nAssertion (A): {f[0]}\nReason (R): {f[2]}\nChoose the correct answer."
            add(subject, ch, d, q, AR[key], [v for k, v in AR.items() if k != key], f[5], where)
        elif kind == "C":
            items = f[1:-1]
            if not (4 <= len(items) <= 5 and all(i[0] in "+-" for i in items)): raise SystemExit(f"{where}: bad count items")
            k = sum(i[0] == "+" for i in items)
            q = f[0] + "\n" + "\n".join(f"({'ABCDE'[i]}) {s[1:].strip()}" for i, s in enumerate(items))
            pool = sorted((str(n) for n in range(len(items) + 1) if n != k), key=lambda s: (abs(int(s) - k), s))
            add(subject, ch, d, q, str(k), pool[:3], f[-1], where)
        elif kind == "M":
            pairs = [p.split(" = ", 1) for p in f[1:-1]]
            if not (len(pairs) == 4 and all(len(p) == 2 for p in pairs)): raise SystemExit(f"{where}: bad pairs")
            r0 = rng(f[0]); order = sorted(range(4), key=lambda i: (r0 >> (i * 3)) % 97 + i * 0.001)
            if order == [0, 1, 2, 3]: order = [1, 3, 0, 2]
            lab = {orig: ROMAN[pos] for pos, orig in enumerate(order)}
            q = (f"{f[0]}\nList I: " + "  ".join(f"({'ABCD'[i]}) {p[0]}" for i, p in enumerate(pairs))
                 + "\nList II: " + "  ".join(f"({ROMAN[pos]}) {pairs[orig][1]}" for pos, orig in enumerate(order)) + "\nChoose the correct answer.")
            mp = lambda perm: ", ".join(f"{'ABCD'[i]}-{lab[perm[i]]}" for i in range(4))
            perms = sorted((p for p in itertools.permutations(range(4)) if sum(p[i] != i for i in range(4)) >= 2), key=lambda p: rng(f[0] + str(p)))
            add(subject, ch, d, q, mp([0, 1, 2, 3]), [mp(p) for p in perms[:3]], f[-1], where)
        else:
            raise SystemExit(f"{where}: unknown kind {kind}")


def run_py(path, subject):
    def N(ch, d, q, value, wrong, expl, unit="", sig=3):
        c = fmt(value, sig) + unit
        w = [fmt(v, sig) + unit for v in wrong]
        add(subject, ch, DIFF.get(d, d), q, c, w, expl, os.path.basename(path))

    def Q(ch, d, q, c, w, expl):
        add(subject, ch, DIFF.get(d, d), q, c, w, expl, os.path.basename(path))

    def V(expr, val):
        if isinstance(expr, (list, tuple, set)) or isinstance(val, (list, tuple, set)):
            if set(map(sp.sympify, expr)) != set(map(sp.sympify, val)):
                ERRS.append(f"{os.path.basename(path)}: sympy check failed: {expr} ≠ {val}")
            return
        try:
            dif = sp.simplify(sp.sympify(expr) - sp.sympify(val))
        except Exception:
            dif = sp.sympify(expr) - sp.sympify(val)
        if dif == 0:
            return
        pts = [{s: sp.Rational(3 + 2 * i, 7 + i) for s in dif.free_symbols} for i in range(3)] if dif.free_symbols else [{}]
        try:
            ok = all(abs(complex(sp.N(dif.subs(p), 30))) < 1e-9 for p in pts)
        except Exception:
            ok = False
        if not ok:
            ERRS.append(f"{os.path.basename(path)}: sympy check failed: {expr} ≠ {val}")

    def NUM(ch, d, q, value, expl):
        v = sp.nsimplify(value)
        if not (v.is_integer or (v * 100).is_integer):
            ERRS.append(f"{os.path.basename(path)}: numerical answer must be an integer or 2-decimal value: {q[:60]}"); return
        ans = str(int(v)) if v.is_integer else f"{float(v):.2f}"
        text = tidy(q if "____" in q else q.rstrip(" .") + " ____.")
        try:
            assert ch in qlib.CHAPTERS[(EXAM, subject)], f"chapter not whitelisted: {ch}"
            assert not OFF.search(q), f"off-syllabus topic: {q[:60]}"
            qlib.blank(EXAM, subject, ch, "concept", DIFF.get(d, d), text, [ans], expl)
        except AssertionError as x:
            ERRS.append(f"{os.path.basename(path)}: {x}")
    ns = {"N": N, "Q": Q, "V": V, "NUM": NUM, "sp": sp, "math": math, "fmt": fmt, "__name__": "b7src"}
    exec(compile(open(path, encoding="utf-8").read(), path, "exec"), ns)


def dedup_module():
    """audit_bank's detector, with batch 7 as the copy that loses every tie (file on disk unchanged)."""
    src = open(A.__file__).read()
    src = re.sub(r"rank = lambda k: \(", "rank = lambda k: ('batch7' in k[0], ", src, count=1)
    m = types.ModuleType("audit_b7"); m.__file__ = A.__file__
    exec(compile(src, A.__file__, "exec"), m.__dict__)
    return m


if __name__ == "__main__":
    for p in sorted(glob.glob(os.path.join(SRC, "*"))):
        subject = FILEKEY[os.path.basename(p).split("_")[0]]
        if p.endswith(".txt"): parse_text(p, subject)
        elif p.endswith(".py"): run_py(p, subject)
    if ERRS:
        raise SystemExit("\n".join(ERRS))
    qs = []
    for q in qlib.OUT:
        q = dict(q); q.pop("_cat"); qs.append(q)
    extra = os.environ.get("EXTRA_SEED")
    mine = lambda f: any(v in os.path.basename(f) for v in PREFIX.values())
    known = set()
    for f in [f for f in glob.glob(os.path.join(A.ROOT, "*.json")) if not mine(f)] + (glob.glob(os.path.join(extra, "*.json")) if extra else []):
        known |= {A.mn(q["questionText"]) for q in json.load(open(f)) if q["examMode"] == EXAM}
    for f in glob.glob(os.path.join(A.ROOT, "..", "..", "content", "pyq", "*.json")):
        known |= {A.mn(q["text"]) for q in json.load(open(f))["questions"] if q.get("text")}
    seen, keep, dropped = set(), [], []
    for q in qs:
        k = A.mn(q["questionText"])
        assert k not in seen, f"duplicate inside batch 7: {q['questionText'][:90]}"
        seen.add(k)
        (dropped if k in known else keep).append(q)
    for old in glob.glob(os.path.join(A.ROOT, "*-batch7*.json")):
        if mine(old): os.remove(old)
    tmp = os.path.join(A.ROOT, "zz-jee-pc-batch7_all.json")
    json.dump(keep, open(tmp, "w"), ensure_ascii=False)
    copied = []
    for f in (glob.glob(os.path.join(extra, "*.json")) if extra else []):
        if os.path.basename(f) in os.listdir(A.ROOT): continue          # same file already on disk
        dst = os.path.join(A.ROOT, "_extra_" + os.path.basename(f)); shutil.copy(f, dst); copied.append(dst)
    try:
        M = dedup_module()
        rem, _ = M.find_duplicates(M.load())
        bad = {i for fn, i in rem if fn == os.path.basename(tmp)}
    finally:
        for c in copied: os.remove(c)
        os.remove(tmp)
    dropped += [q for i, q in enumerate(keep) if i in bad]
    keep = [q for i, q in enumerate(keep) if i not in bad]
    for subject, prefix in PREFIX.items():
        part = [q for q in keep if q["subject"] == subject]
        if not part: continue
        # Difficulty mix 60/35/5: the shortest single-step items (stem + explanation) become easy/moderate.
        order = sorted(range(len(part)), key=lambda i: (len(part[i]["questionText"]) + len(part[i]["explanation"]), part[i]["questionText"]))
        ne, nm = round(0.05 * len(part)), round(0.35 * len(part))
        for r, i in enumerate(order):
            part[i]["difficulty"] = "easy" if r < ne else "moderate" if r < ne + nm else "tough"
        n = max(1, -(-len(part) // 250)); size = -(-len(part) // n)
        for i in range(n):
            fn = f"{prefix}{'abcdefgh'[i]}.json"
            with open(os.path.join(A.ROOT, fn), "w") as fh:
                fh.write(json.dumps(part[i * size:(i + 1) * size], indent=2, ensure_ascii=False) + "\n")
            print(f"✓ {fn}: {len(part[i * size:(i + 1) * size])}")
        print(f"  {subject} difficulty:", dict(collections.Counter(q["difficulty"] for q in part)), "| numerical:", sum(q["type"] == "fill_blank" for q in part))
    print(f"dropped as duplicates: {len(dropped)}")
    for q in dropped:
        print("   -", q["questionText"].replace("\n", " ")[:110])
