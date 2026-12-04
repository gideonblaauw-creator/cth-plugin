# Sources for the Mubon meeting deck

Slug `mubon-round-2m-2026-12`. Language English. Client Mubon. Date on the outline and on the cover: December 2026 (`meta.date` is `2026-12`). The meeting day is not set in the sources.

Every figure on a `stat-band`, `chart-proof`, or `data-table` slide is in the table below. Speaker notes repeat the same lines. A figure that is not in this file is not to be added.

Paths are under `/opt/claude-files/Projects/MubOn/round-2m-2026-12/` unless the cell gives another path. Slide fields cite the file name and the line. This file is the map from that short cite to the absolute path.

Spelling in this deck is Mubon. Quoted source strings keep `MubOn`, `MUBON`, and `MuBon` as printed. The checks of 4 December 2026 are confirmations. They are not a second set of numbers.

No priced round is treated as closed. Both debt-service cases are marked ILLUSTRATIVE. The outline does not pick a winner among conflicting operating figures.

## Files

| Short name in slide fields | Absolute path |
| --- | --- |
| `Mubon_Debt_Structure_2026-12.md` | `/opt/claude-files/Projects/MubOn/round-2m-2026-12/research/Mubon_Debt_Structure_2026-12.md` |
| `Mubon_Debt_Schedule_ILUSTRATIVO_2026-12.csv` | `/opt/claude-files/Projects/MubOn/round-2m-2026-12/research/Mubon_Debt_Schedule_ILUSTRATIVO_2026-12.csv` |
| `Mubon_Angel_Round_2026-12.md` | `/opt/claude-files/Projects/MubOn/round-2m-2026-12/research/Mubon_Angel_Round_2026-12.md` |
| `Mubon_Lead_List_2026-12.md` | `/opt/claude-files/Projects/MubOn/round-2m-2026-12/leads/Mubon_Lead_List_2026-12.md` |
| `Mubon_App_Data_2026-12.md` | `/opt/claude-files/Projects/MubOn/round-2m-2026-12/app-data/Mubon_App_Data_2026-12.md` |
| `CHECK_leads_debt_2026-12-04.md` | `/opt/claude-files/Projects/MubOn/round-2m-2026-12/checks/CHECK_leads_debt_2026-12-04.md` |
| `CHECK_angel_round_2026-12-04.md` | `/opt/claude-files/Projects/MubOn/round-2m-2026-12/checks/CHECK_angel_round_2026-12-04.md` |

## The ask and the round structure

| Figure | Slide | Source line | What the line says |
| --- | --- | --- | --- |
| USD 2,000,000 whole round; 70% debt (USD 1.4 million); 30% equity (USD 0.6 million); not a lender advance rate | Ask, stat-band | Debt structure line 7 | The desk ask of this note. |
| Borrower is Mubon SAS only. Axioma and Oasis are not borrowers or guarantors | Round structure | Debt structure line 5 | Same rule in the lead list, opening paragraph. |
| USD 600,000 equity, 30%, first loss, who funds it is open, not a debt-service reserve | Ask; round structure | Debt structure line 195 for the amount and “It is the first loss.” Line 140 for the condition: first loss if the chargers are on Mubon’s balance sheet and the loan is senior. The ask stat cites both. | Tranche E is line 195. The “if” clause is line 140. |
| USD 1,400,000 senior COP loan, two draws, no USD drawing, Findeter tag to request, Bancóldex fallback | Ask; debt table | Debt structure line 197 | Tranche D. |
| Same 30/70 as "about USD 600k" and "about USD 1.4M", desk ask of 4 December 2026, not the October calls | Ask notes | Lead list lines 9–13 and 15 | The debt note writes the unrounded digits. The deck uses USD 600,000 and USD 1,400,000. |
| October calls: about USD 2 million for about 50 charge points. Earlier pack: USD 10 million tranche in an Axioma or Oasis vehicle | Round structure; use-of-funds table | Lead list line 15 | Not this round. |
| 30/70 is not a term from Nelson and not a valuation on the cap-table file | Round-structure notes | Angel note line 124 | |

## Map, 4 December 2026

| Figure | Slide | Source line | What the line says |
| --- | --- | --- | --- |
| 105 returned, 104 written, access PUBLIC. 1 private row withheld. Of the 104: type PUBLIC 65, residential complex 32, unknown 7. Not a point count | Map | App data line 107 | Map API the same day. |
| 23 city strings as returned, 21 after folding accents. Bogotá 49, Cali 15, Medellín 12, Barranquilla 5, and 17 smaller strings including "ecuador" 2 and Atuntaqui 1 | Map pins and the 21 stat | App data line 139 | Folding is applied in that note. It is not an API field. |
| Endpoint | Map notes | App data lines 75 and 204 | `GET https://backend.mubon.co/mubon/v1/stations/web/map/?limit=1000` |

## H2 2025 revenue and EBITDA

| Figure | Slide | Source line | What the line says |
| --- | --- | --- | --- |
| H2 2025 gross USD 69,314 actual; H1 2025 gross USD 42,800 estimated | Revenue stat-band; reconcile row | App data line 134 | Dashboard `chartRevenue`. The same tile also quotes $69K (line 133) and the live-page $69K USD (line 136). The tile source cites 133, 134, and 136. |
| H2 2025 EBITDA USD 4,146; H1 EBITDA null | Revenue stat-band; reconcile row | App data line 135 | Second dataset on that chart. |
| Card prints +62% YoY. 69,314 / 42,800 − 1 = 0.6195, which rounds to 62%. No prior year on the chart | Revenue stat-band | App data line 134 | The deck labels it as that ratio, not as a prior-year change. |
| KPI also prints $69K, and the live page prints $69K and +62% YoY | Revenue notes | App data lines 133 and 136 | Headline, not a second measurement. |
| "~$75M COP/month run-rate" | Not used as a dollar figure | App data line 133 | The page does not show the FX. Left off the tiles. |
| Dashboard URL | Notes | App data line 33 | `https://mubon-p4g-dashboard.vercel.app/` |
| Live page URL | Notes | App data line 60 | `https://data.cleantechhub.net/projects/mubon/` |

## Use of funds

| Figure | Slide | Source line | What the line says |
| --- | --- | --- | --- |
| USD 50,000 per charger plus grid connection | Use of funds | Debt structure line 32 | The email excerpt on that line. The figure cell on the same line says “about USD 50,000 per charger, including grid.” “Not a quotation” is the workshop sentence on line 32. The 40 / USD 35,000 / USD 15,000 arithmetic stays on line 39. |
| 40 chargers. DERIVED. USD 2,000,000 / USD 50,000 | Use of funds | Debt structure line 39 | Holds only at that unit cost. |
| USD 35,000 debt and USD 15,000 equity per charger. DERIVED | Use of funds | Debt structure line 39 | 70% and 30% of USD 50,000. |
| USD 77,000–97,000 per charger before grid. Not used | Use of funds | Debt structure line 39 | Different cost base in `findings.md`. |
| 40% / 35% / 10% / 15% marketing, product, operations, equipment | Use of funds | Angel note line 67 | October 2024 one-pager. Not this round. The 13 October 2026 desk brief says not to use that page as current. |

## Deployment

| Figure | Slide | Source line | What the line says |
| --- | --- | --- | --- |
| Q1: 20 installed, 0 producing, debt USD 700,000, equity USD 300,000 | Timeline | Debt structure line 224 | |
| Q2: 20 installed, 20 producing, debt USD 700,000, equity USD 300,000 | Timeline | Debt structure line 225 | |
| Q3 to Q40: 0 installed, 40 producing, draws 0 | Timeline | Debt structure line 226 | |
| Lag is ILUSTRATIVE. TRM COP 3,517.43 held for every draw. Facility COP 4,924,402,000. Equity COP 2,110,458,000 | Timeline notes; debt table | Debt structure line 228 | DERIVED: 1,400,000 × 3,517.43 and 600,000 × 3,517.43. |
| About 20 points per quarter, Juan Sebastián, 7 October 2026 | Timeline notes | Debt structure line 203 | The pace, not a new count of the network. |
| Start date unknown. Q1 means the quarter of the first draw | Timeline | Debt structure line 220 | |

## Debt structure

| Figure | Slide | Source line | What the line says |
| --- | --- | --- | --- |
| Findeter Circular Externa 02, 30 January 2025. Desde IBR − 2% M.V. Margin up to 400 bp. Tenor up to 10 years including up to 2 years' grace on principal | Debt table | Debt structure lines 58–59 for the desde and 400 bp bounds, restated at 242–243. Tenor and grace used in the illustration: lines 201–202. The slide source also cites 197–228. | PUBLIC bounds. Not a quote to Mubon. |
| Tenor used in the illustration: 10 years from the first draw | Debt table | Debt structure line 201 | Inside the circular's maximum. |
| Grace used: first 2 quarters (6 months). Interest paid. The circular does not say interest capitalizes | Debt table | Debt structure line 202 | Inside "hasta dos (2) años". |
| IBR overnight, nominal, 11.410% on 3 December 2026 | Debt table | Debt structure lines 159 and 240. TRM on line 158. Both are in the slide source with the 58–59 bounds. | Banrep. The circular does not name the tenor. |
| TRM COP 3,517.43 per USD on 4 December 2026 | Debt table | Debt structure line 158 | Banrep. Confirmed in CHECK_leads_debt lines 51 and 66. |
| CO-L1287 minimum sub-loan USD 2.5 million | Debt table | Debt structure section 2.2, and the fit paragraph after the IDB table | Above this slice. Confirmed in CHECK_leads_debt from the loan proposal PDF. |
| DSCR covenant not in the circular. Do not write 1.25x | Debt table note; conditions | Debt structure line 205 | The 1.25x line is a workshop draft. |
| FNG coverage and fee not published | Not on a slide as a number | Debt structure line 141 | Left blank on purpose. |

Public URLs named in the debt note and used only as the tag, not as a new figure: Findeter circular PDF linked at debt-structure line 51; Banrep page linked at line 156.

## ILLUSTRATIVE yield and DSCR

Case A: compensated rediscount passed through, bank at the 400 bp cap. All-in 13.410% nominal mes vencido.
Case B: no compensation. 400 bp on top of overnight IBR. All-in 15.410% nominal mes vencido.
The −2.00 and +4.00 points are bounds in the circular, not an offer. Debt structure lines 242–249.

| Figure | Where | Source line |
| --- | --- | --- |
| 13.410% and 15.410% nominal mes vencido | Yield table | Debt structure line 247 |
| Effective annual 14.27% and 16.55% | Yield table | Debt structure line 248 |
| Quarterly effective 3.390% and 3.902% | Yield table | Debt structure line 249 |
| Q1 DSCR 0.00 and 0.00 | Yield table | Debt structure line 272 |
| Q1 interest COP 83,471,168 and COP 96,079,621 | Yield table note | Debt structure line 273 |
| Q2 DSCR 2.46 and 2.14 | Yield table | Debt structure line 274 |
| Q3–Q40 DSCR 3.53 and 3.28, before uncited costs | Chart and yield table | Debt structure line 275. Same pair at line 289 |
| Schedule prints 3.5342 and 3.2765 | Chart proof, as the unrounded print | CSV line 4 (Case A, quarter 3) and CSV line 44 (Case B, quarter 3). CHECK_leads_debt line 74 says the markdown rounds those |
| 1,800 kWh DSCR 0.64 and 0.59 | Chart and yield table | Debt structure line 291 |
| 1,800 kWh is 288,000 / 160. Pool Nº1 is six stations and not a 40-unit track record | Chart proof | Debt structure line 41 for the division. Line 295 for six stations. Both are in the chart source. | DERIVED. Not the Pool Nº1 intensity. |
| Operator fee COP 139,000 + COP 250,000 | Conditions, via the fee row | Debt structure line 37 |
| Operator-fee DSCR 0.20 and 0.19, on COP 389,000 per charger-month | Yield table | Debt structure line 292 |
| Level payment COP 232,415,681 and COP 250,692,656 per quarter | Yield table note | Debt structure line 268. The yield-table source field includes line 268 with the rate and DSCR lines. |
| Cash before uncited costs, COP 6,845,000 per producing charger-month at 10,000 kWh | Not a tile. In the debt note only | Debt structure lines 257–262. The deck does not promote it to a headline |
| Pool Nº1 prices behind that cash flow: COP 1,695/kWh and energy COP 841/kWh; host 10% | Not repeated as a tariff slide | Debt structure lines 35–36. Used inside the schedule, not as a new claim |
| CSV file name and NOTE rows say ILUSTRATIVO, not an offer | Both DSCR slides | CSV lines 82–86 |

The check recomputed the headline ratios, the rates, the draws, and the peso facility. It found a one-peso rollforward break that does not move the coverage ratios (CHECK_leads_debt lines 60–88 and defect 9). The deck does not "correct" the DSCR for that peso.

## Equity, cap table, and SAFE conversion

| Figure | Where | Source line |
| --- | --- | --- |
| No priced round closed. DeepSea SAFE text USD 150,000, post-money cap USD 2,100,000, 20 May 2024. Clause 2.2 is a transfer of "Software MubOn" and "marca MubOn". Footnote 1 says pesos at the TRM. Signature lines blank | Equity notes; reconcile | Angel note lines 23–25 and fact 7 at line 60 |
| Issued shares 14,775 / 14,775 / 450 = 30,000. 49.25% and 1.50% are derived (14,775 / 30,000 and 450 / 30,000), not workbook figures | Equity notes | Angel note lines 84–86 print those two percentages in the note’s own table. Line 89 says the workbook does not print them. |
| Unnamed SAFE row USD 300,000, cap cell USD 5,000,000, label CAP 15MM, percent 0.06, pro-rata N. DeepSea percent on the sheet 0.07142857143, pro-rata N | Equity notes; reconcile | Angel note line 62 |
| Sheet conversion: DeepSea 2,142.857143 shares, 0.06313131313 of 33,942.85714. Different formula from the contract | Equity notes | Angel note line 63 |
| Post-money USD 2,000,000 and pre-money USD 1,400,000 only if 30% is a primary that is 30% of the post-money. 600,000 / 0.30 = 2,000,000 | Equity table note | Angel note line 126 |
| 7.14%, 7.5%, 5.25%, 10.71%, and the matching unnamed-row 6%, 15%, 10.5%, 21.43%, 15%, each with its base named | Equity table | Angel note lines 132–133 |
| 22.5% and 15.75% sums, and the warning that 30% cannot be promised until the base is chosen | Equity table note | Angel note line 135 |
| SAFEs add and do not dilute each other. No discount in the DeepSea text. Pro-rata N | Equity notes | Angel note lines 128–129 and 139 |
| Corporate-structure section 2.08% complete. SAFE listed as a gap. Share certificates still to be formalized | Conditions | Angel note line 61. Savant line 140, as that fact states |
| NIT 901.839.827-4. 901.349.148-1 fails. Check digit 9 belongs to GRUPO MADO S.A.S. en liquidación, matrícula 1071386 | Conditions | Angel note lines 30 and 97–113. Recomputed in CHECK_angel_round lines 59–67 |
| Constitution 7 June 2024 versus SAFE text 20 May 2024. Address Calle 50 versus RUT AV 5 N 37 A 74 | Conditions notes, not picked | Angel note lines 117–120 |

The angel check's verdict is PASS WITH FIXES. The angel note as read already labels each conversion percentage with its base and names Grupo Mado. The deck uses that labelled table. It does not use an unlabelled 7.5% or 15%.

## Top 10 funders

The rank table is lead-list lines 42–51. Longer notes are the numbered sections under that table. The deck copies the published ticket and the open test. It does not add a cheque.

| Rank | Figure used | Lead-list line | Check |
| --- | --- | --- | --- |
| 1 Bancolombia | Amount set by the bank. Tenor 12–180 months. Policy names charging stations | Line 59 for the 12–180 month tenor (section 1, lines 55–66). Rank name on line 42 | CHECK_leads_debt lines 25–26. The 84-month sentence was a defect and is not used |
| 2 Bancóldex | Up to 10 years. Grace up to 3 years in COP and up to 1 year in USD | Line 72 for the grace split. Line 43 has up to 10 years and any company size, not that split | CHECK_leads_debt line 28 |
| 3 a2censo | From COP 100 million. Sales floor COP 900 million. Revenue test not in the files | Lines 44 and 82–92. Revenue is [SIN FUENTE] at line 92 | CHECK_leads_debt lines 30–31. Host `a2censo.com` showed an error. Contact on the slide is the name, not that host |
| 4 Findeter EMUA | Line USD 150 million, 17 March 2026. Public CPO not named. Per-borrower maximum not published | Line 96. Rank name on line 45 | CHECK_leads_debt line 33 |
| 5 Proeza | First cheques USD 500,000–2,000,000. A Colombia office is not on the pages read | Line 112 for the Colombia office. Rank name and the cheque band on lines 46 and 110 | CHECK_leads_debt line 34 |
| 6 Nazca | Interview 12 January 2026, from about USD 500,000 up to USD 3–5 million. Hardware exclusion. Mountain Nazca identity not confirmed | Lines 121 and 124. Line 47 has “about USD 500k” and the unconfirmed identity only | CHECK_leads_debt line 35 |
| 7 FDN / CO-L1287 | Sub-loan minimum USD 2.5 million | Line 136 for the floor above this slice. Rank name on line 48 | CHECK_leads_debt lines 36 and 47 |
| 8 Epic Angels | USD 50,000–250,000. Woman in the C-suite not answered for Mubon | Section 8, rank name on line 49 | CHECK_leads_debt line 37 |
| 9 VCA | Cheque size not sourced. `https://vca.com.co/` did not resolve on 4 December 2026 | Lines 162 and 167. Line 50 has cheque size [SIN FUENTE] only | CHECK_leads_debt lines 38 and defect 5. "80 investments" and "USD 20 million" are not used |
| 10 German Net-Zero Fund | Pilot envelope EUR 50 million. Operations at the start of 2027. Not debt service. Not this close | Lead-list line 176 (“Not a bank loan and not equity”) and debt-structure line 152 (“It is not debt service”). Rank name on line 51. The 2027 start is line 179 | CHECK_leads_debt line 39. IKI and KGAL. The BMZ page was not read and is not cited |

USD 1.4 million at the 4 December 2026 TRM is COP 4,924,402,000 (lead list line 84). The deck uses that figure on the debt slide via the debt note, not a rounded "COP 4bn" label.

## Figures to reconcile

The reconcile slide does not choose. Lines below are the ones in the cells.

| Topic | Figures | App-data or angel line |
| --- | --- | --- |
| Points | 160 and 160+ | App data line 101. Also debt structure line 30 |
| Points | 92, of which 4 DC and 88 AC | App data line 102 |
| Points | 115 | App data line 105. Live page `https://data.cleantechhub.net/projects/mubon/` |
| Points | 104 map stations, not a point count | App data line 107 |
| Points | 153 connectors, 65 locations, 99 map sites | App data line 101, same sentence as 160 |
| Points | Homepage "Más de 150 estaciones" | App data lines 82 and 108. Page `https://mubon.co/` |
| Users | 30,000+ registered and about 15,000 MAU | App data lines 122–123 |
| Users | 8,000 | App data line 124 |
| Users | 14,000 | App data line 127 |
| Users | Homepage "Más del 35.000 usuarios al mes" | App data lines 84 and 128 |
| Power | 1.2 MW and 3.2 MW | App data lines 97–98 |
| Power | 800+ kW | App data line 99 |
| Power | 2,944.3 kW sum of `max_power_kw`. Not labelled MW by the API. The note's arithmetic 2,944.3 kW = 2.9443 MW is not printed as an installed-MW claim | App data line 100 |
| Cities | 9; "más de 17"; 21 folded / 23 returned | App data lines 137–139 |
| Energy | 288,000 kWh/month; about 500,000 kWh spoken; dashboard 250K cumulative; live page 411,752 | App data lines 109, 110, 113, 114 |
| Raised | USD 150,000 SAFE text | Angel note lines 25 and 60 |
| Raised | USD 300,000 unnamed row | Angel note line 62 |
| Raised | The string "US $350,000k in SAFE". 150,000 + 300,000 = 450,000 is the note's arithmetic and is neither reading | Angel note lines 41 and 67 |
| Raised | USD 20,000 angel debt, no lender | Angel note lines 46 and 69 |
| Raised | USD 282,000, two wordings | Angel note lines 47 and 70. Page `https://p4gpartnerships.org/pioneering-green-partnerships/all-p4g-partnerships/mubon-fundacion-cleantech-hub` |
| Grant, not equity | US $338,000. Vault ceiling USD 339,726 | Angel note line 70 |
| H2 2025 | USD 69,314, USD 4,146, USD 42,800, the 62% label | App data lines 133–135 |
| Not a row | About 500 sessions a day versus cumulative session totals | App data lines 115–121. Named in the reconcile note so the page is not read as a full operating set |
| Not current | October 2024 one-pager: 140 users, 10 charge points, revenue over USD 120,000 | Angel note line 67. Named in the reconcile note. Not used as traction |

## Contact

| Item | Source | Not used |
| --- | --- | --- |
| Nelson David Padilla Hernández as the company's representative on the SAFE text | Angel note line 60 | The October 2024 "co-founder and CEO" label. Angel note line 67 says the 13 October 2026 desk brief says not to use that one-pager as current |
| Jop Blom, CleantechHUB | The meeting brief for this deck. No job title in the files read | No title was invented |
| `https://mubon.co/` | App data line 72 | The homepage was behind a Cloudflare challenge for curl. The four marketing sentences were still returned by the reader fetch and are quoted on the reconcile slide |
| `https://cleantechhub.net` | Site name in `cth-plugin` `skills/cleantechhub-brand/SKILL.md`, email-signature block | Not a fetched page in this research pass. Not a `decks.cleantechhub.net` publish URL |

## Checks

| Check | Verdict in the file | What the deck does with it |
| --- | --- | --- |
| `checks/CHECK_leads_debt_2026-12-04.md` | PASS WITH FIXES | Uses the post-fix readings: grace split by currency, no 84-month cap, no unsourced VCA totals, IKI rather than an unread BMZ line, TRM and IBR confirmed, DSCR left at the printed ratios. |
| `checks/CHECK_angel_round_2026-12-04.md` | PASS WITH FIXES | Uses the labelled conversion bases and NIT 901.839.827-4. Does not treat 901.349.148-1 as Mubon. |

## Left blank on purpose

These were asked about in the sources and are not in them. The deck does not fill them.

- Who writes the USD 600,000 cheque.
- The calendar date of the first draw.
- The bank's margin inside the 400 bp cap, as an offer to Mubon.
- A lender DSCR covenant.
- An FNG coverage percentage or fee.
- Whether the DeepSea SAFE was signed, and whether the IP was assigned.
- The name, signature, and cash behind the USD 300,000 row.
- A single reconciled count of points, users, megawatts, cities, energy, or amount raised.
- A job title, email, or phone for Jop Blom or for Nelson, beyond the role lines on the contact slide.
- A quotation for the 120 kW charger. The USD 50,000 figure stays marked as not a quotation.