---
name: demographic-tourism-analysis
description: "Analyze Miami-Dade demographic, income, daytime-population and tourism data and turn it into customer-segment sizes for a coffee shop. Use for market sizing, neighborhood comparisons and segment validation."
---

# Demographic & Tourism Analysis

**Sources:**
- U.S. Census QuickFacts and ACS 5-year (tract/ZIP level via data.census.gov)
- Census OnTheMap for daytime workers
- Greater Miami Convention & Visitors Bureau (GMCVB) for visitors
- Miami-Dade RER Planning Research for local reports
- University enrollment (UM, FIU, MDC)

**County baseline** (`docs/01-market.md`): 2,802,029 residents; 70.6% Hispanic; 75.3% speak another language at home; median household income $71,753; 34.4% bachelor's degree or higher; 20.2M overnight visitors (FY2025).

**For a trade area** (a 0.5–1 mi walk, or a 5–10 min drive outside the core):
1. Residents; share aged 25–39 (the core specialty demographic); median income; household size.
2. Daytime workers (OnTheMap). This matters most for Brickell and Downtown.
3. Students within 1 mi.
4. Visitor exposure: hotel rooms nearby, attractions, cruise and event traffic, and the Nov–Apr seasonality.
5. Language mix, for the bilingual service plan.

**Turning this into demand (estimate):**
- Daily potential = (residents_25_39 × visit rate) + (daytime workers × visit rate) + visitors.
- State each visit rate as an assumption and test it against NCA's 47% past-day specialty penetration.
- Compare the result with the break-even of about 190–200 transactions/day.

**Output:** a trade-area table, a segment mix, and seasonality notes, with sources.
