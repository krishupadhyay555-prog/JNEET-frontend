// A 404 page must not be indexed as a real page (soft 404), while normal
// public pages stay indexable.
import { describe, it, expect, vi } from "vitest";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, Routes, Route } from "react-router-dom";

vi.mock("../context/AuthContext.jsx", () => ({ useAuth: () => ({ isLoggedIn: false }) }));
vi.mock("../components/auth/AuthShell.jsx", () => ({ AuthShell: ({ children }) => <div>{children}</div> }));
import Canonical from "../components/seo/Canonical.jsx";
import NotFound from "./NotFound.jsx";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function render(path) {
  const el = document.createElement("div");
  const root = createRoot(el);
  act(() => root.render(
    <MemoryRouter initialEntries={[path]}>
      <Canonical />
      <Routes>
        <Route path="/about" element={<p>About</p>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </MemoryRouter>
  ));
  const robots = document.head.querySelector('meta[name="robots"]').content;
  act(() => root.unmount());
  return robots;
}

describe("404 page robots", () => {
  it("unknown URL → noindex", () => { expect(render("/no-such-page")).toBe("noindex,follow"); });
  it("a real public page stays indexable after a 404", () => { render("/nope"); expect(render("/about")).toBe("index,follow"); });
});
