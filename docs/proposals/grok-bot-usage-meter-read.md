# Proposed: Grok Bot skill — weekly usage meter read

**Status:** PROPOSAL — there is **no** `skills/grok-bot/` (or equivalent) directory in `cth-plugin` as of 3 Dec 2026. Apply this section to the live Grok Bot skill on VPS or its canonical repo when Infrastructure wires the [usage brake routine](../specs/usage-brake-routine.md).

---

## Insert (Usage brake — meter read)

Add under operational procedures:

### Weekly usage meter (Usage brake)

1. **When:** invoked by the Usage brake routine (Wednesday 09:00 `America/Bogota`) or manual Gideon ask.
2. **Source:** Grok billing / usage dashboard ([grok.com/dashboard/billing](https://grok.com/dashboard/billing)) or the platform’s exposed usage API — read **current billing-period utilization %** (weekly meter as shown to account admin).
3. **Output to caller:** one structured line, no screenshots in chat:
   - `meter_pct` (number 0–100)
   - `period_end` (ISO date if visible)
   - `read_at` (ISO timestamp `America/Bogota`)
4. **Do not** change caps, top-up, or payment methods ([`PROTOCOLS.md`](../../PROTOCOLS.md) §7.10).
5. **Context discipline (relayed):** per vartekx article “GrokBot Token Usage” as relayed to CTH — agent-to-agent messages count toward usage; each reply re-reads full chat history. Meter reads should use **minimal turns** and **no** multi-bot relay for the read itself.

---

## Checker note

Meter read path must be validated once on a Hands ticket before the Usage brake routine goes live (implementation GO separate from spec GO).