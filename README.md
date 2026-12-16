# Barking for a Better Punjab — Website

Static, dependency-free site (HTML + CSS + vanilla JS). No build step.

## Files
- `index.html` – all 9 sections (Hero, Announcement, Services, About, Team, FAQ, Contact, Map, Footer), SEO/OG meta, JSON-LD
- `styles.css` – design system (brand yellow #FFBE3D + tints, cream backgrounds), responsive at 1024 / 900 / 600px
- `main.js` – mobile menu, scroll reveals, counters, FAQ accordion, contact form validation + submission
- `assets/img/` – logo, team photos, optimized WebP imagery, favicon/OG image
- `vercel.json` – caching + security headers

## Deploy (Vercel)
    npm i -g vercel
    cd site
    vercel login
    vercel --prod
Vercel prints the live URL. To use the real domain: Vercel → Project → Settings → Domains → add `barkingforabetterpunjab.org` and update DNS as shown.

Alternative: drag the `site` folder onto https://app.netlify.com/drop.

## Future updates
Edit text in `index.html`, then run `vercel --prod` again (or connect the folder to a GitHub repo in Vercel for auto-deploy on push).
- Announcement bar: edit the two identical `.announce__row` blocks.
- Impact counters: change the `data-count` values in the hero `.stats` list.
- Team: copy one `<article class="person">` block.

## Contact form
Submits via FormSubmit (https://formsubmit.co) to barkingforabetterpunjab@gmail.com.
**One-time step:** the first submission triggers an activation email to that inbox; click "Activate Form" and all later messages are delivered. To change the recipient, replace the email in `main.js` (fetch URL) and the `<form action>`.

## Donate / Adopt links
Payments still go through the existing donation pages (barkingforabetterpunjab.org/donate-now/ and /donate-india/), since those hold the live Stripe/PayPal setup. If this site replaces the old WordPress site on the same domain, move those pages (or the payment links) over first.

## Pages
- `index.html` – homepage
- `donors.html` – donor appreciation wall (100 donors)
- `donate.html` – donation details, split into USA (Zelle, ACH, card) and India (UPI, NEFT/IMPS/RTGS via Spherule Foundation). Copy buttons use the `data-copy` attribute: if an account detail changes, update both the visible text and the `data-copy` value.

## Pending client content
- **Dr. Parminder Aulakh (Board Member)** – the card in `index.html` (`id="dr-parminder-aulakh"`) shows initials until the photo and biography arrive. The HTML comment just above the card explains where to put `assets/img/team-aulakh.webp` and the bio.

## Statistics
Sterilization and vaccination figures (2,155 / 2,250) are for the reporting period May 2026 – November 2026 and are labelled as such in the hero, announcement bar and report panel. The May–June 2026 operational update is kept as a separate, labelled earlier report.

## Online donation form (donate.html#give-online)
Mirrors the old GiveWP form: $250 / $500 / $1,000 (default) / $1,500 / $2,000 / Custom Amount, First Name*, Last Name, Email*, payment method (Stripe - Credit Card, Stripe - Checkout, Stripe - SEPA Direct Debit, Stripe - BECS Direct Debit, PayPal) and a live Donation Total. The old form's "Test Donation" gateway is intentionally not offered.

This is a static site, so payments are processed by the providers' own hosted pages. Configure them in `donate-config.js` (public links/IDs only — never secret keys):
- `stripe.card / checkout / sepa / becs` – a Stripe Payment Link with "customers choose what to pay"; the form adds the amount and email.
- `paypal.hostedButtonId` or `paypal.businessEmail` – PayPal Donate.
Until a gateway is configured, the form hands the donor to the existing live GiveWP form (`givewpFormUrl`) to finish paying.
