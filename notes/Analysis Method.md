---
title: Analysis Method
tags: []
created: 2026-05-05T00:00:00.000Z
---

# Analysis Method

# How the FA1 routing CSV was analyzed

This note describes the **method** used to produce routing summaries from DXG-style exports, e.g. `insights-inhalasi.md` (inhalation) and `insights-semsol.md` (semi-solid / mixed FA1 SKUs). The same pipeline applies to similar CSVs; **outputs differ** when step sets, activities, or column names differ between extracts.

---

## 1. Environment

- **Tooling:** Python 3 (stdlib only: `csv`, `collections`).
- **Why not Excel-only:** Scripted parsing gives exact unique counts, grouping by step, and consistent handling of many columns without manual pivot errors.

---

## 2. Encoding

The file is **not UTF-8**. Reading with UTF-8 fails on bytes typical of **Windows-1252** (e.g. en-dash or similar in the title row).

**Check used:**

```python
for enc in ("utf-8", "utf-8-sig", "cp1252", "latin-1"):
    try:
        open(path, encoding=enc).read()
        print("OK", enc)
    except UnicodeDecodeError:
        print("FAIL", enc)
```

**Result:** `cp1252` succeeded; all later reads used `encoding="cp1252"`.

---

## 3. Header and row shape

The export has **two preamble lines** before the real header (title + blank line). The column header row is the **first line that starts with** `Product No`.

**Pattern:**

1. Read all lines with `readlines()`.
2. Find index `header_idx` where `line.strip().startswith("Product No")`.
3. Pass `lines[header_idx:]` to `csv.DictReader` so field names align with data.

**Empty rows:** After parsing, rows where **every** value is empty/whitespace are dropped so totals reflect real detail lines only.

**Key normalization:** Strip whitespace from **keys** and **values** after `DictReader` (`k.strip()`, `v.strip()`) so lookups like `"Production Unit"` and `"DFF IN LINE"` are stable.

**Schema drift between exports:** After the first `DictReader` row, record `reader.fieldnames` (or the keys of `norm(first_row)`). Compare across files. Example: semi-solid may expose `Status Operation` where inhalation had `Rev Oprn No`; semsol adds `DFF STORAGE`. Scripts that hard-code column names should branch or use `.get()` with safe defaults.

---

## 4. Core queries (logic)

These are the questions mapped to code:

| Question | How it was computed |
| --- | --- |
| How many **Product No**? | `set(r["Product No"] for r in rows if r.get("Product No"))` → `len(...)`. |
| List products / org | Same set; also `set(r["Org"])` |
| **Recipe** / **Routing** cardinality | Unique tuples `(Recipe No, Recipe Ver)` and `(Routing No, Routing Ver)`. |
| **Steps** per product | `defaultdict(set)`: for each row with a product, `steps_by_product[pn].add(Step)`. |
| **MC lines vs step** | For each row, if `Resources.startswith("MC-")`, add `Resources` to `step_to_mc[Step]`. (In this file, `Resources` holds `MC-*`; `Production Unit` holds `FPMC*` codes.) |
| **LB labor** per step | Same pattern with `Resources.startswith("LB-")`. |
| **DFF IN LINE** by step | `defaultdict(Counter)` or nested dict: for each row with non-empty `DFF IN LINE`, increment count for that `Step` and flag value. **Literal text varies by export** (`IN LINE` / `NOT IN LINE` vs `NOT INLINE`, etc.); report raw values and optionally normalize in a second pass if comparing systems. |
| **DFF STORAGE** (if column exists) | `Counter(r.get("DFF STORAGE", "").strip() for r in rows)`; treat blank as its own bucket. |
| **Activity** distribution | `Counter(r["Activity"] for r in rows)`. |
| **Main MC run** times / qty | Filter: `Resources.startswith("MC-")` and `Activity` in the **export’s** set of primary physical activities (inhalation: `FILLING`, `SHRINKING`, `LABELING`, `PACKING`; semi-solid: add `MIXING`). Then read `Usage`, `Usg Um`, `Quantity`, `Qty Um`. |
| **Blank DFF** rows | Count rows where `not r.get("DFF IN LINE", "").strip()`, optionally grouped by `Product No`. |
| **Oprn No** diversity | Unique non-empty `Oprn No`. |
| **Rows per product** | `Counter(r["Product No"] for r in rows)` — catches **asymmetric** extracts (same columns, different routing depth per SKU). |
| **Step set per product** | For each `Product No`, `frozenset(int(r["Step"]) for r in rows if r["Step"].isdigit())` (or equivalent); cluster products with the same step set. |
| **Routing archetype (MC signature)** | For each product, for each numeric step in order, pick the `MC-*` on the first matching primary activity in a fixed priority (e.g. `MIXING`, `FILLING`, `LABELING`, `PACKING`). Build tuple `(step, mc_id), ...`. Group products with the same tuple to describe “templates” (e.g. mix→fill→pack vs fill→pack only). |
| **Costing / indirect prefix** | On rows where `Activity` is `* COSTING *` (or `Resources` matches your indirect pattern), `Counter` the first segment of `Resources` (e.g. `X1-` vs `F1-`) to compare extract families. |

---

## 5. Example consolidated script

Below is a **single runnable sketch** that reproduces most of the summary statistics (adjust `path` as needed):

```python
import csv
from collections import defaultdict, Counter

path = r"d:\Docs\Recipe\FA1\CSV - Routing IO FA1 inhalasi.csv"  # or semsol.csv

with open(path, newline="", encoding="cp1252") as f:
    lines = f.readlines()

header_idx = next(i for i, line in enumerate(lines) if line.strip().startswith("Product No"))
reader = csv.DictReader(lines[header_idx:])

def norm(r):
    return {k.strip(): (v.strip() if isinstance(v, str) else v) for k, v in r.items()}

rows = [
    norm(r)
    for r in reader
    if any(v for v in r.values() if v and str(v).strip())
]

products = {r["Product No"] for r in rows if r.get("Product No")}
recipes = {(r["Recipe No"], r["Recipe Ver"]) for r in rows if r.get("Recipe No")}
routings = {(r["Routing No"], r["Routing Ver"]) for r in rows if r.get("Routing No")}

step_mc = defaultdict(set)
dff_by_step = defaultdict(Counter)
blank_dff_by_product = Counter()

for r in rows:
    step = r.get("Step", "")
    res = r.get("Resources", "")
    if res.startswith("MC-"):
        step_mc[step].add(res)
    dff = r.get("DFF IN LINE", "").strip()
    if step and dff:
        dff_by_step[step][dff] += 1
    if not dff:
        blank_dff_by_product[r.get("Product No", "?")] += 1

print("rows", len(rows))
print("products", len(products), sorted(products))
print("recipes", len(recipes))
print("routings", len(routings))
print("MC by step:", {s: sorted(step_mc[s]) for s in sorted(step_mc, key=int)})
print("DFF by step:", {s: dict(dff_by_step[s]) for s in sorted(dff_by_step, key=int)})
print("blank DFF rows by product:", dict(blank_dff_by_product))
print("activities:", Counter(r.get("Activity", "") for r in rows))
```

For **semsol**, extend the loop with optional `DFF STORAGE` counts and, if needed, `Counter` on `Product No` for rows-per-product. For **main MC timing**, include `MIXING` in the activity filter when that export has mix steps.

---

## 6. Validation habits

- **Cross-check row math:** `len(rows) == sum(rows per product)` always. If every product has the same depth, you get a tidy factorization (inhalasi: 136 = 4 × 34). If depths differ (semsol), equality still holds but **min/max rows per product** is worth printing.
- **Spot-read the CSV** with `grep` on one `Product No` and one `Oprn No` to confirm DFF blanks and usage minutes match script output.
- **Distinguish columns:** Confirm whether IDs live under `Resources` vs `Production Unit` before stating “production unit” in prose; this export mixes naming conventions.
- **Sanity-check global “MC by step”:** Aggregating `MC-*` by `Step` across **all** products in one file can imply machines that never co-exist on one SKU (different routings reuse step numbers). Prefer **per-product** step sets and **archetype** grouping for narrative summaries.

---

## 7. Reuse for `CSV - Routing IO FA1 semsol.csv`

Use the **same** pipeline: try `cp1252`, locate `Product No` header row, `DictReader`, then rerun the same aggregates. Expect different **product count**, **steps**, and **resource** strings; the query shapes stay the same.

**Semi-solid extract differences:**

- Extra column `DFF STORAGE` (e.g. `FPP-STOR-SSL` vs blank); summarize with `Counter` on that field.
- `DFF IN LINE` text may read `NOT INLINE` instead of `NOT IN LINE` — normalize or report literals as stored.
- `Status Operation` appears in the header where other extracts had `Rev Oprn No`; keep using stripped dict keys after `DictReader`.
- Routings are **not uniform**: group products by `frozenset(int(Step))` or by tuples of `(step → MC resource on MIXING/FILLING/LABELING/PACKING)` to describe archetypes.

**Output:** `insights-semsol.md` documents counts, the seven `MC-*` resources, and routing archetypes for this file.