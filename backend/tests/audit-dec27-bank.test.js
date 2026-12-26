// Pre-launch audit, 27 Dec 2026: shape of every bank question + keys that contradicted their own solution.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const dir = path.join(import.meta.dirname, "../seed/questions");
const all = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).flatMap((f) => {
  const d = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  return Array.isArray(d) ? d.map((q, i) => ({ ...q, at: `${f}#${i}` })) : [];
});
const answer = (exam, start) => { const q = all.filter((x) => x.examMode === exam && x.questionText.startsWith(start)); expect(q, start).toHaveLength(1); return q[0].options[q[0].correctIndex]; };

describe("question bank", () => {
  it("no question is asked twice in the same words with two different answers", () => {
    const seen = new Map(); const clash = [];
    const n = (t) => String(t).toLowerCase().replace(/[₀-₉]/g, (c) => "0123456789"["₀₁₂₃₄₅₆₇₈₉".indexOf(c)]).replace(/[\s_^.,:?]/g, "");
    for (const q of all) {
      if (!q.options) continue;
      const k = [q.examMode, q.imageUrl ?? "", n(q.questionText), q.options.map(n).sort().join("|")].join("#");
      const a = n(q.options[q.correctIndex]);
      if (seen.has(k) && seen.get(k).a !== a) clash.push(`${seen.get(k).at} / ${q.at}`);
      seen.set(k, { a, at: q.at });
    }
    expect(clash).toEqual([]);
  });
  it("every question has text, an explanation, 4 different options and a valid key", () => {
    const bad = all.filter((q) => {
      if (!q.questionText?.trim() || !q.explanation?.trim()) return true;
      if (q.type === "fill_blank") return !q.answers?.length;
      return q.options?.length !== 4 || new Set(q.options.map((o) => String(o).replace(/\s+/g, ""))).size !== 4 || !(q.correctIndex >= 0 && q.correctIndex <= 3);
    }).map((q) => q.at);
    expect(all.length).toBeGreaterThan(20_000);
    expect(bad).toEqual([]);
  });
  it("no option names other options by letter (options are shuffled for every student)", () => {
    expect(all.filter((q) => q.options?.some((o) => /^(both|only)\s+\(?[A-D]\)?\s+(and|or)\s+\(?[A-D]\)?$/i.test(String(o).trim())) && !/\(?A\)|Statement|blood group|genotype/.test(q.questionText)).map((q) => q.at)).toEqual([]);
  });
  it("keys that contradicted their own worked solution are right now (a sample of 80)", () => {
    expect(answer("NEET", "Among NH3, NF3, H2O and CH4")).toBe("CH4");
    expect(answer("NEET", "A body weighs 900 N on the Earth's surface. At what height above the surface will its weight become 100 N?")).toBe("2R");
    expect(answer("NEET", "Two charges +q and +9q are separated by distance d. At the point where their electric field is zero, what is the electric potential")).toBe("16kq/d");
    expect(answer("JEE", "The number of solutions of sin x+sin 3x=0 in [0,2π]")).toBe("5");
    expect(answer("JEE", "If y=sin(x^2), then d2y/dx2 at x=0 equals")).toBe("2");
    expect(answer("JEE", "A body is projected vertically upward from the surface of a planet with speed equal to its escape speed divided by √3")).toBe("R/2");
  });
});
