# JNEET+ AI — Master Roadmap & Checklist

> **Permanent memory file.** Every session (human or AI) reads this first.
> Update the boxes the moment something is done (`[ ]` → `[x]`), add the date, and never delete an item — strike it (`~~like this~~`) with a reason if it is dropped.
> Last updated: **12 Dec 2026** (All-India paper 75–80% PYQs + verify script; Growth Coach). Before that: **10 Dec 2026** (status check: payments still OFF; stale ticks fixed). Before that: **7 Dec 2026** (growth pack: referral, share card, creator codes — D21 + LG5). Before that: **6 Dec 2026** (overnight run: PRs #75–#82, FEAT-DEC 2–5 built). Before that: **1 Dec 2026** (founder "go" for Voice → Sarvam, Study profile, AI memory, Analysis coach, Verified answers — §1 FEAT-DEC). Before that: **19 Nov 2026** (launch sprint section + founder to-dos F1–F7). Before that: **16 Nov 2026** (OneShot complete, every page English + Hinglish; PYQs started — PR #30). Founder order (16 Nov): PYQs (all JEE Main + NEET, nothing missed), then diagrams, then the rest. ⚠️ claude.ai "Allowed websites" is set to **All websites** only while PYQs are collected — switch it back to standard + NTA domains when done. Work status: **ACTIVE** — 13 Nov founder order: **JEE OneShots first, as fast as possible** (JEE Main Session 1 is in late January 2027), every chapter complete and verified → then new questions. Everything else waits for the founder's OK (see §5 D-m).
> Founder gave Claude project-lead permission (12 Nov): Claude runs commands, tests, local seeds and opens PRs; the founder merges PRs, runs live-database commands from the laptop and handles every password/key — Claude never sees or asks for them.

**Motto:** *Roz thoda, sahi tareeke se, bina pressure — samjho, yaad rakho, khud karo.*
**Target:** a 10/10 product for NEET UG + JEE Main students — "iske bina prep nahi karunga".
**Current honest rating:** ~6.5/10 today → ~8–8.5/10 with 3D + games → 9–10/10 with the habit loop, Mistake Notebook and a clean question bank.

---

## 0. Standing rules (never break)

- Never share `.env` / keys in chat or commit them; keys go only into Render / Vercel dashboards.
- No Sparkles icon anywhere.
- NEET UG and JEE Main have **equal priority** (NEET UG only, not PG). **JEE Advanced only inside a "JEE Main + Advanced" combo** (decided 12 Nov 2026 — never an Advanced-only plan); Advanced questions stay unserved (`level: "advanced"`) until the combo, its content and its question types are ready. 90–95% on-exam content; rare beyond-exam extras are labelled.
- Chat rules (18+ content **and** abusive language, any language) strictly banned: warning → final warning → 1-hour pause → 24-hour pause + Analytics remark → lock. Unlock: 18+ student after 24 h by accepting the rules; under-18 only via ONE email to the approving parent (resend max once/24 h). A strike needs the context judge to agree; unclear cases get a polite refusal with no strike. Distress messages are never blocked, counted or locked. Message text is never stored. (Safety v2, PR #10.)
- The founder runs the seed script himself.
- Don't bring up the notes-vault app idea or Instagram/Reddit ads unless he does.
- **No payment UI inside the TWA/Play Store app** — payments on the web only. Paid plans are **non-refundable**.
- **App language = English, always** (founder, 14 Nov 2026): every button, menu, label, toast and error is English — students join from every state. Study content follows Settings → **Study language**: *Match my language* (default — the AI replies in whatever language the student writes: Hindi, Bengali, Gujarati, Marathi, Tamil…; English when unclear) · *English* · *Hinglish* (AI + OneShot in Hinglish). OneShot: `<slug>.json` = English (default), `<slug>.hinglish.json` = Hinglish; a page shows an English/Hinglish switch and says when it falls back. The word "Ratta" stays but always as **"Ratta (Must memorise)"**.
- **Payments must be bullet-proof** (founder, 14 Nov 2026): no double charge, no "money cut but no plan", no fake payment, no client-decided price. Current design (PR #13): server price only · HMAC-verified checkout + server re-fetch of the payment · one open order per student + per-user lock · plan applied exactly once (atomic claim) · webhook (signed, event-id dedupe) · 5-minute reconciliation sweep · refunds via the Razorpay dashboard only (full refund removes the days) · founder alert email on anything odd · full audit trail per order. Money settles only to the founder's Razorpay-linked bank account.
- Keep `GEMINI_API_KEY` on Render until Luna fully replaces it (founder's call — ignore the old "remove Gemini" line in `LAUNCH_CHECKLIST.md`).
- Verify every file actually parses/validates; never ask the founder to hand-merge JSON.
- Quality bar: **polished, not MVP**. Detailed step-by-step guidance; never skip steps; one step at a time.
- Commits: `update: <what>` with the Co-Authored-By / Claude-Session trailers.

---

- **Default language = English (founder 12 Dec 2026).** Everything new, changed or fixed — UI text, AI coach/cards, emails, messages — is in English by default. Another language (Hinglish etc.) only when the student picks it or the founder asks for it.

- **No "Download my data" button (founder 19 Dec 2026)** — PW/Unacademy don't offer one. DPDP access requests come via Contact/grievance email; admin exports with `/api/admin/users/export?email=…` and emails the JSON within 30 days.

- **AI safety switch (19 Dec 2026):** 3 ways AI stops — `/admin → AI switch → Pause AI` (instant, preferred), auto spike guard (set `AI_HOURLY_BUDGET_INR=150` on Render; last hour above it → paused 60 min + email), and `AI_PAUSED=1` on Render (backup). Plus OpenAI project hard limit.

- **Diagram questions in the bank (19 Dec 2026):** batch 1 = 213 Physics questions × NEET+JEE (426 rows) with code-drawn SVG figures (`tools/bank/d1_diagrams.py` → `frontend/public/diagrams/bank/`): circuits, capacitors, lens, mirror, v–t graphs, inclined plane. Every answer recomputed independently; audit_bank 0 new duplicates. Next: Chemistry structures, Biology figures.

## 0.5 Live status — what is actually on the website (check every session)

> **12 Dec 2026 check:** 0 open PRs at start; #88 + #92 merged. PRs #93–#97 opened (audit, chat tip, notes & bookmarks, admin preview, rank predictor) — each based on main, no shared files.
> **21 Dec 2026:** ✅ Ad source report built — `/admin → Sign-ups by source (ads)` + `GET /api/admin/sources?campaign=dec_launch&days=7` (+ `report.csv`): per `utm_source` → sign-ups, paid students, conversion %, net revenue, creator codes. For the Telegram/Reddit Dec launch (links `?utm_source=tg_<channel>&utm_campaign=dec_launch`).
> **10 Dec 2026 check:** no open PRs; live: 14,962 questions, 11,354 PYQs, 100 OneShots; `/api/payments/plans` → **enabled:false (payments OFF)**. Founder left: Razorpay live (F1/L10), OpenAI key + limits (F5/L3), paid hosting (F2–F4, L7), UptimeRobot, L8 smoke test. Free Mock QR codes (per channel, UTM `dec_launch`) given in chat 10 Dec.

Code only goes live after its PR is **merged into `main`**. Until then the founder will not see it, even if it is "done" here.

| PR | What | Status (13 Nov 2026) |
|---|---|---|
| #1 | Launch prep: offline notes, JEE, timed mocks, 18+ policy, WMS | ✅ Merged / live |
| #2 | Turnstile captcha, **email logo**, seed script skips empty files | ✅ Merged 11 Nov — live (logo inside email confirmed on Gmail) |
| #3 | `ROADMAP.md` + `CLAUDE.md` (this memory file) | ✅ Merged 11 Nov |
| #4 | Roadmap live-status update | ✅ Merged 11 Nov |
| #5 | **Debug sweep**: critical login bypass fix, search crash, test paper fixes, chat layout/lag, accuracy labels, JEE Main dates, security updates | ✅ Merged 11 Nov — live |
| #6 | **Question bank cleanup + new tough questions**: 1,184 wrong answer keys fixed, 2,883 broken/duplicate questions removed, chapter names unified, 216 new verified questions (incl. 47 JEE Advanced, stored but not served), `seedQuestions.js --prune` | ✅ Merged 12 Nov — live (Render deploy `4cd38ac`). Seed run 12 Nov from the laptop: 3,471 old copies deleted, live database = **12,968** |
| #7 | Phone-ops seed button (GitHub Actions) | ❌ Closed, not merged — founder prefers running commands from the laptop |
| #8 | Roadmap: seed done, UptimeRobot, laptop setup | ✅ Merged 12 Nov |
| #9 | Safety hotfix (18+ filter flagged maths / biology words) | ❌ Closed — folded into #10 so the same files are not in two open PRs |
| #10 | **Safety v2 + fill-in-the-blanks + OneShot + recap + Aaj ka plan + quick chips + new light/dark theme** (needs L-seed-2 after merge). Safety: 3-layer check in any language (patterns + OpenAI moderation + context judge), 5-step ladder with lock, unlock (adult 24 h / parent email for under-18), abuse covered, distress in any language, legal text updated. Includes the #9 fix | ✅ Merged 12 Nov — live. L-seed-2 done 14 Nov (database = **13,095**, 0 stale) |
| #13 | **B4 payments (web only)**: Razorpay checkout for Pro/Elite (1 or 4 months, prepaid, no auto-renew), webhook, plan end dates (expired pass → Free automatically), Pro→Elite day conversion, parent payment link for under-18s, receipt email, `/plans` page, Settings "Plan & billing", nothing shown inside the TWA app (+ server refuses orders from it), CSP for Razorpay, Terms/Privacy/Refund text updated (v2026-11-14). Off until L10 keys are set | ✅ Merged 14 Nov — **payments still OFF live** (checked 18 Nov: `/api/payments/plans` says `enabled:false, mode:off`) until L10 |
| #15 | **English everywhere + Study language + Admin dashboard** (+ payment hardening, already merged via #13). Founder-only `/admin` page: live students, NEET vs JEE, signups per day, paid plans, revenue, learning activity, AI cost, safety — only for emails in Render `ADMIN_EMAILS`, 404 for everyone else, emails masked (stacked on #13 + #14 — merging #15 also merges them): all app text English; Settings → Study language (Match my language / English / Hinglish) drives AI replies + OneShot; OneShot bilingual files (Nuclei in English first, rest falls back to Hinglish with a note); "Ratta (Must memorise)"; payment hardening (see §0) | ✅ Merged |
| #14 | **OneShot batch 2**: Kinematics, Laws of Motion, Work Energy Power, Moving Charges, EMI, AC, Ray Optics, Wave Optics (143 numeric checks, 62 NTA syllabus points) + "Yaad rakho" label for plain facts (fixes the 14 Nov "Galti" polish item, batch 1 too) | ✅ Merged 14 Nov |
| #11 | **JEE OneShot batch 1**: 8 new chapters (Electrostatics, Dual Nature, Atoms, Nuclei, Chemical Thermodynamics, Equilibrium, Matrices & Determinants, Definite Integrals) + proper superscript/subscript display | ✅ Merged 14 Nov — live (checked in the browser 14 Nov) |
| #16 | **4.5× faster under load** (chapter-list cache) + Node 22 pin + capacity plan + question prompt v2 | ✅ Merged 15 Nov |
| #17 | **Question bank audit + batch 3**: 68 wrong keys re-solved and fixed, 332 duplicates removed, 1001 new verified questions (533 tough; numericals computed in code, maths checked with sympy, current NTA chapters only). Bank 13,095 → 13,764 | ✅ Merged 15 Nov — **founder must run the seed with `--prune` (see L-seed-3)** |
| #18 | **A2 "Report this question"** on result review + Revision; founder panel on /admin (grouped, reasons, notes, Fixed/Dismiss); email alert at 3 reports | ✅ Merged 15 Nov |
| #19 | **Launch trust pack**: new public design (home, About, Pricing, Contact, legal pages with TOC), Delivery Policy, Contact form + founder inbox, Download my data, public stats, OpenAI disclosure ("generated with OpenAI's GPT models", no logo/partnership claim) | ✅ Merged — founder still fills `BUSINESS.address` + `phone` (Razorpay asks for them) |
| #20 | **OneShot Physics complete**: 11 new chapters (Units, Gravitation, Solids & Fluids, Thermal, Thermodynamics, KTG, Oscillations, Waves, Magnetism & Matter, EM Waves, Semiconductors) — all 25 Physics chapters | ✅ Merged 15 Nov |
| #21 | **OneShot Chemistry part 1**: 9 Physical + Inorganic chapters | ✅ Merged 15 Nov |
| #22 | **OneShot Chemistry part 2**: 8 Organic chapters incl. Biomolecules + Practical Chemistry | ✅ Merged 15 Nov |
| #23 | **OneShot Biology part 1**: 17 Class 11 chapters + "Key facts" tab label for Biology | ✅ Merged 15 Nov |
| #24 | **OneShot Biology part 2**: 13 Class 12 chapters | ✅ Merged 15 Nov |
| #25 | **OneShot JEE Maths part 1**: 11 chapters (algebra, trig, coordinate geometry, vectors) | ✅ Merged 15 Nov |
| #26 | **OneShot JEE Maths part 2**: 8 chapters (calculus, probability, statistics) | ✅ Merged 15 Nov |
| #27 | **OneShot audit + English for every page**: English versions of all 21 Hinglish-only chapters; 6 short early pages (Rotational Motion, Current Electricity, Chemical Bonding, Complex Numbers, Breathing, Cell Cycle) rewritten in full in both languages; powers like 2^(n) now render as superscripts; duplicate-card and tag-as-unit checks; fact fixes (primary follicles at puberty, ~30,000 human genes); ppm; JEE physical-chemistry experiments added to the Practical Chemistry page; this ROADMAP update | ✅ Merged 16 Nov |
| #28 | **Hinglish for every OneShot page**: Hinglish versions of the 77 English-only pages (Physics 11, Chemistry 17, Biology 30, Maths 19). All 99 chapter pages are now English + Hinglish; a Hinglish-mode student no longer sees the "Hinglish version on its way" note. Same formulas, worked examples, numeric checks and syllabus coverage as the English page | ⚠️ Closed 16 Nov — its squash commit `fac0e5d` reached `main`, but GitHub's merge got stuck on "Merge already in progress" and never sent the push event, so Render did not deploy. Replaced by PR #29 |
| #29 | **Make PR #28 live**: the Hinglish OneShot content is already in `main` (`fac0e5d`); this PR only records the incident here. Merging it creates a normal push to `main`, which makes Render deploy the latest `main` (with all 99 bilingual pages) | ✅ Merged 16 Nov (pushed to `main` because GitHub's merge button kept failing; GitHub marked it Merged) |
| #30 | **PYQs, part 1**: new PYQ section (`/pyq`: by paper — year → date & shift; by chapter), official NTA paper + NTA final answer key for every question, our own short explanations, KaTeX maths, figures. Builder `tools/pyq/build.py` refuses to publish unless EVERY answer matches NTA's final key. First paper: JEE Main 2026 · 2 Apr · Shift 1 (75 Q). Sources + status: `docs/PYQ_COVERAGE.md` | ✅ Merged 16 Nov (pushed to `main`; merge button failing) — live, Render + Vercel deployed `f89eb78` |
| #31 | **PYQ year label + JEE Advanced → "coming soon"** — (1) each PYQ card shows its exam, year, date and shift (e.g. "JEE Main 2026 · 2 April · Shift 1") in both the paper and the chapter view (founder, 16 Nov); (2) landing page + JEE PYQ page say "JEE Advanced: coming soon (after JEE Main results)", and the AI mentor no longer offers Advanced-depth extras; (3) **8 more JEE Main 2026 papers (all of Session 2: 2, 4, 5, 6, 8 Apr)** shown as NTA's original question/option images cut from the official paper (nothing re-typed), answers straight from NTA's final key, every question chapter-tagged; tap-to-zoom; "explanation coming soon" until we write them; (4) **8 JEE Main 2025 Session 2 papers** (2, 3, 4-S2, 7, 8 Apr — official PDFs from nta.ac.in, English copy of the bilingual paper) | ✅ Merged 16 Nov — live (Vercel deployed `53328b8`; images on jneetai.com return 200) |
| #32 | **PYQs, part 3: 20 more JEE Main papers** — JEE Main 2023 Session 2 (all 12 B.Tech shifts, 6–15 Apr; 1,079 Q) + JEE Main 2024 Session 1 (8 of 10 shifts, 27 Jan–1 Feb; 720 Q). Official PDFs from nta.ac.in, answers from NTA's final keys (new parser `tools/pyq/ntakey_rows.py` for the 2023 key), every question chapter-tagged. Questions on topics NTA has since removed (s-Block, Polymers, Mathematical Reasoning, …: 117) stay in their paper with a "Not in the current JEE Main syllabus" label and are left out of chapter lists. One question NTA's own file has no English copy of (6 Apr 2023 S2 Q1) is left out and listed. **Total: 37 papers, 3,074 questions** | ✅ Merged 17 Nov — live (images on jneetai.com return 200) |
| #33 | **PYQs, part 4: all of JEE Main 2022 + first NEET papers** — JEE Main 2022 (all 24 B.Tech shifts, June + July; 2,160 Q; new cutter `tools/pyq/nta2022.py` for NTA's 2022 "ItemCode"/option-letter printing + key parser `ntakey_2022.py`) and **NEET (UG) 2023 (code E1), 2024 (code T1, Supreme-Court-revised key of 26.07.2024) and 2025 (code 45)** = 580 Q, cut from NTA's booklet scans by `tools/pyq/neetscan.py` (every question number read back by OCR; count + order must match or the build stops) with `build_neet.py` + `neetkey.py`. NEET options are printed inside the question image → answer buttons (1)–(4). Removed-syllabus questions labelled, not in chapter lists. **Total: 64 papers — JEE 5,234 Q + NEET 580 Q** | ✅ Merged 17 Nov — live (NEET images on jneetai.com return 200) |
| #34 | **PYQs, part 5: filling the gaps — 54 more papers** — JEE Main **2024 S2** (6, 8, 9 Apr from prepp.in copies: host watermark filtered by `ntaimages.stamps` = image on ≥80% of pages at one spot; 4 + 5 Apr from copies without a text layer: `ntaocr.py` Tesseract text, every ID still = NTA key), **2025 S1** (all 10 Jan shifts from blank candidate response sheets, `ntaresp.py`, IDs = NTA key), **2026 S1** (all 10 Jan shifts, blank response sheets, key parser `ntakey_2026s1.py`), **2021** (24 of 26 shifts, Feb/Mar/Jul/Aug, keys per medium `ntakey_old.py`), **2020 Sep** (8 of 10), **NEET 2020 (E1) + 2021 (M1)** (typeset booklets → `neetscan.layout_text`). Spot-checked by solving: 2024-04-04 S1 Q1, 2025-01-22 S1 Q1, 2021-02-24 S1 Q2, 2020-09-02 S1 Q3, NEET 2020 Q2, NEET 2021 Q3 — all = key. **Total: 128 papers — JEE 10,394 Q + NEET 960 Q = 11,354 Q** | ✅ Merged 17 Nov — live |
| #36 | **Mixed full mocks + NTA-style exam screen** (founder 19 Nov): JEE mock Maths → Physics → Chemistry, per subject 10 PYQ + 10 bank MCQs + 5 PYQ numericals (+4/−1); NEET 15/15/30 PYQs per section; every PYQ = NTA image + "PYQ · exam · date · shift" label; only NTA-clear PYQs (ok, current syllabus, one answer); palette with NTA's 5 states, Save & Next / Clear / Mark for Review; review shows NTA images + typed vs NTA answer. 995/995 backend tests | ✅ Merged 19 Nov |
| #37 | OneShot audit + fixes (NEET 2025 + JEE Main 2026 papers; 69 items + 3 corrections, `docs/ONESHOT_AUDIT.md`) | ✅ Merged 19 Nov |
| #38 | UI polish pass 1 (floating buttons, one teal brand colour on auth pages, home shows PYQ count) | ✅ Merged 19 Nov |
| #39 | **All-India Mock** (every Sunday 8 AM–11:59 PM IST, same paper for all: 57/100 real PYQs + tough bank Qs, one sitting, review locked until close, rank by marks then time, codes not names, no prizes) · **Rank Predictor** (public `/rank-predictor`: JEE 19 shifts of 2026 + NTA curve → percentile + AIR range over 15,38,468; NEET 2026 + 2025 official counts → AIR range; sources listed) + "If this were the real exam" card after full mocks · **PYQs in chapter Revision** (choose "Real PYQs (NTA)", instant feedback incl. numericals). 1003/1003 backend + 37 rank tests | ⏳ Open — merge (no seed) |
| #51 | **Payments audit**: atomic early-bird seats (no seat 501), exact pass refunds, chargebacks (dispute lost → plan removed), price re-shown if it changed before checkout | ✅ Merged 24 Nov |
| #52 | **Auth audit**: atomic OTP attempts (no parallel brute force), "Log out of all devices", new-account caps (3/device, 10/network per day, hashed) | ✅ Merged 24 Nov |
| #53 | **AI bill guard**: `AI_PAUSED` kill switch (distress still gets helplines), Stop/failed streams counted in ₹ caps, founder email at 80%/100% of daily budget, new free accounts 3 AI doubts in first 24 h | ✅ Merged 24 Nov |
| #54 | **Numbers**: a test is scored once (double-tap/two tabs), Rank Predictor refuses impossible marks (NEET 717–719, JEE 297–299) | ✅ Merged 24 Nov |
| #55 | **Friendly errors**: no raw error text on the crash screen, auto-reload after a deploy (stale chunks), no Mongoose jargon | ✅ Merged 24 Nov |
| #56 | **Design polish**: Escape + phone Back close zooms/test palette, global reduced motion, keyboard doesn't cover inputs, tiny text → 10 px, footer links easier to tap | ✅ Merged 24 Nov |
| #57 | **Legal**: Turnstile + Listen voice listed, fair-use cap + early-bird + chargeback lines, Terms/Privacy v2026-11-24 with one-time re-accept popup; 13+ kept | ✅ Merged 24 Nov |
| #59 | Missing 24 Nov follow-ups (signup caps, day-one AI limit, Terms re-accept, footer) + utm/src saved at sign-up | ⏳ Open |
| #60 | Free Quick Mock backend (pool, guest attempt, server scoring, claim) | ⏳ Open |
| #61 | Free Quick Mock page `/free-mock` (CBT, result, claim after signup) | ⏳ Open |
| #65 | Payments: order race (flaky test), double refunds, seat leaks, reconcile `failed`, pass-on-Elite, Elite+pass AI cap | ⏳ Open |
| #66 | Learning: no PYQ/Explain during open All-India, WMS hides open All-India, revision answer lock, free-mock PYQ order + exam on signup + claim rollback, TTS consent | ⏳ Open |
| #67 | Auth: pre-signup takeover fix, IP+email login limits (shared mobile IPs), no-DOB AI lock, no localhost in prod | ⏳ Open |
| #68 | Data & scale: Mongo pool 50, leaderboard cache, light chat list, indexes (1,000-user load test) | ⏳ Open |
| #69 | UI: one Spinner/PageLoader style, boot screen for Slow 3G, Mistake Notebook error state, About page rewrite | ✅ Merged (0 open PRs on 1 Dec 2026) |
| #75 | AI study profile + AI memory in chat (FEAT-DEC 2+3), Settings → AI memory, Privacy line | ⏳ Open (6 Dec) — merge 1st of the chain |
| #76 | AI test coach, checked against our numbers (FEAT-DEC 4) + account purge deletes Mistake Notebook | ⏳ Open — stacked on #75 |
| #79 | Verified answers in chat: bank/NTA PYQ key wins; paused during open All-India (FEAT-DEC 5) | ⏳ Open — stacked on #76 |
| #80 | Fix: under-18 account becomes adult on the 18th birthday (AI unlocks) + this §0.5 update | ⏳ Open — stacked on #79 |
| #77 | Bug sweep 1: revision peek lock + parallel answers, no key in data export, parent-email cooldown, IST birthdays, per-account chat draft | ⏳ Open — independent |
| #78 | "Report this answer" on AI replies → /admin reports | ⏳ Open — independent |
| #81 | Admin audit log (`GET /api/admin/audit`) | ⏳ Open — independent |
| #82 | 44 px touch areas on phone (Send/Stop, sidebar, WMS, target exam) | ⏳ Open — independent |
| #83 | Server-side test deadline: All-India = start + duration + 2 min, after that only autosaved answers count; late practice mocks marked "late", out of trends | ⏳ Open (6 Dec) — merge after #77 and #80 |
| #85 | **Growth pack**: invite friends (code + `/r/CODE`, counts after email OTP + 1 test, 7 days Pro / 1 month per 3 friends), share score card (PNG + QR), creator codes (₹50 off passes, 15% commission report + CSV) | ✅ Merged 7 Dec — live (10 Dec check: no open PRs) |
| #88 | **All-India 75–80% PYQs + verify script + practice paper · Growth Coach ("My coach")** — founder runs `scripts/buildAllIndiaPaper.js` for 13 Dec (JEE + NEET) and 6 Dec `--practice` after merge | ⏳ Open (12 Dec) |
| #92 | **Closed All-India Mocks = practice past papers (auto) · English default study language** | ✅ Merged 12 Dec |
| #93 | **Audit 12 Dec**: Mistake Notebook (All-India lands without reopening, Revision wrongs saved at once, un-mark "fixed" + Undo, chapter/source filters), founder account restore in grace, data export + Mistake Notebook/coach notes, 404 noindex, 44 px taps, 390 px page sweep (`tests/e2e/sweep.*`) | ⏳ Open (12 Dec) |
| #94 | **Chat welcome tip** — small card, once per account (server `chatTipSeen`), bump `CHAT_TIP_VERSION` to show once more | ⏳ Open (12 Dec) |
| #95 | **Notes & Bookmarks** — question bookmarks (only after the key was seen) + "Revise these", tag filter, optimistic save, delete with Undo. Follow-up: add bookmarks to "Download my data" after #93 merges | ⏳ Open (12 Dec) |
| #96 | **Admin preview access** — email OTP + admin password (`ADMIN_PASSWORD_HASH`), 30-min session, 5-try lock, audit, no payments, admins off leaderboards. Founder: run `node scripts/makeAdminHash.mjs`, set the hash on Render | ⏳ Open (12 Dec) |
| #97 | **Rank predictor** — data re-verified vs NTA figures, confidence per result, known-point tests | ⏳ Open (12 Dec) |
| next | **Voice → Sarvam Bulbul V4 Flash** (FEAT-DEC 1): Listen uses Sarvam; OpenAI only as fallback until 6 Jan 2027 | ⏳ Open — founder adds `SARVAM_API_KEY` on Render, then merge |

### 📌 FOUNDER PENDING LIST — remind the founder every session (updated 26 Dec 2026)
Tick with the date when done. Claude: start every reply's status line by naming the next unticked item.

**Before ads (must)**
- [ ] Build All-India paper for **Sun 27 Dec** on the laptop, NEET + JEE (dry run first, then `--yes`): `node scripts/buildAllIndiaPaper.js --week 2026-12-27 --exam NEET` / `--exam JEE`. Then build every following Sunday by Wednesday.
- [ ] Brevo **Starter** ($9) — free is 300 emails/day incl. OTPs.
- [ ] MongoDB Atlas **Flex** (free M0: 512 MB, 100 ops/s, no backups).
- [ ] **UptimeRobot** (free): `https://api.jneetai.com/health` + `https://jneetai.com`.
- [ ] Deactivate creator code **TEST50**; put each creator's **email** in their contact box (blocks self-use).
- [ ] ImprovMX: support/privacy forward **only** to the Gmail (remove webhook URL + stray comma); delete the `*` catch-all. Server auto-reply skipped (webhooks are Premium) — Contact-form ack + /help cover it.
- [ ] Check the Telegram channel has the first 50 quizzes.
- [ ] Ads: CoinDCX → Gram → Telegram Ads (~₹3.5k) + direct channel posts (~₹1.5k); UTM per channel; numbers after 2 days.

**Dates**
- [ ] **31 Dec 2026 23:59 IST** — December referral offer ends (code shuts it automatically; check the card is gone on 1 Jan).
- [ ] **~15 Jan 2027** — cancel Vercel **Token Pass** (Holiday Bundle; keep Pro).
- [ ] **~20 Jan 2027** — library majors (zod 4, react-router 7, katex) in a separate PR.
- [ ] **20 Dec 2027** — renew the Brevo SMTP key used by Gmail "Send mail as" (also dies after 90 days unused).

**Later / when needed**
- Render 1c-2g ($25) when memory > 70% or ~300+ students at once. Atlas M10 at ~2–5k daily actives. ImprovMX Premium only if direct-email auto-reply is wanted. Helpdesk (Freshdesk/Zoho free) at 50+ support mails/day.
- Lawyer/CA: DPDP, GST invoice text, TDS 194H for creators. Join the Razorpay trusted-badge waitlist. Search Console "Validate fix".

### Live check 14 Nov 2026 (Claude, built-in browser in the founder's Claude desktop app, logged in by the founder as a student)
- Backend `api.jneetai.com/health` → ok; `/api/oneshot` → 401 without login (new code is deployed on Render). Vercel production = `9303da6`.
- Dashboard: "Aaj ka plan" shows the OneShot suggestion + Revision; OneShot tile shows "11 chapters" in NEET mode (Maths pages correctly hidden in NEET mode).
- OneShot list (11 in NEET mode) and Electrostatics page open; superscripts/subscripts render.
- Revision chapter list shows fill-in-the-blank counts (e.g. Rotational Motion 71 MCQs · 8 blanks) — blanks are live.
- Ask AI page opens (5 of 5 doubts). AI answers NOT tested — needs L3 (OpenAI key on Render).
- Small polish found: some OneShot cards put a plain fact under the "Galti" label (e.g. "1 C ke liye 6.25 × 10¹⁸ electrons") — fixed in PR #14: plain facts now show as "Yaad rakho" (lib.py moves them automatically).
- **How Claude checks the live site:** founder keeps the Claude desktop app open on the laptop; Claude uses its built-in browser (separate from Chrome, no personal logins). The founder logs in himself — Claude never types passwords.

### 🚀 LAUNCH SPRINT 19–25 Nov 2026 (founder, 18–19 Nov: "next week earnings shuru", budget ₹10–30k, price hike OK)
Live check 18 Nov: site up, bank 13,764 Q, 99 OneShots, 128 PYQ papers — **but payments OFF** (no Razorpay keys), so nothing can be sold yet.
Honest target (told to founder 18 Nov): 1,000 buyers in one week is not realistic with ₹30k (CAC must be < ₹30); week 1 = 50–150 buyers; **1,000 by JEE Main Jan 2027 exam** is possible with 20–30 pay-per-sale affiliates.

**Founder — said 19 Nov he will do these (tick each when done):**
- [ ] F1 **Razorpay account + KYC — start first** (activation can take days). Needs PAN, bank, business address + phone (also fill `BUSINESS.address` + `phone` on the Contact page). Then L10 steps (test keys → test purchase → live keys + live webhook), `ADMIN_ALERT_EMAIL`.
- [ ] F2 **L9** Vercel Pro ($20/mo) or Cloudflare Pages — Vercel Hobby is non-commercial.
- [ ] F3 **L7** Render Starter → Standard + Atlas Flex (backups) — free tiers sleep / cap at ~100 ops/s.
- [ ] F4 **Brevo Starter** — free plan = 300 emails/day ≈ 150–250 signups/day, OTP stops after that.
- [ ] F5 **L3** OpenAI key + credit on Render; confirm AI doubts answer on the live site.
- [ ] F6 ~~L2 Turnstile keys~~ (done 1 Dec 2026, captcha visible since #62), L5 `EMAIL_FROM` / `FRONTEND_URL`.
- [ ] F7 Reply to the 3 decisions below (prices, free vs paid, affiliate commission).

**Proposed sales plan (waiting for founder's 3 decisions — Claude builds after "go"):**
1. Prices → exam passes instead of monthly: **JEE Main Jan 2027 Crash Pass ₹499** (till 31 Jan 2027) · **JEE Main 2027 Full Pass ₹999** (till 30 Apr 2027) · **NEET 2027 Pass ₹999** (till the NEET exam); early-bird price for the first 500 seats (real counter), then +₹200. Market check 18 Nov: Competishun 50-mock series ₹1,499 (till 30 Apr 2027), PW Mission 100 crash ₹1,999; MARKS gives chapter-wise PYQs free.
2. Free vs paid: PYQs + OneShot stay free (the hook); paid = more AI doubts + timed full mocks with All-India rank + analysis. Fix Elite's 50 doubts/day at ₹349 (worst-case AI cost can pass the price).
3. Affiliates: creator code → student ₹50 off, creator ₹120 per sale (paid only after the sale); ₹5–10k for a few test shoutouts on JEE/NEET Telegram channels, scale only the ones that sell.

**Claude build list (target Sun 22 Nov):** ~~(0) mixed mock + NTA exam screen~~ — PR #36, 19 Nov 2026 · (a) exam passes + new prices + early-bird counter (payment rules in §0 unchanged) · (b) affiliate / referral codes + payout report on /admin (referral: 3 friends join → 1 week free) · (c) "All India Free JEE Main Mock — Sun 29 Nov": timed paper, rank list, WhatsApp score share · (d) free-vs-paid split + offer landing page · (e) parent payment link up front (most JEE students are under 18).
Profit per ₹499 pass ≈ ₹499 − ₹12 Razorpay − ₹120 affiliate − ₹30–60 AI ≈ **₹300**; 1,000 sales ≈ ₹3 lakh before fixed costs.

**Founder decisions 19 Nov:** (1) test series = new questions + real PYQs mixed; PYQs shown as NTA's image with exam + year + shift on it; (2) **All-India Rank** from a weekly All-India Mock (PYQs + toughest verified questions, NTA marking +4/−1, same paper for everyone, one attempt, server timer) — **no prizes for now**; (3) **margin rule: variable cost per sale (Razorpay + affiliate + AI + infra share) must stay well under 50% of the price** → affiliate as % (≈20% on ₹499, ≈15% on ₹999) instead of flat ₹120, per-student AI ₹ cap, PYQ explanations cached, diagrams drawn by code (no paid image AI); (4) **diagrams** wanted (OneShot + bank questions + "explain with a diagram" in AI chat) — plan: Chemistry structures from SMILES (RDKit / SmilesDrawer), Physics/Maths graphs + circuits + ray/FBD from code templates (SVG), flowcharts/cycles via Mermaid, Biology from Wikimedia Commons (licence + attribution checked) — est. 6–8 working days with helpers, after the 4 test features + payments. Pricing "go" still pending (monthly ₹249 + passes ₹499/₹999/₹999 proposed).

**Next after launch (proposed 19 Nov):** (i) PYQs into the question bank as image questions with NTA keys (+11,354 → bank ≈ 25k, code only, no re-typing); (ii) "Explain with AI" on every PYQ — the AI must reach NTA's key answer or the explanation is not saved; cached so each question is paid for once; (iii) new bank questions only from text files (cheaper than PDFs) of the founder's own / free-to-use material — never coaching books.

### LAUNCH TARGET: 25 Nov 2026 (founder decision, 15 Nov)
Founder: L3 OpenAI key, L7 Render Starter + Atlas, L9 hosting, L10 Razorpay (≈1 day), L2/L5, address + phone for Contact page. Claude: PR #19 trust pack → D83 → D79 numerical answers + D9 NTA exam screen → A4 diagnostic → A1 analytics → per-user rate limit → L8 smoke test on 24 Nov.

### Founder to-do after the 24 Nov audit (PRs #51–#57 merged + checked live 24 Nov: jneetai.com/terms shows the new lines, api plans endpoint answers)
- [ ] **Payments are OFF on the live site** (`/api/payments/plans` → `enabled: false`): add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` on Render (test keys first, then live).
- [ ] Razorpay → Webhooks: also tick `payment.dispute.created` and `payment.dispute.lost`.
- [ ] Render env: `AI_DAILY_BUDGET_INR` (e.g. 500) and `ADMIN_ALERT_EMAIL`. Emergency: `AI_PAUSED=1` stops all AI (remove it to turn AI back on). Optional tuning: `AI_NEW_ACCOUNT_DAILY` (3), `SIGNUPS_PER_DEVICE_DAY` (3), `SIGNUPS_PER_NET_DAY` (10).
- [ ] OpenAI dashboard → Limits: set a hard monthly budget.
- [ ] Watch for "Try again" complaints from Jio/Airtel users on launch day: the IP limit is 300 requests/min (shared mobile IPs). Raise only if real students hit it.
- [ ] Lawyer: under-18 parents were not asked to re-approve for the 24 Nov policy update (additive change) — confirm that is fine.

### Next session starts here (updated 15 Nov 2026, after PR #17)
000. **L-seed-3 (founder, laptop, after #17):** in `C:\Projects\JNEET-frontend\backend` run `git pull`, then `node seed/seedQuestions.js --prune` (dry run, ≈332 old copies listed), then `node seed/seedQuestions.js --prune --yes`. (15 Nov: the founder typed `ode` instead of `node` — PowerShell's red text was only "command not found", nothing changed.) After #18 merges no seed is needed.

00. **#13 and #14 merged 14 Nov (squash).** #15 was rebased onto main (the founder uses squash-merge — **rule: never stack a PR on another open PR; put follow-up work in the same PR or wait for the merge**). After #15: Render → add `ADMIN_EMAILS` = founder's login email → open jneetai.com/admin (Profile menu → Admin). No seed needed. Then on Render add `ADMIN_ALERT_EMAIL` (founder's inbox for payment alerts) along with the L10 Razorpay keys (test keys first). In Razorpay → Webhooks add `https://api.jneetai.com/api/payments/webhook` with events `payment.captured`, `payment.failed`, `order.paid`, `refund.processed` and the same secret as `RAZORPAY_WEBHOOK_SECRET`.
01. ~~**OneShot English versions** (D76-EN)~~ — done 15 Nov 2026 (PR #27): every OneShot page has an English version; 22 chapters also have Hinglish. ~~Hinglish versions of the 77 English-only pages~~ — done 16 Nov 2026 (PR #28): all 99 pages bilingual. Founder order 16 Nov: next PYQs, then diagrams. JEE Advanced OneShots come later (founder, 15 Nov).
0. **PR #14 (OneShot batch 2)** open → merge (no seed needed; Render redeploy is enough) → Claude checks the 20 OneShots in JEE mode live (19 in NEET mode).
0. **PR #13 (B4 payments)** open → founder merges → L9 (Vercel Pro / Cloudflare) → L10 Razorpay keys (test mode first) → Claude checks /plans live in the built-in browser and a test-mode payment end to end.
1. List open PRs (CLAUDE.md step 4).
2. Waiting on founder: L3 OpenAI key on Render, L2/L5/L6/L9, decision on D83 (hide vs delete out-of-syllabus questions; Claude recommends hide), confirm JEE Main 2027 S1 date (app says 22 Jan; some sites say 20 Jan per the 24 Oct bulletin).
3. Claude's next build order: (a) ~~**B4 payments**~~ (PR #13) — Razorpay web checkout for Free/Pro/Elite + webhook + plan quotas (no payment UI in the TWA app); (b) ~~OneShot batch 2~~ (PR #14) → next **OneShot batch 3** (Thermodynamics, KTG, Gravitation, Oscillations, Waves, Semiconductors, Units, Solids & Fluids, Thermal Properties, Magnetism & Matter, EM Waves); (c) D83 once decided; (d) ~~A2 report-question button~~ (PR #18), A4 diagnostic test.
3b. Small founder items from the 11–14 Nov chat (re-read 14 Nov): (i) accent — mockup used indigo, app keeps NEET teal / JEE indigo; founder to say if NEET should also be indigo; (ii) delete the old `phone-ops` branch on GitHub (website → Branches); (iii) keep a backup copy of the Play Store signing key folder (`C:\CProjectsJNEET_AIplaystore-signing-key`) on a pen drive / Drive — never delete it; old folders `C:\backend`, `C:\frontend`, `C:\Projects\JNEET_AI*` can be removed later; (iv) after these features the founder sends question batches in the D80 plain-text format (no coaching-book content); (v) screenshots cost the chat image limit — prefer text output files.
4. Month-end launch plan + honest earnings estimate were given to the founder on 13 Nov (launch ~1 Dec, beta 50–100 students first, free Sunday live mock as the hook, "JEE Jan Crash Pass" ₹299–499).

### Capacity & scaling plan (load test 14 Nov 2026)
- **Measured** (local, backend pinned to 1 CPU core, 500 test accounts, realistic mix of 8 student GET routes, zero errors): before the fix ~200 req/s; `/api/test/chapters` scanned the whole bank on every call (~300 ms) → now cached 10 min (PR #15) → **~900 req/s, p99 ≈ 50 ms at 20 parallel connections, ≈ 310 ms at 150**. An active student makes roughly 1 request per 15–30 s, so one CPU core ≈ several thousand students online at the same time; AI answers are limited by OpenAI and the daily AI budget, not by our server.
- **Real bottlenecks today (free tiers):** Atlas M0 (~100 ops/sec, 512 MB, no backups) · Render free (0.1 CPU, sleeps) · Brevo free (300 emails/day — signup OTP + login code + password reset; ~150–250 signups/day max) · Vercel Hobby (non-commercial).
- **Before launch (must):** Render Starter → Standard (1 CPU, 2 GB) · Atlas Flex ($8–30, 500 ops/sec cap, 5 GB) · Brevo Starter (no daily cap) · Vercel Pro or Cloudflare Pages (L9).
- **~10k active students:** Atlas M10 (dedicated, backups) · Render Pro (2 CPU) or 2× Standard behind Render's load balancer — then move rate limits to a shared store (Redis/Key Value or Mongo), because the limiter is in memory per instance · OpenAI usage tier rises with spend.
- **~1 lakh:** M20/M30 + read-heavy caching, 3–4 instances, CDN for static/OneShot JSON, queue for emails. Code changes needed then: shared rate-limit store, per-user (not per-IP) API limit for carrier NAT, background jobs run on one instance only.

### Issue log (so it never repeats)
| Date | Issue | Root cause | Fix / rule |
|---|---|---|---|
| 22 Dec 2026 | Founder decisions after the pre-launch audit | Open questions from #120–#122 | Terms/Privacy version → 2026-12-22 (Dec referral + pass rules; students re-accept once). Creator can't use own code (email in creator contact). WMS: skipped = "not attempted", never wrong; chapters skipped ≥40% (5+ Qs) flagged, AI coach asks kindly why. Admin data export is POST (email never in URL). Library majors (zod 4, react-router 7, katex) → after launch |
| 21 Dec 2026 | **Pre-launch audit (3 PRs: A auth/UI/brand/dates, B payments/rank/analytics, C AI coach/security)**: AI chat profile cached 5 min (stale after a new test), no exam/days-left or real mistake items in it; Checkout text said "Pro · 5 months" for passes; pass named "NEET UG 2027 Pass"; extend window opened at the exact minute, not the IST day shown; percentile "100.000" below 300 marks + unit-exact AIR; NEET/JEE mistakes mixed; JEE S2 (2–7 Apr) still marked tentative; NEET countdown to 9 AM not 2 PM; signup age by UTC not IST; "JNEET+" without "AI" in 7 places; 2 lint errors; self-symlink `backend/node_modules` committed | Cache keyed on latest attempt/mistake `updatedAt`; exam line + recent mistakes + coaching loop in persona; IST rounding on both sides; `formatPercentile`/`formatRank`; `examMode` filter; dates from NTA bulletin 24 Oct 2026 | **Rule:** every cache that feeds the AI or analytics must be keyed on the data it summarises; every date shown is IST on both sides; a test per fix. Major dep upgrades (zod 4, react-router 7, katex) left for a separate PR |
| 20 Dec 2026 | **Payments audit #3**: (1) a Pro/Elite/pass holder could buy the same plan again any time (new founder rule: same plan locked, "Extend your plan" only in the last 7 days); (2) receipts and UI called a pass "Pro"; (3) a pass refunded after an Elite upgrade took back raw days, not value; (4) a partial refund cancelled the whole creator commission and refund.created + processed were not counted once; (5) test-mode payments counted as revenue (mode not saved); (6) verify could show the old plan while the webhook was mid-apply | (1) only "higher plan" and "same pass" were checked; (2) name came from the tier; (3) pass branch ignored the tier change; (4) no refund-id ledger; (5) no `mode` on Payment; (6) no wait for the other worker | Server 409 `EXTEND_TOO_EARLY` + `planView()` (planName/extendFrom/canExtend) used by /me, Parent page, Plans, Settings, ProfileMenu, Home banner; `Payment.mode`, `refundIds`, `refundedAmount`; revenue = live only, net of partial refunds. Tests in `payments.test.js` ("20 Dec audit") |
| 20 Dec 2026 | Razorpay test payment OK (webhook 200, one 500 = planned retry on a same-second duplicate event). Found: a student who already owns the NEET/JEE pass could buy it again (extra days after the exam = wasted money) | No "already owned" check for passes | Server refuses with `PASS_ACTIVE`; Plans shows "Pass active till …". **Rule:** never sell something the student already has |
| 28 Nov 2026 | **Launch audit #2 (4 read-only helper audits → PRs #65–#69)**: 2nd Razorpay order on double tap (flaky test), refund webhooks taking days back twice, refunded early-bird seats lost; PYQ answers reachable during an open All-India Mock; revision answers re-answerable; pre-signup account takeover; Jio/Airtel shared IPs locked out of login; no-DOB accounts had AI; leaderboard + chat list too heavy at 1,000 users; spinner invisible in light mode, blank page on Slow 3G | Checks done before the lock; non-atomic status flips; no exam-time lock on PYQ/Explain; per-IP-only limits; password kept from an unverified signup; full-collection loads; white-only spinner, empty #root | Re-check after lock; atomic `markRefunded`; `blockDuringAllIndia`; one answer per revision question; signup ticket + replace stale unverified signup; IP+email limits; DOB required for AI; Mongo pool 50 + leaderboard cache + light chat list + indexes (1,000-user local load test: 0 errors); one Spinner/PageLoader style + boot screen; About rewritten with real facts only. **Rule:** any check that guards money, answers or accounts must be repeated inside the lock / done atomically |
| 24 Nov 2026 | **Full launch audit (PRs #51–#57)** beyond payments: OTP 5-try limit bypassable with parallel guesses; Stop button made AI answers cost ₹0 in caps; no AI kill switch; tests could be scored twice; crash screen showed raw errors; overlays ignored Back/Escape; one person could farm free AI with many accounts | Read-then-save counters; cost written only on success; no central switch; no submit lock; dev text left in UI; no shared overlay hook; no signup caps | Atomic `$inc` claims everywhere a limit is counted; estimated cost on abort/error; `AI_PAUSED` + budget alerts; `submittingAt` lock; `useOverlayClose`; device/network caps + 3 AI doubts on day one. Verified: backend 1050 tests, frontend 42, Playwright full flow on phone + laptop, 7 pages × 5 widths × light/dark. **Rule:** any counter that guards money or access must be an atomic DB update, never read → +1 → save |
| 24 Nov 2026 | **Payments audit**: (1) early-bird ₹599 could go to more than 500 buyers at once (seats counted only after payment); (2) a full refund of a pass removed only ~90 days; (3) chargebacks were ignored | (1) price picked from a count of *paid* orders, no reservation; (2) refund used monthly value maths for a fixed-date pass; (3) no `payment.dispute.*` handler | Atomic `SeatCounter` — a seat is held when the order is made, freed after 30 min unpaid / new order / gateway error; a late-paid ₹599 order is honoured + flagged. Pass refund takes back the exact time it added and resets deep analysis. Dispute opened → founder alert; dispute lost → plan removed. Plans/ParentPay re-show the price if it changed before checkout. Tests: seat race 498/499/500/501, refunds, forged webhook. **Rule:** every limited offer must reserve atomically at order time |
| 18 Nov 2026 | **97 founder-sent JEE "master" PDFs were reconstructions, not NTA files**; placing NTA's key by question order gave mostly wrong answers on 23 new shifts | PDF metadata: "reconstructed question paper; NTA preview layout", made by a "Question paper compositor" (PyMuPDF). Question + option order differ from NTA's. On 38 shifts we already had, the order matched (2,982/2,982), which hid the problem; helpers solving ~250 MCQs on the new shifts caught it | Nothing went live; work kept outside the repo. **Rule:** before using any PDF, read its metadata (producer/creator/subject) and require printed Question IDs (or a response sheet with IDs) that match NTA's key; never place answers by order alone |
| 16 Nov 2026 | **PR #28 merge stuck on "Merge already in progress"; app showed no change** | GitHub wrote the squash commit `fac0e5d` to `main` but never finished the merge: the PR stayed "Open", no PushEvent was recorded, no Actions run or Vercel/Render deploy started on that commit. Our files were fine (156 files, all checks green, no conflicts) | PR #28 closed; PR #29 (small ROADMAP change) merged to send a fresh push so Render deploys `main`. **Rule:** after every merge, check the PR says **Merged** and Render shows a deploy for the new commit; if GitHub hangs, don't press Merge again — close the PR and merge a fresh one, or use Render "Manual Deploy → Deploy latest commit" |
| 13 Nov 2026 | **Question bank still serves topics NTA removed** (found while writing OneShots): 92 of 117 Nuclei questions are radioactivity / half-life; whole chapters Hydrogen, s-Block, States of Matter, Surface Chemistry, Polymers, Chemistry in Everyday Life, Metallurgy, Mathematical Reasoning, Linear Programming are still in the JEE bank | Bank was built from older (pre-2024) syllabus lists | **Not changed yet — founder to decide (D83).** OneShots follow the current NTA syllabus only and say so on the page. **Rule:** every new chapter/question is checked against the current NTA syllabus first |
| 12 Nov 2026 | **18+ filter could warn/pause a student for a maths or biology question** | `18+` tag matched "18 + 4√2" when the message also said "show"; standalone words with study meanings (cock, nude, tits, incest, Lund) were in the explicit list | PR #9: `18+` only as a tag (not before a number/variable), study words removed or narrowed, 16 new test cases. **Rule:** every new pattern needs a "must stay clean" test from the syllabus (Biology, Maths, Physics) before it ships |
| 12 Nov 2026 | Seed `--prune` listed 3,471 old questions, not the expected 2,883 | Seed matches on exam + subject + chapter + text, so every question whose chapter was renamed (e.g. "Mechanical Properties of Solids" → "…of Solids and Fluids") got a new copy and the old copy became "stale" | Expected. **Rule:** before `--prune --yes`, check `Questions now in the database` − stale = number of questions in the JSON files; run `--yes` right after the dry run so students never see both copies |
| 12 Nov 2026 | Founder's laptop had only old copies (`C:\backend`, `C:\frontend`, `C:\Projects\JNEET_AI*`, June–Aug) | Code was never cloned with git | Fresh clone at `C:\Projects\JNEET-frontend` (git, `main`); `backend\.env` holds only `MONGO_URI` copied from Render. **Rule:** always run commands from `C:\Projects\JNEET-frontend`, after `git pull origin main` |
| 11 Nov 2026 | Many answer keys wrong; explanations said "option index 2… discarded"; 2,000+ repeated questions; same chapter under 2–3 names | Generated questions were saved without checking that the key matched the worked answer; near-identical rewrites were all kept | PR #6: every flagged question solved again (sympy/brute force for numericals); keys fixed or question deleted; near-duplicates removed; new test `seedQuestions.test.js` blocks bad shape, duplicate options, duplicate text and self-contradicting explanations. **Rule:** a question enters the bank only after its answer is computed/verified, and the bank test must pass |
| 11 Nov 2026 | PR #5 showed "Checks failed", then "merge conflicts" | CI: GitHub's runner could not reach Ubuntu's servers while installing the test browser (not our code; re-run passed). Conflict: PR #4 changed the same ROADMAP lines and was merged separately | Re-ran CI; merged `main` into the branch. **Rule:** never put the same file change in two open PRs |
| 11 Nov 2026 | **CRITICAL: anyone could log in to any verified account** | `/verify-email` logged the caller in when the email was already verified, without checking the code | Fixed in PR #5 (now 409 "already verified, please log in", no session) + regression test |
| 11 Nov 2026 | Notes / chat search crashed (500) on `?q=a&q=b` | Query param arrived as an array | Only plain strings used, capped at 100 chars (PR #5) |
| 11 Nov 2026 | Same question could appear twice in one test; full mock mixed all subjects | `$sample` can repeat; bank has 208 same-text copies; whole paper shuffled together | Unique by id + text; full mock in NTA sections Physics → Chemistry → Biology/Maths (PR #5) |
| 11 Nov 2026 | Chat logo cut off at the top; header/input hidden on phones; lag while answering | Fixed-height centred empty state; `100vh` + `scrollIntoView` scrolled the page; re-render per token | `min-h-full`, `100dvh`, scroll only the list, one render per frame (PR #5) |
| 11 Nov 2026 | WMS/Analytics showed "4% accuracy" for 6 right of 20 answered | Skipped questions counted as wrong in "accuracy" | Ring renamed "Score"; true accuracy (correct ÷ answered) shown (PR #5) |
| 11 Nov 2026 | Known, not fixed yet | `zod` 3 memory-exhaustion advisory (needs zod 4 migration; risk limited by the 256 KB body cap + array limits); `react-router` 6 advisories (open-redirect via user-supplied paths / SSR — the app passes no user paths, no SSR); fixing both needs major upgrades | Plan a zod 4 + React Router 7 upgrade after launch |
| 11 Nov 2026 | Round "J" avatar still shown next to sender in Gmail | That avatar is Gmail's sender picture, not the email body; the in-email logo works | Free fix: Google Account on `no-reply@jneetai.com` (via free forwarding) with the logo as profile photo. Paid fix later: BIMI + CMC (~$650–990/yr) |
| 11 Nov 2026 | Email logo still not showing | PR #2 still open (not merged) | Same fix: merge PR #2 |
| 8 Nov 2026 | Email logo not showing | Code was in PR #2, which was never merged | Merge PR #2. **Rule:** every reply that ships code ends with "Live after you merge PR #N", and every session starts by listing open PRs |
| Oct 2026 | OTP emails not arriving | Brevo IP blocking + unauthenticated domain + Gmail sender | Domain authenticated, sender verified, IP blocking off |
| Oct 2026 | Seed script would crash | Six empty `*-batch2.json` files | Script skips empty files (PR #2) |

---

## 1. Launch checklist (still pending)

- [x] **L1** Merge PR #2 (captcha + email logo + seed script skips empty files) — merged 11 Nov 2026.
- [x] **L-seed** Seed after PR #6 — done 12 Nov 2026 from the laptop (`C:\Projects\JNEET-frontend\backend`): `node seed/seedQuestions.js --prune` (3,471 stale listed, 16,439 total) then `--prune --yes` (3,471 deleted, **12,968** left).
- [x] **L-seed-2** (done 14 Nov 2026 from the laptop: 13,095 / 13,095 seeded, 0 stale — every file count matched the repo) Seed after PR #10 (127 fill-in-the-blanks): same laptop folder → `git pull origin main` → `node seed/seedQuestions.js --prune` (expect total **13,095**, stale 0) → `--prune --yes`.
- [x] **L2** (done 1 Dec 2026 — keys on Vercel + Render, captcha live) Cloudflare Turnstile: site key → Vercel `VITE_TURNSTILE_SITE_KEY` (redeploy); secret → Render `TURNSTILE_SECRET_KEY`. Test login / register / forgot-password.
- [ ] **L3** OpenAI key + $10 credit on Render (`OPENAI_API_KEY`), confirm model IDs (`gpt-6-luna`, `gpt-6.1-sol`), run `node scripts/ai-eval.mjs` and read the 6 answers. *AI chat does not work without this.*
- [x] **L4** (done — 10 Dec 2026 check: `api.jneetai.com/health` → ok) `api.jneetai.com` custom domain on Render + DNS at Hostinger (need nameserver screenshot) → Vercel `VITE_API_BASE_URL=https://api.jneetai.com/api` → Render `COOKIE_SAMESITE=lax`.
  - 12 Nov 2026: Render part done — `https://api.jneetai.com/health` answers over HTTPS (UptimeRobot "Up"). Still to do: Vercel `VITE_API_BASE_URL` + redeploy, then Render `COOKIE_SAMESITE=lax`.
- [ ] **L5** Render: `EMAIL_FROM=no-reply@jneetai.com`; `FRONTEND_URL` order `https://jneetai.com,https://www.jneetai.com,https://jneet-frontend.vercel.app` (first entry drives email links + logo).
- [ ] **L6** Legal details in `frontend/src/legal/content.js` → `BUSINESS`.
- [ ] **L7** Atlas Flex (backups), Render Starter ($7, no spin-down), UptimeRobot, Sentry.
  - [x] UptimeRobot — done 12 Nov 2026: "JNEET backend" (`https://api.jneetai.com/health`) + "JNEET website" (`https://jneetai.com`), 5-min checks, email + phone push. The 5-min pings also keep the free Render backend awake (one service ≈ 720–744 of the 750 free hours/month — keep no other free Render service).
- [ ] **L8** Production 10-minute smoke test.
- [ ] **L10** Payments go-live (after PR #13 merge; do **L9** first — Vercel Hobby is non-commercial): Razorpay account + KYC → Dashboard **Test mode** first → Settings → API Keys → Render `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET` → Webhooks → URL `https://api.jneetai.com/api/payments/webhook`, events `payment.captured`, `order.paid`, `payment.failed`, `refund.processed`, a secret → Render `RAZORPAY_WEBHOOK_SECRET` → Render `ADMIN_ALERT_EMAIL` (founder's inbox) → turn on 2-factor login in Razorpay and confirm the settlement bank account → test-mode purchase on jneetai.com/plans → then swap to **Live** keys + a live webhook. Optional prices (whole rupees): `PRICE_PRO_1M` (199), `PRICE_PRO_4M` (699), `PRICE_ELITE_1M` (349), `PRICE_ELITE_4M` (1199). Without the keys the site says "Paid plans open soon". With `rzp_test_` keys the Plans page shows a "Test mode" banner.
- [ ] **L9** Before paid plans: Vercel Hobby is **non-commercial only** → move to Vercel Pro ($20/mo) or Cloudflare Pages (free, commercial allowed).
- [x] **SEO-2** Search pages — done 22 Nov 2026: `/jee-main-mock-test`, `/neet-mock-test`, `/jee-main-pyq`, `/neet-pyq` (static HTML + visible FAQ, content in `frontend/src/seo/seoContent.js`), footer "Practice" links, better home title/description, visible FAQ on rank pages. Rank Predictor: new "I know my percentile" mode (JEE) + All-India Mock CTA.
- [x] **DATE-1** Exam countdown dates checked 22 Nov 2026: JEE Main 2027 S1 was 22 Jan → **20 Jan 2027** (NTA bulletin 24 Oct 2026; days 20–24, 28 Jan). S2 April, NEET 2027 not announced (2 May kept as "tentative"). Update `frontend/src/config/targetExams.js` + `backend/config/targetExams.js` + `seoContent.js` together when NTA announces.
- [x] **SEO-1** Free Rank Predictor as Google pages — done 22 Nov 2026 (PR #39): `/rank-predictor`, `/jee-main-rank-predictor`, `/neet-rank-predictor` get static HTML at build (own title, description, canonical, FAQ JSON-LD; `frontend/seoPages.js`), `sitemap.xml`, robots `Sitemap:` line. After merge: founder adds jneetai.com to **Google Search Console** (DNS TXT at Hostinger) → submit `https://jneetai.com/sitemap.xml`.

### Legal / privacy / security gaps found in chat review (22 Nov 2026) — I am not a lawyer/CA; founder confirms with one
- [x] **LG1** (done 22 Nov 2026: public footer already had it; added to Terms §, PYQ badge tooltip and every SEO page FAQ) "Not affiliated with NTA" line in the site footer and on every page that shows PYQs / "NTA-checked" (only About + Rank Predictor have it now). Never use the NTA logo.
- [x] **LG2** (done 22 Nov 2026: Terms §11 + Refund §5, static HTML regenerated) Grievance officer name + email + 30-day reply promise on Terms + Refund pages (Consumer Protection (E-Commerce) Rules 2020; Razorpay also checks this). Privacy page has it, Terms/Refund don't.
- [ ] **LG3** Early-bird seat counter must be real (server count). No fake timers / "only 3 left" (CCPA Dark Patterns Guidelines 2023). Prices shown must be final (incl. GST once registered).
- [x] **LG4** (already enforced in paymentController — under-18 gets "send the link to your parent"; keep it for passes) Under-18: pass purchase only through the parent payment link + parent consent (DPDP Rules 2025). No names on All-India rank lists (codes only — done in PR #39).
- [x] **LG5** (built 7 Dec 2026 — CA/lawyer still to confirm the terms) Creator codes in `/admin` → Creator codes: name, code, % (default 15), contact, active, **18+ confirmed** checkbox. Exam Passes only: student ₹50 off, computed **on the server** when the order is created and stored on the order (`listAmount`, `discount`, `affiliateCode`); commission = % of the amount actually paid → pending → payable 7 days after payment → paid (founder marks; no automatic payouts); any refund / lost chargeback cancels it (already-paid ones show "recover ₹…"), an open dispute holds it. Report: sales, refunds, commission due, CSV (formula-safe). A friend invite code is refused at checkout (one code per order). Creator link `/r/CODE` saved on the student at sign-up (`affiliateRef` + `signupSource`). Privacy + Terms lines added. Tests: `affiliates.test.js`; Playwright `tests/e2e/growth.spec.js`. Affiliates/ambassadors: draft terms in `docs/AFFILIATE_TERMS.md` (22 Nov 2026, CA to confirm); creators must label posts "#ad / paid partnership" (ASCI influencer rules). Ask CA about TDS (sec 194H) once a creator's yearly commission crosses the limit. No coaching names/logos on flyers, no "best/No.1" claims.
- [ ] **LG6** GST: register when yearly sales near ₹20 lakh (or earlier if CA says so for online services). Keep invoices from Razorpay.
- [ ] **LG7** Diagrams: record started in `docs/ASSETS.md` (22 Nov 2026) — founder fills the JEE image tool name. AI-made JEE images (no licence file) — keep a record of which tool made them (most allow commercial use; check its terms). No NCERT/coaching scans. Wikimedia images need credit line + licence.
- [ ] **LG8** Codex / any AI tool on the laptop: it can read `backend/.env`. Never let it commit; check `git status` before every push; `.env` must stay in `.gitignore`. If a key ever lands in a commit → rotate it the same day.
- [ ] **LG9** Data-breach plan: if user data leaks, email users + report to Data Protection Board (DPDP) — write a 5-line runbook in `docs/`.
- [ ] **LG10** School visits: principal's written OK; never collect phone numbers on paper; QR only.

### Pricing decision — FINAL (founder "go" 24 Nov 2026, built in PR #47)
- [x] **PR1** Pro ₹199/mo · Elite ₹349/mo · JEE Main 2027 Pass ₹699 (early-bird ₹599, first 500 real seats, till 30 Apr 2027) · NEET UG 2027 Pass ₹999 (till 31 May 2027). Passes = Pro + deep analysis. Monthly AI ₹ cap: Free 10, Pro 50, Pass 30, Elite 100. Affiliates (15% on passes) still to build.

### Diagrams received 22 Nov 2026 (ZIPs, not in repo yet)
- [x] **DG1** Diagrams live in OneShot + chat — done 22 Nov 2026: 986 checked diagrams (Biology 435, Physics 250, Chemistry 129, Maths 172) across 96/99 chapters, WebP in `frontend/public/diagrams/`, index `diagrams/index.json` + `backend/content/diagrams.json`. OneShot gets a "Diagrams" tab (tap to zoom). AI Mentor: "diagram se samjhao" attaches the best matching diagram below the answer (`services/diagrams.js`, no image-AI cost). From 1,231 files: 0 exact duplicates, ~230 same-topic copies merged, 12 wrong/garbled dropped, 34 out-of-syllabus (digestion, transport in plants, solid state, metallurgy, surface chem, eye/ear) not shipped. Thumbnail-level visual check only — label-by-label review continues as students report.
- [x] **DG2** Diagram gap-fill — done 23 Nov 2026: +39 (Some Basic Concepts, p-Block, Alcohols-Phenols-Ethers, Amines, FBDs, g vs altitude/depth, Newman, antigen–antibody, Venn) → **1,025 diagrams, 99/99 chapters**. Rejected ~54 files of the founder's "Coverage Expansion Batch 01": AI tool made empty templates ("Input → Mechanism → Output" boxes) and fake graphs (same sine wave titled chromatography/equilibrium/trig; a circle titled Kepler ellipse). Rule: never ship a diagram without looking at it.
- [x] **F-ELITE** Deep test analysis — done 23 Nov 2026 (PR #43): Elite only: accuracy, negative marks, time per question/subject (test screen now records seconds per question), 5 weakest chapters with OneShot link, PYQ vs practice accuracy, last 6 tests trend, rule-based action plan. No AI cost.
- [x] **F-EXPLAIN** "Explain with AI" on PYQs — done 23 Nov 2026 (PR #43): Pro + Elite. AI reads NTA's image and must end with FINAL; saved only if it matches NTA's key (2nd try on the deep model), else "not available" and the doubt is given back. Cached per question + language for all students. Shown in test review, revision feedback and the Mistake Notebook.
- [x] **SEC-AIM** All-India submit no longer returns the answer key in its response while the mock is open (found + fixed 23 Nov 2026, PR #43).
- [x] **QB-JEE-1** JEE question bank add — done 23 Nov 2026 (PR #44): founder's ZIP (448 JEE questions) → **315 added** (`seed/questions/jee-bank-nov23.json`), every key checked by hand. Removed: Batch 08 (template junk, e.g. "E=hν=0 J", options like 3.4649999999999994), 40 exact + near duplicates, 1 wrong key fixed (logK=4), 2 wrong/out-of-syllabus, 4 out-of-syllabus chapters (solid state, environmental, practical). Options reshuffled (file had answer B/A bias). LaTeX now renders in bank questions. 10 PDFs rejected: MathonGo/Collegedunia retyped AIEEE 2002–2011 + 1 reconstructed paper — not NTA, no Question IDs, coaching copyright. Bank total now 14079.
- [x] **LOCK-EXAM** done 24 Nov 2026 (PR #47): paid plan/pass tied to the exam at purchase; no switching while active; free accounts once a week; NEET account can't buy JEE pass.
- [ ] **STAGING (founder asked 23 Nov 2026):** test every change before students see it — Vercel preview link per PR (free) + Render staging backend + separate Atlas DB; founder and Claude check the preview, then merge. Student feedback/report inbox visible in /admin.
- [x] **CHAT-RESET** done 24 Nov 2026 (PR #46): chat opens again by itself when the daily limit resets (midnight IST) or a pause ends — timer + check when the phone wakes; typed draft survives back swipe / reload; "couldn't load" screen now student-friendly (no dev tip, invisible title fixed) and retries itself.
- [x] **RANK-2** done 24 Nov 2026 (PR #46): NEET "I know my percentile" mode (rank from NEET 2025's 22,09,318 candidates); both exams show Marks / Percentile / "No marks yet? Take the free mock".
- [x] **FREE-MOCK** done 24 Nov 2026 (PRs #60 backend, #61 page): no-signup **Free Quick Mock** at `/free-mock`. JEE 30 Qs / 60 min (10 M/P/C, 6 numericals), NEET 45 Qs / 45 min (11/11/23). Pool per exam = list of ~500 servable PYQs + up to 500 hardest bank Qs (no copy). Server-side guest attempt (httpOnly `jneet_guest` cookie), +4/−1 scored on the server, guests never get answers/solutions. Result: score, accuracy, subject-wise, time, top 3 weak chapters, est. rank. Signup (same exam) moves it into the account → answers + Mistake Notebook. Anti-bot only: Turnstile, 60 starts/IP/hour, `FREE_MOCK_STARTS_PER_MIN` (300). utm/src kept through signup (PR #59). Next: link it from the home page, nav and Instagram bio.
- [x] **RANK-3** done 24 Nov 2026 (PR #48): Rank Predictor card on the Dashboard (opens the JEE or NEET predictor by exam); public pages show "Back to dashboard" instead of Log in / Start free when logged in.
- [x] **VOICE** done 24 Nov 2026 (PR #47): Elite "Listen" on AI answers — gpt-4o-mini-tts on tap, mp3 cached 3 days, counted in the monthly cap.

### Founder "go" 1 Dec 2026 — 5 features, small PRs in this order (FEAT-DEC)
- [x] **1 VOICE-SARVAM** — done 1 Dec 2026: `services/ai/tts.js` → Sarvam **Bulbul V4 Flash** (`bulbul:v4-flash`, ₹20 / 10k chars, REST max 2,500 chars → split at sentence ends, 2 requests at a time, mp3 joined). One voice `ishita_enhi_companion` (code-mixed English+Hindi persona; change with Render `SARVAM_TTS_SPEAKER`, no deploy). Devanagari → `hi-IN`, English/Roman Hinglish → `en-IN` (English numbers/units). `enable_preprocessing` on; our own formula/unit reader ("9.8 metre per second squared", "1.6 into ten to the power minus 19 coulomb", "v naught"). 1 retry on 429/5xx/timeout, then OpenAI fallback (only before 6 Jan 2027, not cached), else "Voice is busy". AiUsage: ₹ per character (failed chunks still counted); clip refused if it would pass the monthly ₹ cap; >2.5 MB refused. Elite only + parent-consent lock unchanged. Privacy: Sarvam AI listed. Tests: `tests/tts-sarvam.test.js` + Playwright `tests/e2e/voice.spec.js` (phone + laptop, fake Sarvam via `backend/scripts/e2e/voice-server.mjs`).
  - [ ] **Founder:** Render → Environment → add `SARVAM_API_KEY` (dashboard.sarvam.ai → API keys) → Save. Then Claude checks Listen live on an Elite account (English, Hindi, Hinglish answer) — real voice not heard yet, only the fake server.
  - [x] **VOICE-LANG** — done 1 Dec 2026: Listen speaks every chat language Sarvam v4 Flash accepts. Script → `language_code`: Devanagari `hi-IN` (Marathi words → `mr-IN`), Bengali `bn-IN`, Gujarati `gu-IN`, Gurmukhi `pa-IN`, Odia `od-IN`, Tamil `ta-IN`, Telugu `te-IN`, Kannada `kn-IN`, Malayalam `ml-IN`; English / Roman Hinglish `en-IN`. One voice each (Sarvam v4 Flash voice list, 1 Dec 2026): mr `ishita_mr_conversational`, bn `roopa_bn_conversational`, gu `pooja_gu_conversational`, pa `harpreet_pa_narration`, ta `gokul_ta_narration`, te `kavitha_te_conversation`, kn `chaitra_kn_conversation`; en/hi/Hinglish keep `ishita_enhi_companion` (Render `SARVAM_TTS_SPEAKER` overrides only these). **ml + od: Sarvam lists NO v4 Flash persona** (codes accepted, docs say audition first) → default voice for now. Urdu / other scripts → "Voice isn't available for this language yet." before any paid call. Cache key = language + speaker + text.
    - [ ] **Founder/Claude after the key is on Render:** listen once to Malayalam + Odia + Tamil answers; if ml/od sound wrong, switch them off (treat as unsupported).
 delete the OpenAI TTS fallback code (`openAiSpeak`, `OPENAI_TTS_*`) — it already switches itself off that day.
- [x] **2 STUDY-PROFILE** — done 6 Dec 2026: `services/studyHistory.js` (numbers from mocks, chapter tests, revision, All-India after close, Mistake Notebook; strict +4/−1 incl. numericals) + `services/studyProfile.js` (≤1,600 chars, no name/email/DOB), Settings → **AI memory** switch (default on), Privacy line. Lawyer: review DPDP s.9 (children's data) for this.
- [x] **3 AI-MEMORY** — done 6 Dec 2026: profile appended after the static system prompt (prefix unchanged → cache hits), 5-min cache, skipped for distress replies and while the student's All-India Mock is open. Tests: `tests/study-profile.test.js`.
- [x] **4 ANALYSIS-COACH** — done 6 Dec 2026: "Your test coach" card on every test result (Elite/pass). `services/analysisCoach.js`: facts from our scoring (+4/−1 incl. numericals) — weak chapters with accuracy/time/negatives/repeat mistakes/past accuracy, redo candidates, past mocks; one Luna call (effort low) per attempt + language, cached in `AttemptCoach`, cost in AiUsage (`kind: coach`). Validation drops any sentence with a number not in our data, any unknown chapter or question number. Over monthly cap / budget / AI off / bad reply → rule-based coach (no AI). Locked while All-India is open. Account purge now also deletes the coach cache **and the Mistake Notebook** (was missed). Tests: `analysis-coach.test.js`, Playwright `tests/e2e/coach.spec.js` (phone 390 + laptop, harness `backend/scripts/e2e/coach-server.mjs`).
- [x] **5 VERIFIED-ANSWERS** — done 6 Dec 2026 (bank + typed NTA PYQs; OneShot lookup not yet): `services/verifiedAnswers.js` in-memory word index (rebuilt every 6 h, no AI cost so no AiUsage row). A chat question matches only if ≥80% of the stored question's words AND every number in it are in the message; then the AI gets "Official answer … the official key wins" after the fixed prompt. While the student's All-India Mock is open, a matching question gets a polite pause (no AI call, no doubt used). Image-only PYQs can't be matched (no text). Tests: `verified-answers.test.js`.
- [x] **ALLINDIA-MIX** — done 12 Dec 2026: All-India paper = **75–80% real PYQs** (JEE 57/75 = 76%: per subject 14 MCQ + 5 numerical PYQs; NEET 140/180 = 77.8%: 35/35/70) + **tough-only** bank MCQs (no easier fallback), PYQs from earlier All-India papers never reused. Every question checked before saving (`services/allIndiaVerify.js`): key present + PYQ answer = builder-verified NTA final key, 4 options / NTA numeric value, no duplicates, chapter in current NTA syllabus (`config/syllabus.js` = `tools/bank/qlib.py`), PYQ images exist, bank numericals re-computed in code (`tools/bank/verify_computed.py`, maths via sympy) — failures swapped and re-checked until 0. Founder script `backend/scripts/buildAllIndiaPaper.js --week YYYY-MM-DD --exam JEE|NEET [--practice] [--yes]` (dry run default; skips any week with sittings; report → `backend/content/allindia-report-<week>-<exam>.md`). Missed week (6 Dec) → `--practice` = practice paper on the All-India page (no rank list), only if no leaderboard data. Tests: `all-india-paper.test.js`.
- [x] **6 GROWTH-COACH** — done 12 Dec 2026: `services/growthCoach/` (facts / prompt / validate / index) on top of studyHistory + analysisCoach + AI memory (no duplicate logic). Facts from every source (chapter tests, mocks, All-India after close, PYQ practice, Revision, Mistake Notebook; WMS is the same attempts), strict +4/−1: per-chapter accuracy, negatives, time/Q, 14-day trend, likely mistake pattern (concept / calc / silly / time), repeat-mistake topics, strong/weak (only chapters with ≥ 15 answered; < 3 attempts = low confidence + "Jitne zyada tests/PYQs doge…" note), revision days in last 14 + streak; cached, rebuilt after each new attempt. AI (Hinglish unless Study language = English): 1 call per student per IST day per language (`GrowthCoach` model, 30-day TTL, deleted on account purge), AiUsage `kind: growth`, respects AI_PAUSED, daily budget, monthly cap; AI memory OFF → no AI, no chat block. Validation drops numbers/chapters not in facts, any "answer is…", marks promises, health words; before→after text built from our numbers. Fallback = rule coach (never blank). Chat gets a compact facts block after the static prefix (cache-safe). UI: Dashboard **My coach** card + result pages. Hidden while the student's All-India Mock is open. Tests: `growth-coach.test.js`.
- [x] **ALLINDIA-PAST-PAPERS** — done 12 Dec 2026: every All-India Mock becomes a practice past paper on its own after it closes (+10 min grace) — old ones too (29 Nov), no script/cron; `--practice` papers (6 Dec) stay, one row per week. Anyone can take it (missed it or sat it); attempt has no `allIndiaMockId` (never on the rank list, original sitting/rank/review untouched) and `practiceOfMockId` keeps it out of trends (deep analysis, WMS), Growth Coach and AI memory. Same paper, images, keys, +4/−1 scoring; answers after submit. Tests: `all-india-practice.test.js`.
- [x] **ENGLISH-DEFAULT** — done 12 Dec 2026: `User.studyLanguage` default `english`; old `auto` (never chosen) is read as English in code (`utils/studyLanguage.js`, no DB script). "Match my language" is now stored as `match` (an old app sending `auto` = match). AI chat, My coach, analysis coach, OneShot = English until the student picks another language in Settings. **Update 12 Dec (founder): "Match my language" removed — only English (default) and Hinglish for now; old auto/match → English; AI always replies in the chosen one. More languages later.**
- [x] **L-seed-4** done 23 Nov 2026 by the founder (live stats: 14,079 questions, 11,354 PYQs).

- [x] Brevo domain authenticated, sender verified, OTP arriving (Oct 2026).
- [x] Turnstile code (invisible, fresh token per request, fails open, rate limits unchanged) and email logo — in PR #2.

---

## 2. Section A — What was missed (do first; no 10/10 without these)

| ID | Item | Why | Cost / time |
|---|---|---|---|
| A1 | [ ] **Product analytics** (PostHog-type) | Can't measure D7/D30, feature use or drop-off today | Free tier, 1 day |
| A2 | [x] **"Report this question" button + admin review panel** — built 15 Nov 2026 (PR #18) | Wrong questions caught fast; foundation of trust | ₹0, 2–3 days |
| A3 | [x] **Question bank cleanup** — done 11 Nov 2026 (PR #6): 1,184 keys fixed, 2,883 removed, chapters unified. Difficulty tags still need re-calibration (follow-up) | 13,986 of 15,635 tagged "tough" but tags unreliable (sampled "tough" was a one-formula question); **208 duplicates**; **0 diagram questions** | ₹0, 3–4 days |
| A4 | [ ] **Onboarding diagnostic test** (15–20 min) | Fills WMS on day 1 + personal plan; today a new student sees an empty dashboard | ₹0, 2–3 days |
| A5 | [ ] **SEO public pages** (formula sheets, PYQ solutions) | Site is fully behind login → invisible on Google; free traffic | ₹0, 4–5 days |
| A6 | [ ] **Hindi medium support** | NTA offers Hindi papers; large Hindi-medium share, esp. NEET; few good AI tools for them | AI translation + check, ~1 week |
| A7 | [ ] **Low-end Android + low data** (PWA install, data-saver mode) | ₹8–10k phones and slow internet are common | ₹0, 2–3 days |
| A8 | [x] **Feedback + support channel** — done 15 Nov 2026 (PR #19): public Contact page + form (reference number, ack email, founder inbox on /admin), report-question button (PR #18) | Students know where to report; trust + free bug-testing | ₹0, 1 day |
| A9 | [ ] **Small pending items** | ~~JEE dates are placeholders~~ (JEE Main 2027 S1 confirmed 22 Jan, done 11 Nov); NEET 2027 date not announced yet; `AdminDemo.jsx` keep/delete; Schedule route is an empty stub; `RevisionQueue.js` model is an empty file; PR #2 not merged | ₹0, 1–2 days |
| A10 | [x] **DPDP (India data law) check** — 15 Nov 2026 (PR #19): Settings → Download my data (one JSON file), delete account already existed; purge now also erases reports and support messages. Lawyer review still D82 | Parent consent exists; verify students can download/delete their own data | ₹0, 1 day |

---

## 3. Section B — What should change

- [ ] **B1 "Toughest" → "right tough".** Difficulty set from real student accuracy (<40% correct = tough); weaker students climb a ladder (moderate → tough) so they don't quit. Default mix for ready students 70–80% tough; student can ask for easy/moderate.
- [x] **B2 AI memory.** (done 6 Dec 2026, PR #75) Chat always knows the student's WMS weak topics and past mistakes ("Pichli baar torque mein sign galat kiya tha"). ~₹0.
- [ ] **B3 Free tier = value first.** 7-day Pro reverse trial, then back to Free.
- [ ] **B4 Pricing.** *(14 Nov 2026: payments built in PR #13 — Free/Pro/Elite, 1 m = 30 days / 4 m = 120 days, placeholder prices ₹199/₹699 Pro, ₹349/₹1,199 Elite changeable from Render; parent payment link done. Still open: final prices, "4-month pass never ends before the exam date" idea, exam-season pass naming, expiry reminder email.)* Monthly + **exam-season pass** (JEE Jan/Apr, NEET May) + **parent payment link** (paid on the web, never in-app). Suggested Pro ₹149–199/mo or season pass ₹499–799 (to validate).
  - 12 Nov 2026 (founder): plan names stay **Free / Pro / Elite** ("Advanced plan" would clash with JEE Advanced). Durations **1 month + 4 months** (founder prefers 4 over 3: Jan–Apr). Open point: a fixed Jan–Apr pass ends *before* NEET (May) and JEE Advanced (May/June) — proposal: the 4-month pass never ends before the student's exam date. Main + Advanced combo = Elite level only; optional **"Advanced Crash" (~45 days, sold after JEE Main results)**.
- [ ] **B5 Board-exam balance for Class 12.** Light "board mode" option while staying JEE/NEET-focused.

---

## 4. Section C — New ideas (these make it 10/10)

### C-a. Understanding and writing
- [ ] **C1 Handwritten solution checker** — photo of copy → AI checks each step ("Step 3 sign galat"). Matches the "write it yourself" goal; rare in market. ~₹0.5–1/check, with limits.
- [ ] **C2 "Solve with me" step mode** — student enters one step at a time, AI says yes/no; never just the answer. ~₹0.1.
- [ ] **C3 Root-cause finder** — weak in Rotation → check Vectors/Torque basics first (prerequisite graph). ₹0.
- [ ] **C4 2-minute micro-lessons** with a 3D simulation per concept. ₹0.

### C-b. Remembering
- [ ] **C5 Personal formula sheet** — only the formulas you got wrong. ₹0.
- [ ] **C6 Revision podcast** — 5-min audio chapter summary. Browser voice ₹0; natural voice ~₹1.5.
- [ ] **C7 Last-30-days crash mode** — high-weightage chapters + personal formula sheet + Mistake Notebook. ₹0.

### C-c. Exam temperament
- [ ] **C8 "Attempt or skip?" trainer** — negative-marking strategy from the student's own mock data. ₹0.
- [ ] **C9 All India Live Mock**, one Sunday a month, real exam timing, live rank; free → big event + acquisition. ₹0, 1 week.
- [ ] **C10 Exam calendar + alerts** (form, admit card, result dates). ₹0.

### C-d. Habit and company (no pressure)
- [ ] **C11 Silent Study Room** — co-study on a shared timer, no chat (safe for minors). ₹0, 3–4 days.
- [ ] **C12 Achievements for real learning** ("Rotation ke 50 tough sahi"), not just logins. ₹0.
- [ ] **C13 Weekly letter from the AI mentor** every Sunday. ~₹0.1.
- [ ] **C14 Wellbeing check-in** (sleep/stress, 10 sec); high stress → lighter plan. ₹0.

### C-e. Trust and future
- [ ] **C15 "Verified" badge** on questions checked by code/double-solve. ₹0.
- [ ] **C16 College predictor** (NEET/JEE) — needs clean past cutoff data. ₹0, ~1 week.
- [ ] **C17 Coaching mode (B2B, later)** — small institutes assign tests to their students.

---

## 5. Section D — Features discussed earlier (20 Oct – 1 Nov 2026)

### D-a. Daily habit loop
- [ ] **D1 Daily Dose** — 10 questions / 5 min from WMS weak chapters + due revisions.
- [ ] **D2 Streak** + earned streak-freeze + Perfect Week + 7/30/100-day badges.
- [ ] **D3 Daily goal commitment** at onboarding ("roz 20 sawal").
- [ ] **D4 Exam countdown** on the dashboard with today's target.
- [ ] **D5 Web push** (Android Chrome) + weekly email digest.
- [ ] **D6 Daily 9 PM Live Challenge** — 15 questions, instant rank.

### D-b. Learning that raises marks
- [x] **D7 Mistake Notebook (auto)** — done 23 Nov 2026 (PR #43): wrong answers (and skipped in full tests) auto-saved; back after 1 day, then 3 days; 2 right in a row clears it; wrong → tomorrow. Counts free, revision Pro + Elite. All-India mistakes added only after the mock closes. Reason tags still to do. 12 Dec 2026: All-India mistakes land after close without reopening the result; Revision wrong answers saved at once; "I know this" has Undo + "Move back"; filters subject/chapter/source (PYQ vs practice). Practice past papers: wrong answers DO go to the notebook (not to trends/rank).
- [ ] **D8 Flashcards with spaced repetition** (formulas, NCERT Biology facts, reactions).
- [x] **D9 NTA-style exam interface** (done 19 Nov 2026, PR #36) (palette, mark-for-review, negative marking, timer).
- [ ] **D10 Deep mock analysis** (time per question, marks lost to silly mistakes, attempt strategy).
- [x] **D11 Percentile/rank estimate** from past NTA trends, clearly labelled "estimate" — PR #39, 20 Nov 2026 (`/rank-predictor` + result card).
- [ ] **D12 "Why was my answer wrong"** — AI compares chosen vs correct option.
- [ ] **D13 Hint ladder** — Hint 1 → Hint 2 → full solution.
- [ ] **D14 Photo doubt** — Cloudinary upload exists; wire to AI (check Luna vision, else Sol). ~₹0.1–1.2/photo.
- [ ] **D15 Chapter-wise PYQ + "how often asked" heatmap** (needs PYQ data + verified keys).

### D-c. Planning
- [ ] **D16 AI Study Planner** — weekly plan from exam date + syllabus + WMS; re-adjusts on missed days.
- [ ] **D17 Syllabus tracker** — lecture / notes / PYQ / revision 1 / revision 2 ticks.
- [ ] **D18 Focus timer (Pomodoro) + study-hours log.**

### D-d. Motivation and social (safe for minors)
- [ ] **D19 Weekly leagues** — groups of 30, nicknames only, no chat.
- [ ] **D20 Shareable weekly report card** (Instagram-story size).
- [x] **D21 Referral** — done 7 Dec 2026 (founder spec changed it): every student gets a short code (e.g. KRISH7Q) + link `/r/CODE` (kept 30 days, cookie + localStorage, also `?ref=` on any page). A friend **counts only after email OTP + 1 finished test** (chapter test / mock / All-India / claimed Free Mock — not revision, not sign-up). Friend: 7 days Pro. Inviter: 1 month Pro per 3 counted friends, max 6 months in 12 months, max 20 counted a month. Days added server-side (`RewardGrant` remembers exactly what was added; paid pass keeps its end, days go after it; Elite converted by value; manual no-end plans untouched). Abuse: self-invite ignored, same device = blocked, throwaway email = blocked, look-alike email / same private domain / network cluster = flagged for founder. `/admin` → Invites: approve / revoke (revoke takes back friend + inviter days). Dashboard **Invite friends** card (code, copy link, WhatsApp/Telegram, 2/3 progress, first-name history). Privacy + Terms lines added. Tests: `referrals.test.js`. **12 Dec (founder, FINAL): EXCLUSIVE DECEMBER OFFER ONLY — ends 31 Dec 2026 23:59 IST, then switches off by itself. Invite 3 friends → when all 3 verify + finish a test (5+ answers): inviter 7 days Pro ONE TIME, each friend 5 days. 4th friend onwards: nothing. Purpose: launch trust / try free → buy paid. Do NOT extend without founder; My coach English by default; invite card moved to dashboard bottom.** **Hardened 7 Dec (review):** the finished test needs **5+ answered questions** (no 1-click submits for free Pro); each 3-friend payout claims a unique `(userId, step)` row first, so two friends counting at the same instant can't pay one month twice.
- [x] **D21b Share score card** — done 7 Dec 2026: "Share score" on every scored test result, the final All-India result (real rank + percentile) and the Free Mock result → 1080×1350 PNG drawn in the browser (canvas + `qrcode`, no paid API): score/total, exam, strongest chapter (most right answers, ≥ 2), JNEET+ AI logo, QR → `jneetai.com/free-mock?ref=CODE&utm_source=share&utm_medium=card`, "not an NTA result" line. First name only and optional (off by default under 18); never email/phone/full name. Web Share with the image on phones; else Download + WhatsApp link.
- [ ] **D22 Friend challenge** — same 10 questions via invite code.

### D-e. What makes them pay
- [ ] **D23 Parent weekly report (opt-in)** — likely the biggest paid trigger.
- [ ] **D24 Reverse trial** (see B3).
- [ ] **D25 Pro wall** — Free: 5 doubts/day, Daily Dose, 1 mock/week, Mistake Notebook up to 50. Pro: unlimited doubts, photo doubts, all mocks + deep analysis, rank estimate, planner, unlimited flashcards, parent report.
- [ ] **D26 Last-60-days Crash Mode** (see C7).
- [ ] **D27 Sunday 2-minute check-in** (see C14).
- [ ] **D28 PWA install + offline** (notes already offline), later TWA/Play Store ($25).

### D-f. Voice
- [ ] **D29 Voice input** — browser SpeechRecognition (free; Chrome/Android) with OpenAI `gpt-4o-mini-transcribe` fallback (~₹0.29/min).
- [ ] **D30 "Suno" button** — AI writes a 300–500-char spoken version (formulas in words, Hinglish). Free users: browser voice (₹0). Pro: Sarvam Bulbul v3 (₹30 per 10k chars ≈ ₹1.5/answer), daily cap, audio cached. ~5–7 days for voice + photo + Suno.

### D-g. Smart question engine
- [ ] **D31 Bank-first serving** (₹0) filtered by chapter + difficulty.
- [ ] **D32 No repeats** — per-student seen set; only wrong ones return via spaced revision.
- [ ] **D33 Tough mix 70–80%** by default, adaptive (see B1); honours "easy/moderate" requests.
- [ ] **D34 AI generates only when the bank runs out** — one model writes, a second solves independently, mismatch → discard. ~₹3–5 per kept question.
- [ ] **D35 New questions saved as "pending"** → promoted to Tests/MCQs after enough attempts and sane accuracy (pay once, free for everyone after).
- [ ] **D36 Difficulty recalibrated from real accuracy.**

### D-h. Question bank growth (target ~35,000–40,000 total)
- [ ] **D37 Original tough multi-concept questions written by Claude** — ~5,000–8,000 over 3–4 weeks; numericals verified by running code. ₹0 API. *Progress: first 216 added 11 Nov 2026 (PR #6) — NEET 87, JEE Main 82, JEE Advanced 47.* *28 Nov 2026 — batch 5 (founder: "2k–5k more"; copying/rewording coaching-site questions declined): 691 original questions — Physics 485 (NEET + JEE, 19 chapters, weakest-count chapters first) + JEE Maths 206 (22 chapters); numbers computed in code, maths keys checked with sympy, 37 dropped as near-duplicates of the bank (`tools/bank/build_b5.py`). Bank ≈ 14,960. Next batches: NEET Chemistry, JEE Chemistry, NEET Biology, more JEE Maths.*
- [ ] **D38 JEE Main PYQs 2019–2026** — ~12,000–14,000 from NTA papers + final answer keys; own solutions.
- [ ] **D39 NEET PYQs 2013–2026** — ~3,000. Never copy coaching sites' solutions.
- [ ] **D40 Diagram questions** (SVG figures) — physics needs them.

### D-i. 3D animation (₹0 path chosen)
- [ ] **D41 Interactive 3D simulations (Three.js)** — real equations, rotate + sliders, runs on the student's phone (₹0/month). First 15 in ~3 weeks (1–2 days each, ~½ day after the engine).
  - Physics: projectile, circular motion, SHM, waves, electric field lines, magnetic field of a wire, Lorentz-force helix, lens/mirror ray diagrams, interference.
  - Chemistry: s/p/d orbitals, VSEPR shapes, crystal lattices (BCC/FCC), chirality/isomers.
  - Maths: 3D geometry (lines, planes, vectors), conics, solids of revolution.
- [ ] **D42 "AI director"** — chat opens the right simulation with values from the question. ~₹0.01/use.
- [ ] **D43 PhET embeds** for quick wins (older HTML sims are CC BY 4.0, commercial OK with attribution; 2D, English).
- ~~AI text-to-video (Kling/Veo)~~ — not chosen: ₹216–288 per 30-s clip, physics often wrong, on-demand would be ~₹5.4 lakh/month.
- ~~AI Manim render server~~ — not now (~₹2,000+/month server, render failures).

### D-j. Games (all from the question bank → playing = practice)
No-API (₹0): 
- [ ] **D44 Memory Card Match** (formula ↔ quantity / unit) — **founder's priority**.
- [ ] **D45 60-second Blitz** (combo bonus).
- [ ] **D46 Boss Battle** (10 toughest of a chapter, 3 lives).
- [ ] **D47 Dimension Detective** (units/dimensions).
- [ ] **D48 Reaction Chain** (organic reagent → product drag).
- [ ] **D49 NCERT Swipe** (Biology true/false swipe).
- [ ] **D50 Diagram Label** (heart, nephron, eye, flower — own SVGs).
- [ ] **D51 Graph Match** (graph ↔ equation).
- [ ] **D52 Spot the Mistake** (one wrong step in a solution).
- [ ] **D53 Daily Puzzle** (Wordle-style; shareable).
- [ ] **D54 1v1 Live Duel** (4–5 days).
- [ ] **D55 Estimation** (order of magnitude).

With API (Luna, ~₹0.2 per 10-turn session):
- [ ] **D56 AI Viva** (examiner follow-ups).
- [ ] **D57 Feynman game** (student explains, AI finds gaps).
- [ ] **D58 Guess my concept** (20 questions).
- [ ] **D59 AI mnemonics/stories** (made once, cached for all).

Game engine (score, lives, timer, XP, leaderboard) 3–4 days; each simple game 1–2 days; 8 games ≈ 3–4 weeks.

### D-l. Founder feedback, 4 Nov 2026 (UI polish batch)
- [ ] **D63 Notes search bar** — better search (fuzzy match, chapter/subject filters, highlight matches).
- [x] **JEE Advanced hidden from the web app — 16 Nov 2026 (founder):** no Advanced content anywhere students see it; only a "JEE Advanced: coming soon (after JEE Main results)" line on the landing page and the JEE PYQ page; the AI mentor teaches Main level and says the Advanced pack is coming. Advanced questions stay stored, unserved. Target: after JEE Main Session 1 results (Feb 2027).
- [x] **D64 Remove JEE Advanced countdown** *(done 11 Nov, PR #5 — saved Advanced targets now ask the student to pick again)* from `config/targetExams.js` (out of scope: JEE Main only; it also wrongly says "NTA" — Advanced is run by IITs). Advanced could be a later paid add-on, not now.
- [ ] **D65 Motivation page** redesign.
- [ ] **D66 Floating "Ask mentor" bar** — stays fixed at the bottom while scrolling in chat.
- [ ] **D67 Chat layout** — fix top being cut off, lag, premium feel. *(cut-off, hidden header/input and streaming lag fixed 11 Nov in PR #5; "premium feel" polish still open)*
- [ ] **D68 Fun / Mentor switch in chat** (toggle in the chat header) — test deeply.
- [x] **D69 Wording** *(done 11 Nov, PR #5: "Writing it yourself is how you remember it.")* — "That is what makes it stick" → clearer "That is how you remember it" (Hinglish-friendly).
- [ ] **D70 Voice in 3D simulations** — narration via browser voice (₹0) / Sarvam for Pro.
- [ ] **D71 Animations, themes, design polish on every page** (incl. Privacy, Terms, Legal, Settings).
- [ ] **D72 Playable demo of Memory Card Match + game samples** before full build.

### D-m. Founder decisions and new work, 12 Nov 2026
- [ ] **D73 Safety v2** — PR #10 (see §0). Tick when merged + checked live.
- [x] **D74 Mockups first** — premium, calm, study-focused, not cartoon, no Sparkles: Chat, Dashboard, Revision, OneShot. Founder picks, then build.
  - 12 Nov 2026: 6 phone mockups shared — Chat in 2 looks (A "Calm Paper" light / B "Night Focus" dark), Pichli baar ka recap, Dashboard, Revision (fill-in-the-blank + MCQ), OneShot: https://claude.ai/artifact/CWcKodXKcUdDWea4eR7JcV.
  - 12 Nov 2026: founder approved ("Design achha hai", both light and dark; "OneShot perfect"). Built in PR #10: light = warm paper #F6F5F2, dark = slate #0F1217, NEET teal / JEE indigo accents kept.
- [ ] **D75 Revision = MCQ + fill-in-the-blanks** (instant feedback; separate from Mock Tests and from OneShot). Needs a new `fill_blank` question type + verified content.
  - 12 Nov 2026: built in PR #10 — `fill_blank` type, strict server-side matcher, 127 verified blanks (74 NEET / 53 JEE, 11 chapters). Tick after merge + seed (L-seed-2). More blanks come with D80.
- [ ] **D76 OneShot (separate feature)** — per chapter, pre-written and verified (₹0 per student, never generated live): brief summary + all important formulas + important examples + short-but-detailed explanation of the important topics. Own words only (no NCERT text).
  - 12 Nov 2026: built in PR #10 — `/oneshot` pages + 6 chapters (Rotational Motion, Current Electricity, Chemical Bonding, Breathing, Cell Cycle, Complex Numbers). Tick after merge; more chapters to be added.
  - 13 Nov 2026: **JEE push started.** New standard per chapter: every NTA syllabus point covered (checked by script), 11–28 formula cards, 7–10 solved examples whose numbers are recomputed by Python/sympy, key topics, ratta list. Generator + checks in the repo: `tools/oneshot/` (run `python3 tools/oneshot/build_all.py`; `lib.py build()` refuses to write a chapter if any number or syllabus point fails).
    - [x] Batch 1 (PR #11, merged + live 14 Nov 2026): Electrostatics, Dual Nature, Atoms, Nuclei, Chemical Thermodynamics, Equilibrium, Matrices & Determinants, Definite Integrals.
    - [x] Batch 2 (PR #14, built 14 Nov 2026 — live after merge): Kinematics, Laws of Motion, Work Energy Power, Moving Charges & Magnetism, EMI, AC, Ray Optics, Wave Optics. 143 numeric checks, 62 syllabus points. (Magnetism-and-matter part of the JEE unit stays in Batch 3.)
    - [x] Batch 3 (PR #20, merged 15 Nov 2026): Thermodynamics (Phy), KTG, Gravitation, Oscillations, Waves, Semiconductors, Units & Measurement, Solids & Fluids, Thermal Properties, Magnetism & Matter, EM Waves.
    - [x] Batch 4 (PR #21, merged 15 Nov 2026) (Chemistry): Some Basic Concepts, Atomic Structure, Redox & Electrochemistry, Chemical Kinetics, Solutions, Classification & Periodicity, p-Block, d- & f-Block, Coordination Compounds.
    - [x] Batch 5 (PR #22, merged 15 Nov 2026) (Organic): GOC (Basic Principles), Hydrocarbons, Haloalkanes & Haloarenes, Alcohols/Phenols/Ethers, Aldehydes/Ketones/Acids, Amines, Biomolecules, Practical Chemistry.
    - [x] Batch 6 (PRs #25/#26, merged 15 Nov 2026; Quadratic + Complex upgraded in PR #27) (Maths): Sets/Relations/Functions, Quadratic + Complex (upgrade), P&C, Binomial, Sequences & Series, Limits/Continuity/Differentiability, Differentiation, Application of Derivatives, Indefinite Integrals, Application of Integrals, Differential Equations.
    - [x] Batch 7 (PRs #25/#26, merged 15 Nov 2026) (Maths): Straight Lines, Circles, Conic Sections, 3D Geometry, Vector Algebra, Statistics, Probability, Trigonometric Functions, Inverse Trig.
    - [x] Upgrade the first shorter pages (Rotational Motion, Current Electricity, Chemical Bonding, Complex Numbers, Breathing, Cell Cycle) to the new standard — 15 Nov 2026 (PR #27), English + Hinglish.
    - [x] Biology (PRs #23/#24, merged 15 Nov 2026): all 32 current NEET Biology chapters (5 chapters NTA removed in 2024 are skipped: Transport in Plants, Mineral Nutrition, Digestion, Food Production, Environmental Issues).
    - [x] English for every page — 15 Nov 2026 (PR #27). **Totals: 77 NEET pages (Physics 25, Chemistry 20, Biology 32) + 66 JEE pages (Physics 25, Chemistry 19, Maths 22); 99 unique chapter pages because Physics and Chemistry pages serve both exams.**
    - [x] Hinglish versions of the English-only pages — 16 Nov 2026 (PR #28). All 99 pages are English + Hinglish.
    - [ ] JEE Advanced OneShots (later — founder, 15 Nov).
    - [x] Practical Chemistry for JEE Main — 28 Nov 2026: 106 JEE copies of the NEET practical questions (`chemistry-jee-practical.json`, same unit in both syllabi) and the page now shows in JEE mode too.
    - [x] **Experimental Skills (Physics, NEET + JEE)** — 28 Nov 2026: the 20th Physics unit had no page. New page (all 18 official experiments, 17 formula cards, 11 solved examples with 16 computed checks; English + Hinglish, `tools/oneshot/p_experimental.py`) + 86 bank questions (43 per exam, `tools/bank/b4_experimental.py`). **Founder: run `node seed/seedQuestions.js` after merge.**
    - [x] Syllabus re-audit 28 Nov 2026 (every subtopic of NTA JEE Main 2027 + NMC NEET 2026 matched by keyword to its page): only gaps were Experimental Skills, JEE Practical Chemistry, GOC 'classification + homologous series' and the 'real functions and their graphs' part of the Limits unit — all added. **Totals now: 78 NEET pages (Physics 26, Chemistry 20, Biology 32) + 68 JEE pages (Physics 26, Chemistry 20, Maths 22); 100 unique pages.**
- [ ] **D77 "Pichli baar ka recap"** — every time the student opens the chat, a short line: "Pichli baar: <topics> — 5–10 sawaal se revise karo?". On click, the AI maps the last chat's topics to our chapter list (choice from the list only) and serves 5–10 **verified questions from the bank** for those chapters; if no chapter matches, no recap (never AI-invented questions). Strictly tested.
  - 12 Nov 2026: built in PR #10 (strip in chat, dismiss per visit, 5 bank questions, + "Aaj ka plan" card on Dashboard). Tick after merge + live check (needs L3 OpenAI key for the AI chapter mapping; without it a careful keyword match is used).
- [ ] **D78 Smart Chat v2** — topic memory ("adhoora topic, wapas chalein?"), rolling summary, 1,000+ messages per chat (load older on scroll, render only visible), quick chips under answers, "Concept vs 📌 Ratta" labels, "✓ Verified" badge when the answer matches the bank.
  - 12 Nov 2026: quick chips under the latest answer done in PR #10. Rest still to do.
- [ ] **D79 Numerical (integer) answers** — JEE Main has numerical questions in every subject; the test engine only knows single-correct MCQ today. Later: multi-correct / matrix / paragraph for Advanced.
- [ ] **D80 Question intake (hybrid)** — founder pastes plain-text questions (any source except coaching books); Claude converts, solves, checks numbers with code, de-duplicates against the bank, fixes or drops, and reports counts.
- [ ] **D81 PYQs** — 🟡 started 16 Nov 2026 (PR #30: section + first JEE paper; PR #31: all 9 JEE Main 2026 Session 2 shifts + 8 of 9 JEE Main 2025 Session 2 shifts = 1,275 Q, image-based via `tools/pyq/build_img.py`; PR #32: + 2023 S2 (12) + 2024 S1 (8) = 37 papers, 3,074 Q; PR #33: + JEE 2022 (24) + NEET 2023/24/25 = 64 papers, 5,814 Q; PR #34: + gaps (2026 S1, 2024 S2, 2025 S1, 2021, 2020 Sep, NEET 2020/21) = 128 papers, 11,354 Q; *19 Dec 2026 (official-only sweep via nta.ac.in Downloads list): + NEET 2026 re-exam (21 Jun, code 50, 180 Q) + JEE Main 2021 · 31 Aug · S2 (90 Q) = 130 papers, 11,624 Q; every other gap has no usable official paper + final key — list in `docs/PYQ_COVERAGE.md`.* coverage plan in `docs/PYQ_COVERAGE.md`; founder OK'd student-shared official PDFs when their Question/Option IDs match NTA's final key). Official NTA papers + official final answer keys only; our own verified solutions; label "NEET UG 2024 · NTA"; dropped/bonus marked; never coaching solutions.
- [ ] **D82 DPDP lawyer check before 13 May 2027** — parent emails (safety lock), any parent progress report (D23), email-link consent.
- [ ] **D83 Out-of-syllabus questions in the bank** (see issue log 13 Nov) — options: (a) hide them from JEE/NEET tests with a `syllabus: "old"` flag (reversible), (b) delete with `--prune`. Founder to choose.

### D-k. Later / platform
- [ ] **D60 Razorpay + Pro/Elite (Batch 6)** — built in PR #13 (14 Nov 2026); tick after merge + L10 test payment. — 2% + GST per payment; ₹199 KYC.
- [ ] **D61 Google login.**
- [ ] **D62 Play Store TWA** (no payment UI inside).

---

## 6. Priority order (founder to confirm)

**12 Nov 2026 founder order (current):** 1 Safety v2 (D73) · 2 Mockups (D74) · 3 Revision MCQ + fill-in-the-blanks (D75) · 4 OneShot (D76) · 5 Pichli baar ka recap (D77) · then new questions (D80). The list below is the older proposal.

**Top 10:** 1 Analytics (A1) · 2 Question bank cleanup + report button (A3, A2) · 3 Diagnostic test (A4) · 4 Daily Dose + streak (D1, D2) · 5 Mistake Notebook + spaced repetition (D7) · 6 Handwritten solution checker (C1) · 7 AI memory (B2) · 8 3D simulations + Memory Card Match and other games (D41, D44+) · 9 All India Live Mock (C9) · 10 SEO pages + Hindi medium (A5, A6).

| Week | Work |
|---|---|
| 0 | Launch checklist L1–L9 |
| 1–2 | Analytics, question bank cleanup, report button, smart question engine, Daily Dose + streak |
| 3–4 | Mistake Notebook + spaced repetition, diagnostic test, Memory Card Match + 2–3 games |
| 5–7 | 3D simulations (first 15) + AI director |
| 6–9 | Remaining games, NTA mock + deep analysis |
| Ongoing | New tough questions + PYQs |
| Later | Voice, photo doubt, handwriting checker, parent report, Hindi, SEO, Razorpay |

Estimated total: **~10–12 weeks**. Most items cost ₹0/month; only the handwriting checker and natural voice are paid (both with limits).

---

## 7. Cost reference (Oct 2026 prices, $1 = ₹96)

| Item | Cost |
|---|---|
| Launch hosting (≤300 users) | ~₹1,950–3,850/month (Render Starter + Atlas Flex + optional Vercel Pro + AI) |
| 2,000 users | ~₹11,500/month · 10,000 users ~₹35,000/month |
| AI doubt (Luna) | ~₹0.06 typical, ₹0.25 worst · deep answer (Sol) ~₹4.4 |
| AI-generated verified question | ~₹3–5 (kept in bank after) |
| 3D simulations / no-API games / bank serving | ₹0 |
| AI director | ~₹0.01/use · API game session ~₹0.2 |
| Sarvam TTS | Bulbul V4 Flash ₹20 per 10k chars (1 Dec 2026; ≈ ₹1 per 500-char answer, ₹7.6 max per 3,800-char clip) · OpenAI transcribe ~₹0.29/min |
| Razorpay | 2% + 18% GST on fee (2.36%) |
| ₹10k Instagram ad (est., payments live) | ~25k–60k reach, ~100–250 signups, ~10–30 still active at D30, ~3–8 paid; run a ₹2–3k test first |

## 8. Known facts

- Question bank (after PR #6): **12,968** = NEET 6,877 (Bio 2,923 · Chem 2,046 · Phy 1,908) + JEE Main 6,044 (Phy 1,997 · Chem 2,070 · Maths 1,977) + JEE Advanced 47 (stored, not served; `level: "advanced"`). Was 15,635 before cleanup. Live database seeded and pruned 12 Nov 2026 (12,968). 0 images; difficulty tags still unreliable (≈88% "tough"). New questions go in `*-batch2.json` / `jee-advanced.json`.
- AI quotas: Free 5/day · Pro 30/day · Elite 50/day + 10 deep/month.

## 9. Open decisions (founder)

- [x] **JEE Advanced — decided 12 Nov 2026:** only inside a Main + Advanced combo (Elite level), 1 or 4 months; content + question types first (see §0, B4, D79). Original proposal kept for reference: **JEE Advanced (proposed 11 Nov 2026).** Proposal: plans = NEET UG · JEE Main · JEE Main + Advanced combo (no Advanced-only plan, since Advanced needs Main first). Same teaching method for all (mentor, write-by-hand, WMS, games, 3D); only content level, question types (multi-correct, paragraph, matrix-match, integer, partial marking) and AI depth change. Every question tagged `main`/`advanced`; plan checked on the server. Durations: 1 month + 3 months (+ "till exam" pass later). Suggested prices (to validate): NEET UG / JEE Main ₹199/mo or ₹499/3 mo; Main + Advanced ₹299/mo or ₹749/3 mo. Launch timing: Advanced content Feb–Mar 2027. If approved, change §0 "JEE Main only" rule accordingly.

- [ ] Confirm priority order in §6.
- [ ] Final prices (B4).
- [ ] `AdminDemo.jsx` keep or delete.
- [ ] Vercel Pro vs Cloudflare Pages (L9).
- [ ] Rename the OpenAI org currently named like a password.
- [ ] Share the YouTube short's title/screenshots (link couldn't be opened) to match its exact 3D style.

- [x] **TEST-DEADLINE** — done 6 Dec 2026 (founder decision 1): server deadline = `startedAt + durationMinutes + 2 min`. All-India: autosave `POST /api/test/:id/save` (every 4 s after a change + when the tab hides) until the deadline; a submit after it is scored only from the autosaved answers (`scoredFromAutosave`), still on the leaderboard with time capped at the full duration. Practice full mocks: late submit kept, `late: true`, left out of deep-analysis trend, AI coach past mocks and AI memory. Chapter tests have no timer. Result page shows a note. Tests: `test-deadline.test.js`.
