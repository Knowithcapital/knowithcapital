# Client call 30 Oct 2026 — action checklist

Source: Gemini notes and the full transcript of the 30 Oct 2026 call (Abhinav Mehta and Priyank Bohra, 1h06m). The auto-notes garbled a few names and terms, so every item below was checked against the transcript.

- `[x]` done · `[ ]` open
- **Us** = Priyank and Ayushi · **Abhinav** = the client
- Items from the 8 Oct call that are still open are tracked in [action-items-2026-10-08.md](action-items-2026-10-08.md). This file only covers what came out of the 30 Oct call.
- **Next meeting: Monday 2 November.**

---

## 1. Received from Abhinav

- [x] **Terms of service** (`Terms of service.pdf`, 23 pages)
- [x] **Disclaimer** (`Disclaimer.pdf`, 2 pages)
- [x] **Privacy policy** (`Your privacy is important to us.docx`)
- [x] **Investor list** (`Email & Investors.xlsx`): columns Client and Email, 530 rows, all emails valid, 393 unique (about 137 repeats, probably family members sharing an email)

---

## 2. Our tasks

### Fund risk and returns (Markets → Indian Market)

- [ ] **Fix max drawdown showing for only 2 funds.** Likely the same root cause as the empty 1Y/3Y/5Y columns (NAV history only loaded for a quarter of the funds on the live site). The fix is committed locally as `f2971d1` but **not pushed**. Push, then recheck every category on the live site. — Us
- [x] **Relative risk rating in quartiles** within each category (best quarter to worst quarter), shown next to the SEBI riskometer label. — Us **Done:** "Risk vs category" and "Return for risk" columns on the Risk tab (code done, needs deploy).
- [x] **Keep the SEBI riskometer label** alongside our own measures (already shown; keep when adding quartiles). — Us **Done.**
- [x] **Make the risk-free rate (currently a fixed 6.5%) an admin-editable setting** so Sharpe updates when rates change. The source has no API, so either update it by hand or find an API. Define the Sharpe formula once so it applies to all funds. — Us **Done:** editable under Admin → Market Data; Sharpe recalculates on the next refresh. It is manual, not linked to a live benchmark rate (code done, needs deploy and the new database column).
- [x] **Rolling returns matrix** with selectable windows (for example a 1-year window over a 5-year period). — Us (Abhinav to send granular details) **Done:** new Rolling tab, window 1/3/5 years over the last 3 or 5 years (average, median, worst, best, % positive). Abhinav may still send finer requirements (code done, needs deploy).
- [x] **Add overseas funds** (international fund-of-funds) as a category; Abhinav expects the existing data source to cover them. — Us **Done:** "Overseas Funds" category, 48 funds (code done, needs deploy).
- [x] **Send Abhinav our current formulas** (returns, SIP, volatility, drawdown, Sharpe) so he can validate them. — Us **Written** in [fund-metrics-formulas.md](fund-metrics-formulas.md); still to be sent to him.
- [ ] **Fine-tune the performance data** so every fund has complete data, once Abhinav's formula arrives. — Us
- [ ] **Show-all-rows question:** Abhinav said showing every row is "too much" and should wait for phase two. We already show the whole category. Confirm what he wants to keep before changing anything. — Us / Abhinav (see section 4)

### Gift City, SIF and PMS

- [x] **Columns and a sample** for Gift City, SIF, AIF and PMS: received (the PMS listing screenshot). Cards now follow that layout. — Abhinav
- [ ] **Load the Gift City, SIF, AIF and PMS lists** (Admin → Products accepts Excel/CSV in the new columns; AIF tab added). — Abhinav sends data, Us load
- [ ] **Decide whether those pages should require login first**, as on the reference site Abhinav showed. — Us / Abhinav

### Login page

- [x] **Existing clients link:** point it at the plain FundzBazar login link (confirmed correct). Do not use the "client desk" link; it is only for certain clients. — Us **Partly done:** the setting is in place (`fundzbazarLogin` in `src/lib/config/site.ts`); it falls back to the current link until Abhinav confirms the exact FundzBazar login URL.
- [x] **New-client link:** keep it going to the FundzBazar account-opening page. — Us **Done.**
- [x] **Move the mobile app QR code** from the existing-client box to the "new to Knowith" box. — Us **Done.**
- [ ] **Check the QR code on iPhone.** It opens the Play Store on Android; the App Store was not verified. — Us
- [x] **Add a "Portfolio data" option** next to "Research & tools" on the login page (OTP sign-in, no password). — Us **Done:** "Your portfolio" choice next to "Research & tools" on the login card; signs in with the email code and opens the portfolio page.

### Client portfolio reports (changed on 18 Nov: now one PDF per client)

Abhinav's analytics reports are now delivered as **PDFs** (sample: the 91-page, 15 MB "Investment Snapshot" family report), uploaded per client from the admin panel, stored in a **private Cloudinary storage**, replaced each month, and downloadable by the client.

- [x] **Upload a PDF per client in the admin panel.** Admin → Portfolio Reports: choose PDF(s), pick the client, check the "as on" date; the client and date are pre-filled from the file name (code done, needs deploy and R2). — Us
- [x] **One report per client; a new upload automatically deletes the previous file** from storage. — Us (code done)
- [x] **Client sees a My Portfolio tab after signing in** (login → "Your portfolio", or the side menu): read the PDF on the page, open it in a new tab, or download it. — Us (code done)
- [x] **Private storage:** the PDF sits in a private bucket and is opened only through a one-minute signed link after the site checks the signed-in client. Removing a client deletes their PDF. — Us (code done)
- [x] **Large files:** the browser uploads straight to storage, bypassing the website server's size limit. The current Cloudinary Free plan caps each file at **10 MB**, so the 15 MB sample will not upload until it is compressed or the plan is upgraded (see the open item below). — Us (code done)
- [x] **Support bulk upload:** several PDFs at once. — Us (code done)
- [x] **Cloudinary connected locally** (`CLOUDINARY_URL` in `.env.local`) and tested end to end: private upload, signed read, anonymous access blocked (401), delete, and public image/PDF upload. — Us
- [ ] **Add `CLOUDINARY_URL` to Vercel (Production) and redeploy.** Until then uploads are switched off on the live site. Steps in [storage-setup-cloudinary.md](storage-setup-cloudinary.md). — Us
- [ ] **Rotate the Cloudinary API secret**, since it was shared in a chat (Settings → API Keys). — Us
- [ ] **Decide how to handle reports over 10 MB** (the sample is 15 MB): compress the PDF, upgrade the Cloudinary plan, or use Cloudflare R2 for the private reports ([storage-setup-r2.md](storage-setup-r2.md), already supported). — Abhinav / Us
- [ ] **Test the full flow after Cloudinary is connected on Vercel** with the sample PDF and a real client email: upload, sign in, view, download, then upload a second PDF and confirm the first disappears from Cloudinary. — Us
- [ ] **Decide the monthly routine:** who uploads, and by which day each month. Optionally email clients when a new report is uploaded. — Abhinav / Us
- [x] ~~Admin upload of HTML reports with an on-page viewer~~ — replaced by the PDF flow above (the earlier HTML version was removed before it was used).
- [ ] **Universal report layout:** no longer needed if reports are always the PDF Abhinav exports. Confirm with him whether the interactive-HTML idea is dropped or comes back later. — Abhinav
- [ ] **Merge the interactive HTML chart into the final report:** parked until Abhinav confirms whether the PDF replaces it. — Us

### File storage: Cloudinary

- [x] **Insights uploads (PDFs, covers, charts) now use Cloudinary** when it is configured; older files saved on Vercel Blob keep working. Cloudflare R2 remains supported as an alternative. (Code done, needs the variable on Vercel.) — Us
- [x] **Insight "Download PDF" now goes through the website** (`/api/v1/insights/<id>/pdf`), because Cloudinary blocks direct public links to PDFs by default. Drafts stay admin-only. (Code done.) — Us
- [ ] **Re-test an insight PDF upload, conversion and the Download PDF button** once Cloudinary is connected on Vercel. — Us

### Custom investor performance chart

- [ ] **Design the chart:** net investment value, gross investment (accounting basis) and real banking value over time. — Us
- [ ] **Decide the data route** (needs date-wise transactions: capital in, dates, valuations; Abhinav says he has these in his files). — Us / Abhinav
- [ ] **Show fund changes on the chart** (when a client moves between funds), if Abhinav wants it. — Us

### Book a consultation and non-client reviews

- [x] **Reason selector at the top of the form as three buttons:** Portfolio review, General inquiry, General assistance. Remove "Mutual fund allocation". — Us **Done** on both the Contact page and the homepage form.
- [ ] **Portfolio-review intake for non-clients:** automatic email asking for ISINs, unit counts and fund names; then generate the report and send it automatically or by hand; use their contact details to follow up if the data looks wrong or false. — Us (Abhinav to confirm the process)
- [ ] **Consider reading an MF Central statement** as the data source for non-client reviews. — Abhinav is thinking it over

### Homepage, Insights and documentation

- [x] **Remove the hardcoded "guided by experience" text** from the homepage. — Us **Done:** the whole Leadership section (including the "Placeholder Name" cards) is removed.
- [x] **Keep that section minimal** (possibly just Abhinav's name); no separate team-profile page. — Us **Done** (section removed; add a name later if Abhinav wants one).
- [x] **Confirm new Insights articles appear automatically on the homepage.** On checking, the homepage section was three hardcoded sample cards, so the promise was not true. It now shows the three newest published insights and hides itself when there are none. (Code done, needs deploy.) — Us
- [x] **Write documentation** for market insights, how the quiz works, and how to use the admin panel, so Abhinav can self-serve when the team is unavailable. — Us. **Done:** a nine-part guide in [client-guide](client-guide/README.md) covering every page, where the data comes from and is stored, the logic, and the admin panel.
- [ ] **Add the photo story to Our Story** (historical photos with fund managers and personal milestones), once the photos arrive. — Us

### Legal text

- [ ] **Do not publish the three FundzBazar documents unchanged.** They name Prudent Corporate Advisory Services Ltd. and its ARN, and the privacy policy describes data we do not collect (PAN, date of birth, bank details, passwords). Agree with Abhinav: Knowith-specific versions, or a clear note that they apply to the FundzBazar platform plus a short notice for our own site. — Us / Abhinav
- [ ] **Add the final legal text** to the Terms, Privacy and Disclaimer pages. — Us

### Client list

- [ ] **Import the investor sheet** through Admin → Client Access (duplicate emails keep only one entry and the first name). — Us
- [ ] **Confirm how repeated emails should be handled** (one email shared by several family members). — Us / Abhinav

### Found and fixed while working on the list

- [x] **The homepage contact form only showed a "demo" popup and sent nothing.** It now uses the same working form as the Contact page, so enquiries from the homepage reach the inbox. (Code done, needs deploy.)
- [x] **Navbar logo no longer squeezes against the menu on mid-size screens;** the menu collapses to the hamburger below 1100px. (Code done, needs deploy.)
- [x] **Removed stale copies of the old insecure endpoints from the working folder** (public seed/login routes and the open grok proxy). They were untracked, identical to the version an earlier commit removed on purpose, and they broke local development.

- [x] **Removed the "Narrative & Numbers" card from Calculators.** It linked to a page that does not exist (404). Bring it back only if Abhinav wants a business-valuation tool built.

### Launch

- [ ] **Plan versioned releases** for the 1 January target: basic features first, time-consuming items later. — Us
- [ ] **Agree the phase-one and phase-two split** with Abhinav (for example, rolling returns and full lists in phase two). — Us / Abhinav

---

## 3. Abhinav's tasks

- [ ] **Sample sheet and required columns for Gift City, SIF and PMS**, posted on the WhatsApp group.
- [ ] **Formula for fine-tuning performance data** (he said he would work on it that night).
- [ ] **Both HTML report files** plus his requirements: how to present the data and what to remove.
- [ ] **List of project issues** and the information we need from him.
- [ ] **Photos, improved and uploaded to Google Drive** with the share link. PNG or JPG, high quality. Fix lighting and blur with Canva or Picsart (free "unblur" tools) without changing faces.
- [ ] **Transaction data** for the custom investor chart, or a decision on how we can get it.
- [ ] **Pending items he named himself:** A4, A5, the quiz, taxation and rolling returns.
- [ ] **Decide the portfolio-review intake process** for non-clients.
- [ ] **Legal text decision** (see the legal section above).
- [ ] **iOS app link** for the QR code, if one exists.
- [ ] **Checkpoint:** anything he promised "in the meantime" should reach us before Monday.

---

## 4. Questions to confirm on Monday

1. **Show all rows or not?** We already show the whole category. Does he want the full list now, or only the top funds until phase two?
2. **Our Story page:** yes or no? He said no team-profile page, but he also wants a photo story with fund managers.
3. **Login-gated product pages:** should Gift City, SIF and PMS require OTP login first, like the reference site?
4. **Legal text:** which version should we publish, and does Knowith have its own ARN (the documents show Prudent's, 9992)?
5. **Client transaction data:** what can he export for the custom chart?
6. **Portfolio-review requests from non-clients:** what is the intake flow?
7. **iOS app link** for the QR code.
8. **Colours:** Priyank asked about the website colours and he said it looks fine; confirm he is happy with the recoloured logo (teal and gold instead of blue).

---

## 5. Corrections to the call notes

- **The "Very High" risk label is the SEBI riskometer**, copied from AMFI/SEBI filings. We have no threshold of our own that assigns it. Volatility, drawdown and Sharpe are the numbers we calculate. Priyank's explanation on the call was inaccurate; clarify on Monday.
- **"SB" means SEBI**, and "SAF" means SIF.
- **Garbled in the transcript:** the name of Abhinav's external portfolio analytics tool, and the names of the two fund managers in his photos.

---

## 6. Deploy notes for this batch

- [ ] **Push the drawdown/NAV-history fix** (`f2971d1`) and the new work. Two schema changes are additive and are created by the build's `prisma db push`: the `ClientReport` table and a new `riskFreeRatePct` column on `AppConfig`.
- [ ] **After deploying, open Admin → Market Data** and check the risk-free rate card loads, then **Admin → Portfolio Reports** and **Admin → FAQs / Products**.
- [ ] **Test the portfolio flow end to end** (see the portfolio section above): needs Cloudinary connected on Vercel first.
- [ ] **Database change:** this build replaces the earlier `ClientReport` table with a new `PortfolioReport` table. The earlier table was never used for real data, and the build's `prisma db push` drops it.

---

## 7. Quarterly Results Tracker on the Insights page (22 Nov)

Abhinav's tracker (`template.html`, `build.py`, `library.json`, `index.html`) now lives on the website. Details and the source list are in [results-tracker.md](results-tracker.md).

- [x] **Store all the tracker data in the database** (one library record, a summary and an update log) and **load it every time** the page opens. — Us (code done)
- [x] **Port `build.py` to the website** so an admin update applies the same rules (merge by key, double-check flags, NSE-verified aggregates, sector narrative, 60-day retention). Checked: identical totals, sector table and narrative on the supplied library. — Us (code done)
- [x] **Admin → Results Tracker:** upload `new.json` (merge) or a full `library.json` (replace), see added / replaced / skipped, update history, download the current library. — Us (code done)
- [x] **Show it on the Insights page:** a card with live counts, and a page at `/insights/quarterly-results` with the tracker in a self-sandboxed frame, recoloured to the site theme. — Us (code done)
- [x] **Check where the data was collected** (Craytheon scorecard and company filings; NSE and Screener.in for verification; Trendlyne and NSE for deals; Upstox, RushLane and others for monthly numbers; X for third-party views). Listed in [results-tracker.md](results-tracker.md). — Us
- [x] **Load the supplied library into the database** (489 results, 120 deals, 15 monthly, 146 events, 693 X posts). Loaded into the new database. — Us
- [ ] **Load the library into the live database** (or upload `library.json` once in Admin → Results Tracker after deploying). — Us
- [ ] **Automatic fetching of new data** is not built: the sources are third-party sites whose terms and bot protection we must not bypass. It needs permitted access (an NSE data licence or feed, Trendlyne and X API subscriptions or another provider). Decide whether to pursue it and with which feeds. — Abhinav / Us
- [ ] **Who prepares `new.json`, and how often** (the page promises refreshes at 6 AM, 11 AM and 2 PM IST). — Abhinav
- [ ] **Confirm the right to republish** NSE data, Trendlyne deal data and verbatim X posts, and drop whatever he is not licensed to show. — Abhinav
- [ ] **Compliance check** of the tracker's content (promoter and marquee-investor deals, third-party stock commentary) against SEBI's rules for who may publish research. — Abhinav
- [ ] **Confirm ARN 46498** (taken from the tracker's disclaimer) and replace the placeholder ARN in the footer and the trust bar. — Abhinav / Us
- [ ] **After deploying:** set the new `POSTGRES_*` variables, run the schema update, upload the library, and open `/insights` to check the card and `/insights/quarterly-results`. — Us
