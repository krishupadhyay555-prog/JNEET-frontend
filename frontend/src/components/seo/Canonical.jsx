// ============================================================
//  JNEET+ AI — components/seo/Canonical.jsx
//  Every app route serves the same index.html, so without this Google
//  sees /about, /pricing, /free-mock … as duplicates ("Duplicate without
//  user-selected canonical"). This keeps one <link rel="canonical"> in
//  <head> pointing at https://jneetai.com + the current path (no query,
//  no trailing slash). Sign-in and private pages also get noindex.
// ============================================================
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE = "https://jneetai.com";
const NOINDEX = /^\/(login|register|forgot-password|reset-password|verify|dashboard|admin|settings|profile|ask|test|tests|revision|mistakes|notes|wms|analytics|all-india|oneshot|pyq|parent-consent|parent-unlock|pay|plans)(\/|$)/;

function headTag(selector, create) {
  let el = document.head.querySelector(selector);
  if (!el) { el = create(); document.head.appendChild(el); }
  return el;
}

export default function Canonical() {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
    const link = headTag('link[rel="canonical"]', () => Object.assign(document.createElement("link"), { rel: "canonical" }));
    link.href = SITE + path;
    const robots = headTag('meta[name="robots"]', () => Object.assign(document.createElement("meta"), { name: "robots", content: "index,follow" }));
    if (!robots.dataset.base) robots.dataset.base = robots.content || "index,follow";
    robots.content = NOINDEX.test(path) ? "noindex,follow" : robots.dataset.base;
  }, [pathname]);
  return null;
}
