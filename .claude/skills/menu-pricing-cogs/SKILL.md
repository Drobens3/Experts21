---
name: menu-pricing-cogs
description: "Cost every menu item and set prices: per-item COGS, target margins, two-tier pricing against Cuban-coffee anchors, delivery pricing and price-change triggers. Use for pricing, margin and COGS questions."
---

# Menu Pricing & COGS

## Item cost
Coffee + milk + syrup + cup, lid, sleeve and straw + garnish (+ allowance for waste, 3–5%). A 12 oz latte costs about $1.10–$1.70 (`docs/05-operating-costs.md`).

## Targets (estimate)
| Category | Target COGS % |
|---|---|
| Espresso drinks | 18–25% |
| Iced signatures with syrups/foams | 22–28% |
| Drip / cold brew | 12–20% |
| Pastry bought wholesale | 40–55% |
| Food made in-house | 30–38% |
| **Blended** | **28–32%** |

## Pricing rules
- Price = item cost / target COGS%. Round to price points (.25 or .50 steps).
- Check the result against the competitor price basket (`competitor-tracking`).
- **Two-tier:** keep cafecito, cortadito and colada close to local norms to bring in regulars, and make margin on signatures, food attach and retail bags.
- **Alt-milk:** charge for it, or build it into the base price (decide deliberately).
- **Delivery apps:** mark prices up to cover the 15–30% commission (verify current commission rates).
- **Triggers to review prices:** coffee contract up more than 20%, milk up more than 15%, or blended COGS above 32% for 2 months.

## Output
Item costing table (cost, price, COGS%, gross margin $), blended COGS for the expected mix, and price change recommendations.
