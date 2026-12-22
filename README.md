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
Uses the organisation's existing Zeffy campaign through Zeffy's official iframe embed — the same embed code as the old site:
`https://www.zeffy.com/en-US/embed/donation-form/caring-for-paws-protecting-communities?modal=true`
Amounts, payment methods, donor fields, receipts and payouts are all managed in the Zeffy dashboard; nothing payment-related is stored in this repo. The iframe box height is set in `donate.css` (`.zf`).

## Custom domain

`CNAME` sets the GitHub Pages custom domain to `barkingforabetterpunjab.org` (www redirects to it).
GoDaddy DNS: four A records on `@` → 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153; CNAME `www` → `ayushi870.github.io`.

`privacy-policy/` and `terms-conditions/` are static copies of the former WordPress pages, so their URLs keep working.

Contact form recipient (FormSubmit) is set in two places: `main.js` (AJAX endpoint) and the `action` of `#contact-form` in `index.html`. The permanent recipient is barkingforabetterpunjab@gmail.com.
