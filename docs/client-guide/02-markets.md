# 02 — Markets

The Markets page has two parts: **Global Markets** and **Indian Market**. You can switch between them at the top. Anyone can see this page without signing in.

## Global Markets

**What it shows:** 20 countries, with the size of each stock market, its 1-year return, its biggest company, and how much of the market is held by the top 10 companies and by the top company.

**Where the numbers come from**

| Information | Source |
|---|---|
| Index name, 1-year return, biggest company | Yahoo Finance |
| Market size, top 10 share, top 1 share, reason for the return | Estimated by AI. Marked **"est."** on the page |

**When it updates:** every morning at about 6 AM. You can also refresh it in Admin → Market Data.

**What the colours mean:** they show how much of the market is held by the top 10 companies. Blue is low (below 35%), amber is medium (35% to 55%) and red is high (above 55%).

## Indian Market: mutual funds

**What it shows:** every Regular plan (Growth option) in the category you choose, such as Large Cap, Flexi Cap or ELSS. Visitors can search, and click a heading to sort.

Direct plans and dividend options are not shown.

**The six tabs**

| Tab | What visitors see |
|---|---|
| Snapshot | Main returns, fund size, NAV and risk level |
| Returns | Returns from 1 month to 10 years, and SIP returns |
| Rolling | How the fund did over many different start dates, not just one |
| Portfolio | Fund size, benchmark, and the types of assets it may hold |
| Risk | How much the fund goes up and down |
| Details | Fund manager, charges, exit load, minimum investment, launch date |

**Where the numbers come from:** the official daily price file from **AMFI**, plus AMFI and SEBI information collected by a free service called TigZig. If TigZig does not have a fund's price history, the website tries a second service.

**When it updates:** every morning at about 6 AM. The website then prepares the page, so the first visitor does not have to wait.

### What the numbers mean

- **Return up to 1 year:** how much the fund has gone up or down in that time. If NAV went from ₹100 to ₹112, the return is 12%.
- **Return for 3, 5 or 10 years:** the average growth **per year**. If ₹100 became ₹133 in 3 years, that is about 10% a year.
- **SIP return:** the yearly return for someone who invested the same amount every month.
- **Volatility:** how much the price jumps around. A higher number means a bumpier ride.
- **Maximum drawdown:** the biggest fall from a high point in the last 3 years. A value of 20% means it once fell by 20% from its peak.
- **Sharpe ratio:** how much extra return the fund gave for the risk it took. Higher is better.
- **Riskometer:** the official risk label (Low to Very High). It comes from the fund company. We do not calculate it.
- **Lowest risk, Top quarter and similar labels:** how a fund compares with others in the same category.
- **A dash (—):** the fund is too new, or the information is not available.

**Why might another website show a different number?** It may use a different date or a different way of calculating. Ours uses the official NAV. The exact formulas are in the separate [fund formulas document](../fund-metrics-formulas.md).

## Indian Market: ETFs

Same layout as mutual funds, for Equity, Gold, Silver, Debt and International ETFs. The figures use the ETF's NAV, not its price on the stock exchange. If an ETF split its units, some returns are left empty so that a wrong number is not shown.

## Indian Market: SIF, AIF, Gift City and PMS

**What it shows:** one card for each product, with its manager, logo, category, rank, size, benchmark and returns from 1 month to since inception.

**Where it comes from:** **you.** These numbers do not update automatically. You add them in Admin → Products by typing or by uploading an Excel sheet. The website shows exactly what you enter.

**At the moment all four lists are empty**, so visitors see "We are curating this list". Steps and an explanation of every column are in [guide 08](08-admin-panel-guide.md), section 8.

## Quick answers

| Question | Answer |
|---|---|
| Can I change a mutual fund number? | No. They come from official data |
| Can I change a PMS or AIF number? | Yes, in Admin → Products |
| What if a data source stops working? | Funds still show, with a dash where a number is missing. Global Markets keeps showing the last report |
| Is this investment advice? | No. It is information to help people compare |
