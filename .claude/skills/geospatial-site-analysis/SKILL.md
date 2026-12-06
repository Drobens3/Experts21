---
name: geospatial-site-analysis
description: "Score and compare candidate coffee-shop sites in Miami: rent, foot traffic, daytime population, nearby competitors, parking, zoning and flood risk. Use when shortlisting or evaluating a location."
---

# Geospatial Site Analysis

## Data
- Google Maps / Overture places, for competitors and anchors within 0.5 mi.
- Rents by submarket (`docs/01-market.md`) and LoopNet/Crexi listings.
- Miami 21 zoning atlas, or the county/municipal zoning map.
- FEMA Flood Map Service Center (flood zone, base flood elevation).
- City of Miami open-data building permits (construction nearby).
- Census OnTheMap (daytime workers). Traffic counts from FDOT.
- First check jurisdiction (City of Miami, another municipality, or unincorporated) in the Miami-Dade property search.

## Scorecard (weights total 100)
| Factor | Weight | 5 = best |
|---|---|---|
| All-in occupancy cost vs. projected sales | 25 | ≤10% of sales |
| Foot traffic & daytime population | 20 | Dense offices and residents, morning commute path |
| Competition within 0.5 mi | 15 | No strong specialty shop |
| Visibility, access, parking/transit | 15 | Corner, walk-up possible, parking or transit |
| Segment fit (`docs/02`) | 10 | Matches the core 25–39 professional plus local Latin base |
| Zoning, flood zone, building condition | 10 | Food use allowed; X zone; second-generation café |
| Co-tenancy / anchors | 5 | Gym, office lobby, grocer, campus |

## Output
Per site:
- Address, jurisdiction, size, asking rent and NNN
- Score table
- Competitors within 0.5 mi (name, distance, rating)
- Red flags
- Go / maybe / no
- Rank the sites and name the data still missing
