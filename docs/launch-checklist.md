# Knowith Capital — launch checklist

Everything still needed to call the website 100% complete, in one place. Target: **1 January 2027**, with **no phases: everything is in phase one** (decided 2 Dec 2026).

Tick items off as they are done. **Us** = the developer, **Abhinav** = the client. Older detail lives in [action-items-2026-10-08.md](action-items-2026-10-08.md) and [action-items-2026-10-30.md](action-items-2026-10-30.md); this file is the single list to work from.

Last updated: 2 December 2026.

---

## 0. Decisions made

| # | Question | Decision |
|---|---|---|
| 1 | Should the Indian Market page require login first? | **No.** It stays open to everyone. |
| 2 | Where do reports larger than 10 MB go? | **Cloudflare R2.** The site now prefers R2 whenever its variables are set. |
| 3 | Who uploads the monthly client reports? | **The admin** (Abhinav's admin login). |
| 4 | Phase one / phase two split? | **None.** Everything is in phase one. |
| 5 | Automatic collection for the Quarterly Results Tracker? | **Not needed.** Results change once a quarter and the admin updates them in Admin → Results Tracker. |
| 6 | Logo variants (compact navbar logo, no "UDAIPUR" tagline)? | **Accepted** as they are. |
| 7 | Dedicated server and Gemini API subscription? | **To be decided.** |

---

## 1. Go-live work on our side (needs access, credentials or a deploy)

### Deploy
- [ ] **Push the commits and deploy** (`git push knowithcapital main`; Vercel builds from it).
- [ ] **Vercel environment variables** (Production): the new `POSTGRES_*` values, `AUTH_SECRET`, the R2 variables (section 2), and optionally `NEXT_PUBLIC_SITE_URL` (default `https://knowithcapital.com`) and `NEXT_PUBLIC_ARN` (default 46498). Then redeploy.
- [ ] **Database update on deploy.** The build runs `prisma db push`, which adds the `PortfolioReport`, `TrackerData`, `TrackerUpdate`, `SiteForm` and `LegalPage` tables and a risk-free-rate column, and drops the unused `ClientReport` table.
- [ ] **Load the tracker library** into the live database (upload `library.json` once in Admin → Results Tracker).
- [ ] **Check the admin pages after deploying:** Market Data (risk-free rate card), FAQs, Products, Forms, Legal Pages, Portfolio Reports, Results Tracker.
- [ ] **Confirm the daily jobs run** in Vercel → Cron: the market-data refresh (6:00 AM IST) and the new warm-up (6:10 AM IST). After the first morning, open the Indian market page and confirm it loads instantly.
- [ ] **Decide whether to take the live domain down** until everything is ready (Abhinav said okay, but wants email and phone updated first).

### Storage (Cloudflare R2, decision 2)
- [ ] Create the **private** bucket (client reports) and the **public** bucket (insight files and forms), then the API token and CORS policy: [storage-setup-r2.md](storage-setup-r2.md).
- [ ] Set `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_PRIVATE_BUCKET`, `R2_PUBLIC_BUCKET`, `R2_PUBLIC_URL` in Vercel and `.env.local`.
- [ ] **Test the whole report flow on the live site** with a real-size (15 MB+) PDF: upload for a test client, sign in as that client, view, download, upload a second one and confirm the first is deleted from R2.
- [ ] **Re-test an insight PDF upload**, the conversion and the "Download PDF" button.
- [ ] Test a **form upload** (Admin → Forms) and the download from the public Forms page.

### Security
- [ ] **Rotate the secrets that were shared in chat:** the Cloudinary API secret and the Neon database password (then update Vercel and `.env`).
- [ ] **Confirm `AUTH_SECRET` is set** on Vercel (admin sign-in failed on 8 Oct because it was missing).
- [ ] **Give Abhinav his admin login**, and agree how he resets it.
- [ ] **Move GitHub, Vercel, Cloudflare and the other accounts** from Priyank's personal email to the company email, once the mailbox exists.

### Performance and hosting
- [ ] **Move to a production database plan.** The basic one makes the Indian market page slow; slow pages are unacceptable to the client.
- [ ] **Check the live site speed** after the first morning's warm-up, in every fund category.
- [ ] Decide on the dedicated server and the Gemini subscription (decision 7, TBD).

### Email
- [ ] **Create the company mailbox** on GoDaddy and link it to Gmail and Outlook (needs GoDaddy access, A-1). Most likely **invest@knowithcapital.com**; confirm the exact address first.
- [ ] **Verify the sender domain in Brevo** (SPF, DKIM, DMARC), create `BREVO_API_KEY` and set `OTP_FROM_EMAIL`, so sign-in codes come from the company address.
- [ ] Update the website's email address and phone numbers once Abhinav sends them (section 3).

### Content that depends on the live domain
- [ ] Check the **logo shows in the sign-in email** once the domain serves the site.
- [ ] Check the **QR code on an iPhone** (it opens the Play Store on Android; the App Store link is not verified).
- [ ] Submit `https://knowithcapital.com/sitemap.xml` to Google Search Console.
- [ ] **Open `/sitemap.xml` and `/robots.txt` on the live site** and check they load. They are type-checked but could not be opened in the local preview (OneDrive had not downloaded a Next.js file the preview needed).

---

## 2. Built, waiting for content (the page or admin tool exists)

- [ ] **SIF, AIF, Gift City and PMS lists** — layout, columns, sort/search, admin form and Excel/CSV import are done. Load the real data (Abhinav sends it).
- [ ] **Forms page** (footer → Forms) — built, with an admin upload tool. Upload the KYC, transfer, transmission and transaction forms.
- [ ] **Legal pages** (Privacy, Terms, Disclosures) — built, with an admin editor. Paste the final text (section 4 explains why the FundzBazar texts cannot be used as they are).
- [ ] **Quarterly Results Tracker** — built; admin updates it each quarter.
- [ ] **Client portfolio PDFs** — built; needs R2 connected and the client list loaded.
- [ ] **FAQs** — built; Abhinav can edit them in Admin → FAQs.

---

## 3. Waiting on Abhinav

- [ ] **A-1 GoDaddy access and OTPs** (he is free 5:00–6:00 PM).
- [ ] **A-2 Two phone numbers** for the website and the WhatsApp button, and the **email address**. The site still shows a demo phone and email.
- [ ] **A-3 Client list** (Excel with name and email), and how to handle emails shared by several family members (one email keeps only the first name).
- [ ] **A-4 Photos and key points for Our Story** (events, meeting investors, office, milestones with fund managers). Photos in high quality, PNG or JPG, shared through Google Drive.
- [ ] **A-5 Forms** to host (see section 2).
- [ ] **A-6 Final legal text** (see section 4).
- [ ] **A-7 Taxation write-up** (text and tables) for Insights.
- [ ] **A-8 Quiz content updates.**
- [ ] **A-9 Fund calculation formulas** he wants shown, and the formula for fine-tuning the performance data.
- [ ] **A-10 SIF, AIF, Gift City and PMS product data** (the columns are agreed; the lists are empty).
- [ ] **A-11 Re-check the Funds Bazar "existing client" login link** (it currently opens the Services page).
- [ ] **A-12 and A-13 Remaining content he mentioned.**
- [ ] **Transaction data** (capital in, dates, valuations) for the custom investor chart, or a decision on another route.
- [ ] **Both HTML report files** with his notes on how to present the data and what to remove.
- [ ] **iOS app link** for the QR code, if one exists.
- [ ] **LinkedIn and X (Twitter) addresses**, or tell us to remove those footer links. They currently go nowhere.
- [ ] **Who prepares the quarterly tracker file** (`new.json`) each quarter.
- [ ] **The monthly report routine:** by which day each month, and whether clients are emailed when a new report is uploaded.

---

## 4. Legal and compliance (resolve before launch)

- [ ] **Confirm ARN 46498.** The footer, trust bar and search-engine data now show **ARN-46498** (from Abhinav's tracker and market-cycle pages). Confirm it is the right number for Knowith Capital, or change it in one place (`NEXT_PUBLIC_ARN`).
- [ ] **Trust bar claims.** The home page still shows "SEBI Reg. Placeholder", "BSE Star MF Partner" and "ISO 9001:2015". Confirm which are true; we remove the rest. The footer also says AUM figures and testimonials are placeholders. Replace the placeholder numbers (AUM, years, families served) and confirm the testimonials are real and approved.
- [ ] **Do not publish the three FundzBazar documents unchanged.** They name Prudent Corporate Advisory Services and its ARN, and the privacy policy describes data this website does not collect (PAN, date of birth, bank details, passwords). Agree with Abhinav: Knowith-specific versions, or a clear note that they apply to the FundzBazar platform plus a short notice for this site. Then paste the final text in Admin → Legal Pages.
- [ ] **Licence to republish** NSE data, Trendlyne deal data and verbatim X posts in the Quarterly Results Tracker; drop whatever he is not licensed to show.
- [ ] **SEBI research-publishing check** of the tracker's content (promoter and marquee-investor deals, third-party stock commentary).
- [ ] **Privacy of client reports:** keep the report bucket private (no public access, no custom domain).

---

## 5. Still to build (we can do these without waiting)

- [ ] **Our Story page**: photo gallery plus article-style text, with admin-managed photos. (Page can be built now; the photos and text come from A-4.)
- [ ] **SEO keywords**: agree the list with Abhinav, then apply it to page titles, descriptions and headings. The technical groundwork is done (see section 6).
- [ ] **Weekly and calendar-year returns** (annual and quarterly) on the fund pages.
- [ ] **Store third-party fund data (mfapi.in, TigZig) in our own database** instead of re-fetching daily.
- [ ] **Story-style image icon on articles**, like the top stories on Value Research.
- [ ] **Custom investor chart** (net investment value, gross investment and real banking value over time; fund changes optional). Needs the transaction data above.
- [ ] **Portfolio review for non-clients:** automatic email asking for ISINs, units and fund names, then a generated report. Needs Abhinav to confirm the process; reading an MF Central statement is one option he is considering.
- [ ] **Interactive HTML chart in the final report:** parked until Abhinav confirms whether the PDF replaces it.
- [ ] **Fund pages: holdings and sector weights.** Blocked: there is no free data source.
- [ ] Optional: **Favourite and Compare** buttons on the product cards (needs saved favourites).
- [ ] Optional: email clients when a new portfolio report is uploaded.

---

## 6. Done

### Built earlier
- [x] Admin sign-in, credential reset, FAQ admin, quiz legibility fix.
- [x] Indian Market: mutual funds (with 1M–10Y returns, risk, rolling returns, SIP returns), ETFs, infinite scrolling, risk-free-rate setting.
- [x] Logo integrated in the navbar, footer and favicon.
- [x] Login page and contact-page updates.
- [x] Client portfolio PDFs (admin upload, one report per client, replace-and-delete, "My Portfolio" tab).
- [x] Quarterly Results Tracker, stored in the database, shown on Insights, admin-updatable.
- [x] Database moved to the new Neon project; code pushed to the company GitHub repository.
- [x] Client guide (one page per area) and fund-metric formulas documented.

### Done on 30 Nov – 2 Dec 2026
- [x] SIF, AIF, Gift City and PMS listings follow the standard performance layout (logo, category rank, inception, AUM, strategy, benchmark, returns 1M to since inception); AIF tab added.
- [x] **R2 is now preferred for storage** (decision 2): private reports go to R2 when `R2_PRIVATE_BUCKET` is set, public files when `R2_PUBLIC_BUCKET` is set; Cloudinary remains the fallback.
- [x] **Forms page and Admin → Forms** (upload, replace, hide, delete; groups KYC / Transfer / Transmission / Transaction / Other).
- [x] **Legal pages (Privacy, Terms, Disclosures) and Admin → Legal Pages**; the footer links now work (they pointed nowhere).
- [x] **Placeholder "Fake ARN-123456" removed** from the footer and trust bar; the ARN is now set in one place.
- [x] **SEO groundwork:** page titles and descriptions for each section, search-engine sitemap (including published insights), robots rules that keep admin, member and API pages out of search, social-share preview, and organisation data for search engines. Login, admin and member pages are marked "no index".
- [x] **Logo in the sign-in email and the default campaign templates.**
- [x] **Indian market page warm-up:** a new scheduled job builds the day's report at 6:10 AM IST so the first visitor no longer waits, and yesterday's numbers are never shown.
- [x] **Removed the "refreshes 6 AM, 11 AM, 2 PM" line** from the results tracker, which was untrue now that the admin updates it quarterly.
