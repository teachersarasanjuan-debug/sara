# Homepage packages and rollout QA

## Scope
- Public website only: static HTML, CSS and vanilla JavaScript in the repository root.
- Explicitly excluded: `ai-platform/` and all Next.js/React/Supabase/Stripe application files.
- No npm packages, bundler, framework migration or build step.
- Existing routes, assets, `CNAME`, analytics opt-in cookie consent and Google Analytics ID must remain unchanged.

## Subpage sync checklist
Before merging the homepage offers, align these existing pages so visitors do not see conflicting age ranges, prices or package conditions:

- [ ] `classes.html` — retain the in-person groups by age, maximum four students, and €12.50 per student/class only when the group has four.
- [ ] `clases-ingles-online-ninos.html` — retain 60-minute online pricing: €25/session once weekly or €20/session twice weekly; do not extend these child rates to the teen packages.
- [ ] `clases-ingles-online-adolescentes.html` — cover the 12–18 audience and link to PET, B2 First/FCE, C1 Advanced/CAE and the relevant packages.
- [ ] `cambridge.html` — explain 10–18 eligibility for the Sprint/Pod, exam names, number/duration of sessions, mock-writing feedback and package price ranges.
- [ ] `guia/cambridge-ingles-adolescentes-alicante.html` — align exam names, age framing and internal links.
- [ ] `guia/cambridge-ingles-online-adolescentes.html` — align online teen ages, levels and Sprint details.
- [ ] `ingles-profesionales-empresas.html` — align Executive / Business English Reset scope, 6-week calendar, 12 × 45-minute sessions, €480–€600 range and autónoma invoice wording.
- [ ] `business-english-online-spain.html` — mirror the B2B information in English and state that an invoice is available; do not claim FUNDAE/Tripartita accreditation.
- [ ] `online.html` — show online routes for children and teenagers through age 18, while keeping child-specific rates separate.
- [ ] `about.html` — align the 15+ years' school/exam-preparation experience, Pearson Active Learn and Cambridge PET/FCE/CAE positioning.
- [ ] `faq.html` — align age bands, price anchors, advance payment, 24-hour rescheduling and package expiry.
- [ ] `contact.html` — add segmented enquiry routes or make the package-specific WhatsApp routes easy to find.
- [ ] `guides.html` and `guia/ingles-empresas-formacion-online.html` — add relevant links to the new package pages/sections where appropriate.

## Proposed expiry term — owner approval required
The homepage draft states that individual packages must be completed within 10 weeks of the first session; the Cambridge Pod follows its fixed 10-week cohort. This expiry window was selected as a workable draft, not supplied as an already-approved business policy. Sara must approve or change it before the PR is merged/published.

## Quick PR / QA checklist
- [ ] Run a full internal-link crawl and verify all anchor targets and package CTA destinations.
- [ ] Confirm `CNAME` is unchanged.
- [ ] Confirm the analytics opt-in consent code, storage key, banner and cookie-preferences link are unchanged and functional.
- [ ] Test WhatsApp links for every `data-wa-package` value; confirm the message is URL-encoded and `target="_blank"` uses `rel="noopener noreferrer"`.
- [ ] Test at 320, 360, 375, 390, 430, 768 and desktop widths; check no horizontal overflow, clipped cards or overlapping floating WhatsApp/cookie UI.
- [ ] Check contrast, keyboard focus, heading order and link names.
- [ ] Validate the homepage JSON-LD syntax and check EducationalOrganization/Course entities in a structured-data validator.
- [ ] Compare all displayed prices and age bands against the subpage checklist above.
- [ ] Verify `robots.txt`, `sitemap.xml`, canonical URL and current URL routes remain unchanged.
- [ ] Confirm no files under `ai-platform/` changed and no package/build tooling was added.

## Issues addressed in this change
- [ ] Rewrote the homepage hero for learners aged 6–18 without implying that all age groups have identical in-person availability.
- [ ] Retained the local €12.50 entry price with the full-group-of-four condition.
- [ ] Retained the separate 60-minute online child rates in the homepage content.
- [ ] Added a 15–18 stage card and an explicit 12–18 online teen route.
- [ ] Added visible Cambridge and B2B pathways mid-page.
- [ ] Added the four supplied fixed-package offers and segmented WhatsApp enquiry CTAs.
- [ ] Added booking/cancellation copy with the proposed 10-week individual-package expiry term.
- [ ] Added EducationalOrganization and Course structured data with the supplied price ranges.
- [ ] Preserved the existing image assets, routes, floating WhatsApp control and analytics opt-in implementation.
