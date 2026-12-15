import { describe, it, expect, vi } from "vitest";
import { act } from "react";
import { createRoot } from "react-dom/client";

const auth = vi.hoisted(() => ({ user: null, markChatTipSeen: null }));
vi.mock("../../context/AuthContext.jsx", () => ({ useAuth: () => auth }));
import { ChatWelcomeTip } from "./ChatWelcomeTip.jsx";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
function mount() {
  const el = document.createElement("div");
  const root = createRoot(el);
  act(() => root.render(<ChatWelcomeTip />));
  return { el, root };
}

describe("ChatWelcomeTip", () => {
  it("shows once, saves 'seen' on the server once, X closes it", async () => {
    auth.user = { chatTip: true }; auth.markChatTipSeen = vi.fn(async () => {});
    const { el, root } = mount();
    expect(el.textContent).toContain("I'm your personal mentor");
    expect(auth.markChatTipSeen).toHaveBeenCalledTimes(1);
    auth.user = { chatTip: false };                       // server answer arrives: card stays this visit
    act(() => root.render(<ChatWelcomeTip />));
    expect(el.textContent).toContain("personal mentor");
    act(() => el.querySelector('button[aria-label="Close tip"]').click());
    expect(el.textContent).toBe("");
    expect(auth.markChatTipSeen).toHaveBeenCalledTimes(1);
    act(() => root.unmount());
  });

  it("never shows for an account that already saw it", () => {
    auth.user = { chatTip: false }; auth.markChatTipSeen = vi.fn();
    const { el, root } = mount();
    expect(el.textContent).toBe("");
    expect(auth.markChatTipSeen).not.toHaveBeenCalled();
    act(() => root.unmount());
  });
});
