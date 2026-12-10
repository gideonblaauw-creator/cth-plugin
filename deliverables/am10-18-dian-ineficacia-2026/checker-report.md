# AM10-18 — Independent checker report (maker ≠ checker)

| Field | Value |
| --- | --- |
| **Verdict** | **PASS** |
| **Checker run** | `bc-07ff23d0-a643-55fa-a33f-8e62d720a228` |
| **Maker run** | `bc-166046a2-6fa5-546f-958c-d1e791118cb1` |
| **Maker branch** | `cursor/am10-18-dian-ineficacia-8cb1` (PR #288) |
| **Checker branch** | `cursor/am10-18-dian-ineficacia-checker-a228` |
| **Audience** | Budget desk `9ef6acd9`, Orchestrator `5dc64ea4`, Gideon Blaauw (HITL) |
| **Checked at** | 2026-12-10 (UTC) |
| **Scope** | Read-only audit of maker deliverables; no Gmail/Legal re-fetch in this run |

---

## Summary

All three maker files were read in full. Fundación Cleantech **account** amounts are limited to Gmail thread `1a25c6b752b9f131` figures (**COP 12,543,000** Jan–Sep 2026; **COP 37,000** Oct 2026; vendor date **10 Jan 2027**). Statutory COP/UVT figures (**COP 52,374** / **COP 523,740**) appear only under Legal desk `4b96b1e8` sourcing and are not presented as Fundación balances. Fundación penalty, interest, and monthly breakdown amounts are **`[PENDIENTE]`** or explicitly deferred to vendor delivery. Spanish reply draft meets addressing, six request themes, CC-as-Gideon-choice, and no-file/no-pay gate. `asset.control.json` passes `jq empty` and schema v5 field checks.

**Non-blocking note:** `reply-draft-soluciones-jv-es.md` maker ND self-check (line 92) references source ID `S8`, which does not exist in that file’s SOURCES table (S1–S7 only). Does not affect outbound draft body or SOURCES traceability.

---

## Line-by-line verification table

| # | Requirement | Result | Evidence |
| --- | --- | --- | --- |
| **1a** | Only Gmail-sourced Fundación account amounts: Jan–Sep **COP 12,543,000** (unpaid, ineffective per Art. 580-1 two-month framing) | **PASS** | Memo L21, L78, SOURCES S4 L172; reply L23, S2 L64; no other Jan–Sep account totals |
| **1b** | Only Gmail-sourced Oct 2026 **COP 37,000**; payment deadline **10 Jan 2027** | **PASS** | Memo L23, L80–81, S7–S8 L175–176; reply L23, L34, S5–S6 L67–68 |
| **1c** | No invented Fundación COP penalty/interest/monthly breakdown | **PASS** | Memo L59, L67, L150–151, open-items table L145–158; reply L43, L80; grep shows no numeric sanción/interés totals for Fundación |
| **1d** | Unknowns marked **`[PENDIENTE]`** | **PASS** | Memo § Open items L141–159; reply L80; asset ND-5 L43–46 |
| **2a** | SOURCES split: Gmail (a) vs Legal `4b96b1e8` (b) | **PASS** | Memo L163–191; reply L57–78 |
| **2b** | Art. 580-1; Parágrafo 3 Ley 2277/2022; ≤10 UVT COP 523,740 (UVT 52,374, Res. DIAN 000238 15 Dec 2025); 1-year window for Oct COP 37,000 | **PASS** | Memo L25, L52–56, L186; reply L34, L42–43, L75–76 |
| **2c** | Inciso 5: full payment incl. default interest; Concepto 008678/int. 991 8 Nov 2024; ineffective return = *título ejecutivo* / *cobro coactivo* | **PASS** | Memo L52–53, L37, L183–184 |
| **2d** | Arts. 641 (5%/mo, cap 100%), 640 (50%/75% + multi-period caveat), 639 floor 10 UVT | **PASS** | Memo L63–69, L187–189; reply L31–32, L42–43, L77 |
| **2e** | Art. 402 CP *omisión del agente retenedor*; parágrafo extinction on full pay | **PASS** | Memo L35–36, L190; integrated in exec summary L27 |
| **2f** | ESAL/RTE and donor compliance risk | **PASS** | Memo L38, L96, L191 |
| **3a** | To: Leidy, Angie Castro, Tatiana (correct emails) | **PASS** | Reply metadata L11 |
| **3b** | CC Angie Romero explicit Gideon choice | **PASS** | Reply metadata L12; memo open items L159 |
| **3c** | (1) Month-by-month Jan–Sep + DIAN *cuenta corriente* | **PASS** | Reply L27–28 |
| **3d** | (2) Itemized penalty/interest before filing/payment | **PASS** | Reply L30–31 |
| **3e** | (3) Oct COP 37,000 payment slip | **PASS** | Reply L33–34 |
| **3f** | (4) Root cause | **PASS** | Reply L36–37 |
| **3g** | (5) *emplazamiento* / *requerimiento* / *mandamiento de pago* | **PASS** | Reply L39–40 |
| **3h** | (6) Parágrafo 3 & Arts. 640/639; *contador público* review | **PASS** | Reply L42–43 |
| **3i** | Instruct NOT to file or pay until Gideon authorizes in writing | **PASS** | Reply L3–4, L15, L45; memo L123 |
| **4a** | Valid JSON (`jq empty`) | **PASS** | Checker ran `jq empty` — exit 0 |
| **4b** | `schema_version: 5` | **PASS** | `asset.control.json` L2 |
| **4c** | PRODUCT LINE / SUB-PRODUCT / AUDIENCE | **PASS** | JSON L5–7 (`product_line`, `sub_product`, `audience`); memo L3–5 |
| **4d** | `ND-1`…`ND-5` present | **PASS** | `asset.control.json` L23–47 |
| **4e** | `maker_bc_id` = `bc-166046a2-6fa5-546f-958c-d1e791118cb1` | **PASS** | `asset.control.json` L12 |
| **4f** | `maker_ne_checker: true` | **PASS** | `asset.control.json` L14 |

---

## Verified executive summary (memo `memo-dian-ineficacia-2026-en.md`, lines 19–27)

LG Asesores (via Soluciones JV) reports that **January through September 2026** withholding-at-source (*retención en la fuente*) returns for Fundación Cleantech are **ineffective** (*ineficaces*) because a **COP 12,543,000** balance remains unpaid past the maximum window described under **Art. 580-1 E.T.** They recommend **extemporaneous re-filing** with *sanción* and *intereses moratorios* to avoid future tax-enforcement requirements.

Separately, **October 2026** shows a **COP 37,000** pending balance; the vendor email states the **latest payment date to avoid *ineficacia* is 10 January 2027** (Gmail only — see Legal nuance on **Parágrafo 3** below).

**Legal desk (`4b96b1e8`) addendum:** Before defaulting to extemporaneous refiling for every month, map each period against **Art. 580-1 parágrafo 3** (Ley 2277/2022): balances **≤ 10 UVT** may remain effective if **unpaid balance + default interest** is paid within **one year** from the declaration due date. **2026 UVT = COP 52,374** → **10 UVT = COP 523,740**. **October COP 37,000** is below that threshold, so **ineffectiveness on 10 Jan 2027** is **not** the correct Parágrafo 3 legal cliff (though prompt payment still limits interest). **Jan–Sep** months with individual balances **≤ COP 523,740** may similarly avoid re-filing if cured within the one-year window—**`[PENDIENTE]`** until month-by-month balances arrive.

**Recommendation:** Treat **October 2026 (COP 37,000)** and **January–September 2026 (COP 12,543,000)** as **two decision tracks**. Reconcile first; use Parágrafo 3 and **Art. 639** floor analysis per month before authorizing extemporaneous refiling. **Urgent:** assess **Art. 402 Código Penal** exposure and ESAL/donor risk (see below). All payments still require your written GO.

---

## Verified Spanish reply body (`reply-draft-soluciones-jv-es.md`, lines 21–53)

Estimadas Leidy, Angie y Tatiana:

Recibí los reenvíos del 9 y 10 de diciembre sobre el aviso de **ineficacia** en las declaraciones de **retención en la fuente** de la **Fundación Cleantech** (vigencia 2026), con el balance pendiente de **$12.543.000** para **enero a septiembre de 2026** y el saldo de **$37.000** en **octubre de 2026**, con plazo máximo de pago el **10 de enero de 2027** para evitar la ineficacia de octubre.

Antes de autorizar cualquier presentación extemporánea o pago, necesito una conciliación completa y por escrito. Les agradezco atender, en el menor plazo posible, los siguientes puntos:

**1. Desglose mensual (enero–septiembre 2026)**  
Cuadro mes a mes del **$12.543.000** agregado, con: fecha de presentación, fecha de vencimiento del plazo para declarar, fecha tope de los **dos (2) meses** del **Art. 580-1 del E.T.** (según el texto que ustedes citan), pagos ya realizados y aplicados, saldo pendiente por período, y copia o extracto actualizado de la **cuenta corriente** / **estado de cuenta** en DIAN que soporte cada cifra.

**2. Sanciones e intereses — cálculo detallado antes de cualquier acción**  
Liquidación **itemizada** de la **sanción por extemporaneidad** y de los **intereses moratorios** por cada período afectado, conforme a la normativa aplicable (incluida confirmación de si procede reducción de sanción, por ejemplo **Art. 640 del E.T.**, u otra figura). **No autorizo** radicación ni pago hasta revisar y aprobar estos valores.

**3. Octubre 2026 — vía separada**  
Gestión del **recibo oficial de pago** por el saldo de **$37.000** de octubre. Confirmen si la fecha del **10 de enero de 2027** que citan corresponde al formulario y período correctos, y reconcilien esa fecha con el **Art. 580-1 parágrafo 3** del E.T. (Ley 2277/2022): el saldo de **$37.000** es inferior a **10 UVT** para 2026, por lo que —según marco legal que debemos validar con **contador público**— la ineficacia por ese saldo podría no producirse en esa fecha si se cumple el plazo de **un (1) año** desde el vencimiento de la declaración, pagando saldo pendiente más intereses moratorios. Aun así, conviene pagar pronto para detener intereses. **Todo pago** requiere mi autorización escrita.

**4. Causa raíz y controles**  
Explicación documentada de cómo nueve períodos consecutivos llegaron a **ineficacia** sin escalamiento previo a la Fundación, y cuál será el **proceso de alerta** (plazos, responsables, evidencia en DIAN) para que no vuelva a ocurrir.

**5. Estado de cobro en DIAN**  
Confirmar si la DIAN ha emitido **emplazamiento**, **requerimiento** o **mandamiento de pago** respecto de cualquier período de retención en la fuente de la vigencia 2026, y adjuntar copia o constancia.

**6. Parágrafo 3, Arts. 640 y 639 — evaluación mes a mes (enero–octubre 2026)**  
Antes de cualquier presentación extemporánea o pago, evaluar por escrito —revisado por **contador público** o asesor tributario colombiano— el **Art. 580-1 parágrafo 3** (saldo ≤ 10 UVT) en **cada** período, incluyendo octubre (**$37.000** por debajo de 10 UVT), y la aplicabilidad de las reducciones del **Art. 640** y el piso del **Art. 639** del E.T. por declaración. Entregar conclusión firmada sobre si procede curar períodos sin volver a presentar, y montos de sanción e intereses **solo** con soporte de liquidación (**montos en COP de la Fundación: pendientes de su cuadro**).

Reitero: **por favor no presenten declaraciones extemporáneas ni realicen pagos** a nombre de la Fundación hasta que yo revise la conciliación, los cálculos de sanción e intereses, y confirme por escrito los pasos a seguir.

Quedo atento a su respuesta.

Cordialmente,

Gideon Blaauw  
Fundación CleantechHUB  
gideon.blaauw@cleantechhub.net

---

## Blockers / fixes required

None for PASS. Optional hygiene (out of checker write scope per ticket): maker may correct reply draft ND-5 self-check reference from `S8` to an existing source ID.

---

*Checker did not modify `memo-dian-ineficacia-2026-en.md`, `reply-draft-soluciones-jv-es.md`, or `asset.control.json`.*