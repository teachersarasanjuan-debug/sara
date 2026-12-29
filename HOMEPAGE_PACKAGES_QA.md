# Homepage packages and launch QA — PR #13

## Scope and guardrails
- Public website only: static HTML, CSS and vanilla JavaScript in the repository root.
- No framework, package installation, build step or runtime dependency.
- Keep this root-level website self-contained, with no framework or external application dependencies.
- Preserve `CNAME`, canonical routes, analytics consent key and consent-gated GA loader.
- Retain €12.50 per learner / class for a full local group of four.
- Retain online 60-minute kids lessons at €25 per session once weekly or €20 per session twice weekly.
- Overall audience 6–18; Cambridge Sprint/Pod 10–18; local in-person groups remain limited to confirmed age cohorts and max. four learners.

## Package definitions (owner confirmation before taking payment)
- **Cambridge Sprint:** B2 First/FCE or C1 Advanced/CAE; 8 individual online sessions × 60 minutes; 2 corrected writing tasks; €320–€380 total per learner; 8-week validity from first session.
- **Cambridge Pod:** 10-week cohort; one fixed 75-minute session weekly; 3–4 paid learners grouped by suitable age band and CEFR level; €150 per learner with four paid learners or €180 with three; do not launch under three; new date or full refund if minimum not met.
- **Business English Reset:** individual only at €480–€600 total per professional for 12 × 45-minute online sessions over six weeks; one agreed material review; teams receive a separate written quote; 8-week validity from first session.
- **Interview Intensive:** 3 × 60-minute individual sessions; €135–€165 total per person; 3-week validity from first session.
- All public ranges are indicative until a written offer identifies final total, tax treatment, scope and dates.

## Subpage synchronisation
- [x] `cambridge.html` — Cambridge 10–18, PET/B1 Preliminary, B2 First/FCE, C1 Advanced/CAE, Sprint and Pod.
- [x] `online.html` — online route for ages 6–18; standard 25€/20€ rates distinct from fixed Cambridge packs.
- [x] `ingles-profesionales-empresas.html` — preserves €35 individual, €45 group of 2–4 and €50 group of 5–6 per 60 minutes and existing 12-week programme; adds individual Reset, autónoma invoice and scope.
- [x] `business-english-online-spain.html` — English mirror, with `data-wa-lang="en"`.
- [x] `about.html` — 15+ years, Pearson ActiveLearn, Cambridge preparation, max four in-person and checked criminal-record documentation.
- [x] `faq.html` — ages, prices, cancellation, validity, invoices, Terms link and matching FAQ JSON-LD.
- [x] `terms.html` — draft class-services clause kept separate from AI pilot clauses.
- [ ] Owner / consumer-law review of terms, cancellation, expiry, early-start and withdrawal flow before public payment.

## WhatsApp and analytics
- Package CTAs use `contact.html` as the static no-JavaScript fallback.
- Vanilla JS enhances supported package links into URL-encoded `wa.me` links with `target="_blank"` and `rel="noopener noreferrer"`.
- Spanish and English message builders ask for learner age/school year (or professional role/team), level/exam, objective, preferred time in Europe/Madrid (CET/CEST), and format/location.
- `whatsapp_package_click` carries `package_key` only after the existing consent choice is `granted`.
- Existing analytics-consent implementation remains unchanged. Rejecting analytics does not create a GA event; GA4 therefore cannot provide a consent-rejection denominator without a separately reviewed measurement design.

## Verified static checks for this revision
- [x] Homepage JSON-LD parses as JSON.
- [x] Homepage WebPage -> ItemList -> four Course IDs graph links are present.
- [x] Existing homepage nested OfferCatalog retained.
- [x] Analytics consent block retained byte-for-byte.
- [x] JavaScript parses in a JavaScript syntax check.
- [x] Changed paths are static-site HTML/CSS/JS/Markdown; no build tooling.
- [x] CNAME contents remain `teachersara.es`.
- [x] Only the listed root-level public-site files are in scope.

## Manual browser/device checks still required
- [ ] Run `python3 -m http.server 8000` from repository root and preview locally.
- [ ] Test 320px and 375px widths plus 390px/desktop; confirm no horizontal overflow or clipped content.
- [ ] Test on a real phone; ensure cookie banner and floating WhatsApp shortcut never overlap.
- [ ] Disable JavaScript and click package CTAs: each must open `contact.html`.
- [ ] Enable JavaScript and test every package CTA: message content, UTF-8/URL encoding, language, package key, target and rel.
- [ ] Test analytics rejected and unchosen: no Analytics requests/events; accept analytics then confirm `whatsapp_package_click` contains the correct `package_key`.
- [ ] Check keyboard focus, touch targets, contrast, line wrapping and menu interaction.
- [ ] Validate JSON-LD in Schema.org Validator / Google Rich Results Test and crawl internal/external links.
- [ ] Verify production page, canonical, sitemap, robots, CNAME and GitHub Pages deployment after merge.

## Release decision
Keep PR #13 as a draft until statutory-terms review and real-browser / real-device tests are complete. A clean mergeable flag does not replace these checks.
