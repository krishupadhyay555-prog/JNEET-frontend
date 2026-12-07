import { describe, it, expect } from "vitest";
import { shareUrl, safeFirstName, topChapterOf, cardFromAttempt } from "./scoreCard.js";

const q = (chapter, r) => ({ chapter, correctIndex: 1, selectedIndex: r === "r" ? 1 : r === "w" ? 0 : null });

describe("share score card data", () => {
  it("QR goes to the Free Mock with the invite code + share UTM", () => {
    expect(shareUrl("KRISH7Q")).toBe("https://jneetai.com/free-mock?ref=KRISH7Q&utm_source=share&utm_medium=card");
    expect(shareUrl(null)).toBe("https://jneetai.com/free-mock?utm_source=share&utm_medium=card");
  });
  it("first name only — never a surname, email or digits", () => {
    expect(safeFirstName("Krish Upadhyay")).toBe("Krish");
    expect(safeFirstName("krish@gmail.com")).toBe("krishgmailcom".slice(0, 20));
    expect(safeFirstName("98765 43210")).toBe("");
  });
  it("strongest chapter = most right (≥2), then fewest wrong; none if too few", () => {
    expect(topChapterOf([q("Optics", "r"), q("Optics", "r"), q("Optics", "w"), q("Waves", "r"), q("Waves", "r")])).toBe("Waves");
    expect(topChapterOf([q("Optics", "r"), q("Waves", "w")])).toBeNull();
  });
  it("only real marks: no card without a scored test", () => {
    expect(cardFromAttempt({ mode: "revision", status: "submitted", marksObtained: 4, maxMarks: 8 })).toBeNull();
    expect(cardFromAttempt({ mode: "test", status: "in-progress", marksObtained: null, maxMarks: 720 })).toBeNull();
    const c = cardFromAttempt({ mode: "test", status: "submitted", examMode: "JEE", subject: "All Subjects", chapter: "JEE Full Test", marksObtained: 180, maxMarks: 300, questions: [] });
    expect(c).toMatchObject({ exam: "JEE", label: "Full mock test", marks: 180, maxMarks: 300, topChapter: null });
    expect(cardFromAttempt({ mode: "test", status: "submitted", allIndiaMockId: "x", marksObtained: 1, maxMarks: 4, questions: [] }).label).toBe("All-India Mock");
  });
});
