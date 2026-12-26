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
  it("every question has text, an explanation, 4 different options and a valid key", () => {
    const bad = all.filter((q) => {
      if (!q.questionText?.trim() || !q.explanation?.trim()) return true;
      if (q.type === "fill_blank") return !q.answers?.length;
      return q.options?.length !== 4 || new Set(q.options.map((o) => String(o).replace(/\s+/g, ""))).size !== 4 || !(q.correctIndex >= 0 && q.correctIndex <= 3);
    }).map((q) => q.at);
    expect(all.length).toBeGreaterThan(20_000);
    expect(bad).toEqual([]);
  });
  it("19 keys that contradicted their own worked solution are right now (a sample)", () => {
    expect(answer("NEET", "Among NH3, NF3, H2O and CH4")).toBe("CH4");
    expect(answer("NEET", "A body weighs 900 N on the Earth's surface. At what height above the surface will its weight become 100 N?")).toBe("2R");
    expect(answer("NEET", "Two charges +q and +9q are separated by distance d. At the point where their electric field is zero, what is the electric potential")).toBe("16kq/d");
    expect(answer("JEE", "In Young's double-slit experiment, the path difference at a point on the screen is 3λ/2.")).toBe("0");
    expect(answer("JEE", "If y=sin(x^2), then d2y/dx2")).toBe("2");
    expect(answer("JEE", "A body is projected vertically upward from the surface of a planet with speed equal to its escape speed divided by √3")).toBe("R/2");
  });
});
