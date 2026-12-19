"""Batch 6 helpers: NEET-style 'Statement I / Statement II' and 'how many are correct' questions.
The key is derived from the truth values written next to each statement, so it can't drift."""
from qlib import mcq

ST_OPTS = {(True, True): "Both Statement I and Statement II are correct",
           (False, False): "Both Statement I and Statement II are incorrect",
           (True, False): "Statement I is correct but Statement II is incorrect",
           (False, True): "Statement I is incorrect but Statement II is correct"}


def two(exam, subject, chapter, s1, v1, s2, v2, expl, diff="tough"):
    """Two statements with their truth values."""
    text = f"Given below are two statements.\nStatement I: {s1}\nStatement II: {s2}\nChoose the correct option."
    correct = ST_OPTS[(v1, v2)]
    wrongs = [o for k, o in ST_OPTS.items() if k != (v1, v2)]
    mcq(exam, subject, chapter, "tough", diff, text, correct, wrongs, expl)


def count(exam, subject, chapter, stem, items, expl, diff="tough"):
    """'How many of the following …' — items is a list of (text, is_true)."""
    k = sum(1 for _, v in items if v)
    lines = "\n".join(f"({'ABCDE'[i]}) {s}" for i, (s, _) in enumerate(items))
    text = f"{stem}\n{lines}"
    pool = [str(i) for i in range(0, len(items) + 1) if i != k]
    # nearest wrong counts make the best distractors
    pool.sort(key=lambda s: abs(int(s) - k))
    mcq(exam, subject, chapter, "tough", diff, text, str(k), pool[:3], expl)
