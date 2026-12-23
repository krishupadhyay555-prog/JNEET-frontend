// ============================================================
//  JNEET+ AI — pages/Help.jsx   (public "Help & FAQ")
//  The answers students need most often, so they don't have to email.
//  Linked from Contact, the footer and every support auto-reply.
// ============================================================
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { PublicShell, PageHero } from "../components/public/PublicShell.jsx";
import { BUSINESS } from "../legal/content.js";
import { HELP_SECTIONS } from "../legal/help.js";

export default function Help() {
  useEffect(() => { document.title = `Help & FAQ — ${BUSINESS.product}`; window.scrollTo(0, 0); }, []);
  return (
    <PublicShell>
      <PageHero eyebrow="Help & FAQ" title="Quick answers.">
        The questions students ask us most. Can't find yours? <Link to="/contact" className="text-[#0F766E] font-semibold hover:underline">Contact us</Link> and we reply within 2 working days.
      </PageHero>
      <div className="max-w-3xl mx-auto px-5 pb-16 space-y-10">
        {HELP_SECTIONS.map(([title, items]) => (
          <section key={title} aria-labelledby={`h-${title}`} className="space-y-3">
            <h2 id={`h-${title}`} className="text-[20px] font-bold tracking-tight">{title}</h2>
            {items.map(([q, a]) => (
              <details key={q} className="rounded-xl border border-[#E7E4DD] bg-white px-4 py-3 group">
                <summary className="cursor-pointer font-semibold text-[15.5px] text-[#17161C] list-none flex justify-between gap-3 min-h-[40px] items-center">
                  {q}<span aria-hidden="true" className="text-[#0D9488] group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-2 text-[14.5px] leading-relaxed text-[#5F5B67]">{a}</p>
              </details>
            ))}
          </section>
        ))}
        <p className="text-[14px] text-[#5F5B67]">
          Policies: <a href="/refund-policy.html" className="text-[#0F766E] hover:underline">Refund</a> · <a href="/terms.html" className="text-[#0F766E] hover:underline">Terms</a> · <a href="/privacy.html" className="text-[#0F766E] hover:underline">Privacy</a>
        </p>
      </div>
    </PublicShell>
  );
}
