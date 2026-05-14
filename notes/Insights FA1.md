---
title: Insights FA1
tags: []
created: 2026-05-05T00:00:00.000Z
---

# Insights FA1

# Analysis: `CSV - Routing IO FA1 semsol.csv` (semi-solid / FA1 SSL routing export)

**Source:** Approved recipe routing export (title row: DXG – Approved Recipe Routing Detail).\
**Encoding:** Windows-1252 (`cp1252`); preamble rows before the `Product No` header (same pattern as the inhalasi extract).

**Scope note:** The export is labeled semi-solid routing in the filename, but **Product Description** includes non–semi-solid items (e.g. lyophilized powder, topical solution). Treat this file as **whatever SKUs are included in this FA1 routing extract**, not purely creams/ointments.

---

## Scale

| Metric | Value |
| --- | --- |
| Data rows | **624** |
| Unique **Product No** | **26** |
| Org | **FA1** only |
| Distinct **Recipe No** + **Recipe Ver** | **26** |
| Distinct **Routing No** + **Routing Ver** | **26** |
| Distinct **Oprn No** | **72** |
| Routing step numbers present globally | **10, 20, 30, 40** (not every SKU uses all four) |

Rows per product **vary** (8–34) because routings differ in length.

---

## Unique MC machine resources (`Resources`)

Across the file there are **seven** distinct `MC-*` resources:

| MC resource | Typical role in this extract |
| --- | --- |
| **MC-MIX-FRYMA** | Mixing (Fryma) |
| **MC-MIX-MV809** | Mixing (MV809) |
| **MC-FILL-UNIPAC** | Tube/carton filling (Unipac line) |
| **MC-FILL-BONA** | Filling (Bona) |
| **MC-FILL-EDM3295** | Filling (EDM3295) |
| **MC-LABL-CY2200A** | Labeling |
| **MC-PACK-SSOL** | Packing (semi-solid pack line) |

**Column reminder:** As with the inhalasi file, `Production Unit` carries rollup codes (`FPMCMIXFRYMA`, `FPMCFILLUNIPAC`, `FPMCPACKSSOL`, etc.). The `Resources` column carries `MC-*` **/** `LB-*` IDs used on operations.

---

## Routing archetypes (by step numbers and main MC line)

Step numbers are **not** the same physical meaning for every SKU: most creams use **10 → 20 → 30** (mix → fill → pack with pack at step **30**). Two SKUs use a **four-step** chain **10 → 20 → 30 → 40** (adds labeling). A few SKUs are **short** routes.

### A. Steps **10, 20, 30** — mix → fill → pack (19 products)

Main MC line on the primary run activities:

| Step | Typical operation | MC (main run) |
| --- | --- | --- |
| **10** | MIXING | **MC-MIX-FRYMA** or **MC-MIX-MV809** |
| **20** | FILLING | **MC-FILL-UNIPAC** or **MC-FILL-BONA** |
| **30** | PACKING | **MC-PACK-SSOL** |

**Sub-families:**

1. **17 products:** `MC-MIX-FRYMA` → `MC-FILL-UNIPAC` → `MC-PACK-SSOL`\
   A-10960, A-11030, A-11329, A-12130, A-12203, A-12451, A-12453, A-14016, A-14510, A-14517, A-14529, A-14530, A-14544, A-14550, A-14553, A-14581, A-14582

2. **2 products:** `MC-MIX-MV809` → `MC-FILL-BONA` → `MC-PACK-SSOL`\
   A-11136, A-14512

### B. Steps **10, 20** — fill → pack only (2 products)

No mixing operation in this routing extract.

| Step | MC (main run) |
| --- | --- |
| **10** | **MC-FILL-UNIPAC** |
| **20** | **MC-PACK-SSOL** |

Products: **A-12265**, **A-12266**

### C. Steps **10, 20, 30, 40** — mix → fill → label → pack (2 products)

| Step | MC (main run) |
| --- | --- |
| **10** | **MC-MIX-FRYMA** |
| **20** | **MC-FILL-EDM3295** |
| **30** | **MC-LABL-CY2200A** |
| **40** | **MC-PACK-SSOL** |

Products: **A-12411**, **A-12412** (PROXIDIL topical solutions)

### D. Step **10** only — pack-only route (2 products)

| Step | MC (main run) |
| --- | --- |
| **10** | **MC-PACK-SSOL** |

Products: **A-12446**, **A-12616** (PAMORELIN variants; single packing operation in extract)

### E. Step **10** only — mix-only route (1 product)

| Step | MC (main run) |
| --- | --- |
| **10** | **MC-MIX-FRYMA** |

Product: **B-10421** (bulk permethrin cream — mixing only in this extract)

---

## DFF flags (vs inhalasi naming)

| Column | Values in this file |
| --- | --- |
| **DFF IN LINE** | `NOT INLINE` only wherever populated (**624** populated rows). There are **no** `IN LINE` values and **no** blank DFF rows in this extract. |
| **DFF STORAGE** | `FPP-STOR-SSL` on **164** rows; blank on **460** rows (often costing lines without storage code). |

So unlike the inhalasi CSV (which used `IN LINE` / `NOT IN LINE` and mixed inline across steps), this semi-solid extract marks **everything** `NOT INLINE` for `DFF IN LINE`.

---

## Activity mix (all rows)

| Count | Activity |
| --- | --- |
| 336 |  *COSTING*  |
| 50 | STP PACKING |
| 50 | PACKING |
| 46 | STP FILLING |
| 46 | FILLING |
| 44 | STP MIXING |
| 44 | MIXING |
| 4 | STP LABELING |
| 4 | LABELING |

Labeling activities appear only on the **two** four-step SKUs (A-12411, A-12412).

---

## Costing resource prefix

Indirect / costing lines use `X1-*` resources in `Resources` (336 rows), not `F1-*` as in the inhalasi inhalation extract.

---

## Product catalog (all 26)

| Product No | Description | Recipe Ver | Routing Ver |
| --- | --- | --- | --- |
| A-10960-00 | MOMETASONE FUROATE CREAM 0.1% 10 G | 9 | 1 |
| A-11030-00 | VOLTADEX GEL 1% 20 G | 19 | 2 |
| A-11136-00 | PRONALGES SUPPOSITORY 100 MG | 11 | 4 |
| A-11329-00 | EVALEN CREAM 0.1% 10 G | 9 | 3 |
| A-12130-00 | DESOXIRON CREAM 0.25% 15 G | 4 | 1 |
| A-12203-00 | DESOXIMETASONE CREAM 0.25% 15 G | 8 | 1 |
| A-12265-00 | PERMETHRIN CREAM 5% 10 G | 1 | 1 |
| A-12266-00 | SCAMETRIN CREAM 5% 30 G | 8 | 4 |
| A-12411-00 | PROXIDIL TOPICAL SOLUTION 5% 30 ML | 4 | 3 |
| A-12412-00 | PROXIDIL TOPICAL SOLUTION 2% 30 ML | 2 | 2 |
| A-12446-00 | PAMORELIN LYOPHILIZED POWDER FOR INJECTION 3.75 MG + KIT | 5 | 1 |
| A-12451-00 | ACANTHE SPF FOR NORMAL TO DRY SKIN CREAM 30 G | 4 | 1 |
| A-12453-00 | DERMAPRO CREAM 0.0035% 30 G | 4 | 1 |
| A-12616-00 | PAMORELIN LYOPHILIZED POWDER FOR INJECTION 11.25 MG + WFI PFS | 2 | 0 |
| A-14016-00 | TERMISIL CREAM 1% 10G | 15 | 5 |
| A-14510-00 | FORDERM CREAM 0.05% 10 G | 9 | 3 |
| A-14512-00 | FLADYSTIN OVULAE | 13 | 5 |
| A-14517-00 | CINOGENTA CREAM 10 G | 11 | 3 |
| A-14529-00 | DERMOVEL CREAM 0.1% 10 G | 14 | 3 |
| A-14530-00 | ZELFACE CREAM 20% 10 G | 13 | 5 |
| A-14544-00 | DERMOVEL CREAM 0.1% 5 G | 11 | 4 |
| A-14550-00 | KETRICIN OINTMENT 0.1% 5 G | 15 | 4 |
| A-14553-00 | AFUCID CREAM 2% 5 G | 15 | 5 |
| A-14581-00 | KETOCONAZOLE CREAM 2% 10 G | 11 | 3 |
| A-14582-00 | EVALEN GEL 0.1% 10 G | 9 | 2 |
| B-10421-00 | BULK PERMETHRIN CREAM 5% | 3 | 0 |

---

## Takeaways

1. **26 FA1 products**, **624** routing detail lines, **7** distinct `MC-*` resources — much more heterogeneous than the inhalasi file’s fixed four-step / four-machine pattern.
2. **Dominant template:** **steps 10–20–30** = **mix → fill → pack**, with **MC-PACK-SSOL** at step **30** (not step 40).
3. **Only two SKUs** add **labeling** and use **step 40** packing (PROXIDIL solutions).
4. `DFF IN LINE` is uniformly `NOT INLINE` here; compare carefully to inhalasi exports that used `IN LINE`.
5. **Costing** rows use `X1-*` indirect codes in this extract.

---

## Related

- Inhalation line analysis: `insights.md`
- Method / queries: `analysis-method.md`

# Analysis: `CSV - Routing IO FA1 inhalasi.csv`

**Source:** Approved recipe routing export (“DXG – Approved Recipe Routing Detail”).\
**Encoding:** Windows-1252 (`cp1252`); first two rows are title/blank, header starts at row 3 (`Product No`, …).

---

## Scale

| Metric | Value |
| --- | --- |
| Data rows (after header) | **136** |
| Rows per product | **34** (same structure for all four) |
| Unique **Product No** | **4** |
| Org | **FA1** only |
| Distinct **Recipe No** + **Recipe Ver** | **4** (one per product) |
| Distinct **Routing No** + **Routing Ver** | **4** (one per product) |
| Distinct **Oprn No** (operations) | **16** (four operations × four products: FILL / SHRNK / LABE / PACK per SKU) |

---

## Products

| Product No | Description | Recipe | Routing |
| --- | --- | --- | --- |
| A-12628-00 | SEVOFLURANE LIQUID FOR INHALATION 250 ML | A-12628-FA1 v2 | A-12628-FA1 v1 |
| A-12709-00 | SEVODEX LIQUID FOR INHALATION 250 ML | A-12709-FA1 v2 | A-12709-FA1 v1 |
| A-12763-00 | ISOFLURANE LIQUID FOR INHALATION 250 ML | A-12763-FA1 v1 | A-12763-FA1 v0 |
| A-12764-00 | ISORANE LIQUID FOR INHALATION 250 ML | A-12764-FA1 v1 | A-12764-FA1 v0 |

---

## Routing steps and MC machine lines (`Resources`)

All four products use the **same four routing steps** and the **same four MC resources** on the main run activities (FILL → SHRINK → LABEL → PACK):

| Step | MC resource (machine line) |
| --- | --- |
| **10** | MC-FILL-FLURAN |
| **20** | MC-SHRINK-FLU |
| **30** | MC-LABL-FLURAN |
| **40** | MC-PACK-FLURAN |

Each step also uses a paired **labor** resource on setup/run lines:

- Step 10: **LB-FILL-FLU**
- Step 20: **LB-SHRINK-FLU**
- Step 30: **LB-LABL-FLU**
- Step 40: **LB-PACK-FLU**

**Note:** In this extract, column **Production Unit** holds cost rollup codes such as `FPMCFILLFLURAN`, `FPMCSHRINKFLU`, `FPMCLABLFLURAN`, `FPMCPACKFLURAN` — **not** the `MC-*` IDs. The `Resources` column carries the `MC-*` / `LB-*` IDs referenced above.

---

## DFF IN LINE (inline vs offline)

Across **all** data rows:

- **Step 10:** **NOT IN LINE** only (28 rows = 7 rows × 4 products on this step in the extract).
- **Steps 20–40:** Manufacturing lines (STP + main run for LB/MC) are **IN LINE**;  ***COSTING***  rows are **NOT IN LINE** for **A-12628** and **A-12709** only.

**Data gap:** For **A-12763** and **A-12764**,  ***COSTING***  rows have an **empty** `DFF IN LINE` (18 rows per product). So inline/offline totals in the CSV understate “NOT IN LINE” for those two SKUs unless fixed upstream.

**Summary for planning (matches your shorthand):** Steps **20–40** are **IN LINE** for the physical routing lines; step **10** is **NOT IN LINE** in this export; costing lines are explicitly NOT IN LINE where populated.

---

## Activity mix (all rows)

| Count | Activity |
| --- | --- |
| 72 |  *COSTING*  |
| 8 each | STP FILLING, FILLING, STP SHRINKING, SHRINKING, STP LABELING, LABELING, STP PACKING, PACKING |

---

## Two timing / batch families (main MC run)

**A-12628 / A-12709** (1050 pc on MC main run after fill):

- FILLING: 95 min
- SHRINKING / LABELING / PACKING: **300** min each

**A-12763 / A-12764** (1080 pc):

- FILLING: 95 min
- SHRINKING / LABELING / PACKING: **200** min each

Setup-type STP rows (e.g. 400 min fill setup, 60 min on later steps) follow the same pattern count-wise; detailed costing usages differ by SKU on the F1-\* indirect rows.

---

## Takeaways

1. **Four inhalation FA1 products**, **four parallel routings**, identical **10 → 20 → 30 → 40** structure.
2. **Four MC lines** (`MC-FILL-FLURAN`, `MC-SHRINK-FLU`, `MC-LABL-FLURAN`, `MC-PACK-FLURAN`) align one-to-one with those steps.
3. **Steps 20–40** routing activities are tagged **IN LINE** in this file where `DFF IN LINE` is populated; step **10** is **NOT IN LINE**.
4. **Isoflurane / Isorane** SKUs differ by **batch quantity (1080 vs 1050)** and **shorter SHRINK/LABEL/PACK MC times (200 vs 300 min)** vs **Sevoflurane / Sevodex**.
5. **Quality:** Blank `DFF IN LINE` on costing rows for **A-12763** and **A-12764** should be reconciled if reporting depends on that flag.