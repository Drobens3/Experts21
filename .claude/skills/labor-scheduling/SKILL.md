---
name: labor-scheduling
description: "Build labor schedules from hourly sales curves and keep labor at target: staffing the morning peak, sales per labor hour, labor %, minimum coverage. Use for schedules, staffing levels and labor-cost questions."
---

# Labor Scheduling & Optimization

## Targets
- Labor (including payroll taxes) at **28–32% of sales**.
- Sales per labor hour (SPLH) = sales / labor hours. Base model: $48.6k / 874 h ≈ **$56** (estimate). Set targets per daypart.

## Method
1. Get the hourly transaction curve. Before opening, assume weekday peaks 7–10am (about 40% of daily volume), a lunch bump, and weekend brunch 9am–1pm (estimate). After opening, use POS data.
2. Convert to staffing: about 25–35 transactions per barista-hour at peak (estimate; adjust once real data exists). Minimum 2 people on shift for safety and breaks.
3. Peak positions: register/expo, bar 1 (espresso), bar 2 (iced/cold), floater (food, restock). Collapse positions off-peak.
4. Stagger shifts to the curve. Avoid unplanned overtime. Plan for seasonality (Nov–Apr up, summer down) and Miami events.
5. Weekly review: scheduled vs. actual hours, labor %, SPLH, and peak wait times.

## Output
Weekly schedule grid, hours and cost, labor %, SPLH, and coverage gaps.
