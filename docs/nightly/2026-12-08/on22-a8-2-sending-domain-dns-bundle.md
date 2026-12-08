# ON-22 · A8-2 · Sending-domain DNS bundle (draft)

**Ticket:** NL-B ON-22 · Engine Room · Workbench `85949e8a`  
**Status:** DRAFT — no DNS changes until Gideon GO  
**Captured:** 2026-12-08T06:18:53–06:18:55 UTC  
**Scope:** SPF / DKIM / DMARC for first-corporate Datalab outreach sending domain  

## Executive summary

| Item | Finding | Label |
|------|---------|-------|
| Apex `cleantechhub.net` | Google Workspace mail (MX), SPF, DKIM (`google` selector), DMARC `p=none` | **source** (dig below) |
| `datalab.cleantechhub.net` | Web A record exists; **no** SPF, DKIM, DMARC, or MX in public DNS | **source** (dig below) |
| Proposed primary sending host | `datalab.cleantechhub.net` for Datalab corporate outreach | **inference** (ticket A8-2 + empty auth records) |
| Mail transport | Google Workspace (`include:_spf.google.com` / `google._domainkey`) | **inference** (matches apex pattern; **not** confirmed for datalab subdomain) |

**BLOCKED until confirm:** Google Workspace must list `datalab.cleantechhub.net` as a domain or allowed alias, and Admin must generate DKIM for that host (**[POR CONFIRMAR]**).

---

## Step 1 — Raw `dig` output (public DNS)

Queries run from Cloud Hands VM (resolver `198.18.0.53`). Checker: re-run the same eight commands; ANSWER/AUTHORITY payloads must match.

### `dig TXT cleantechhub.net`

```
; <<>> DiG 9.18.39-0ubuntu0.24.04.3-Ubuntu <<>> TXT cleantechhub.net
;; global options: +cmd
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 11676
;; flags: qr rd ra; QUERY: 1, ANSWER: 2, AUTHORITY: 0, ADDITIONAL: 1

;; OPT PSEUDOSECTION:
; EDNS: version: 0, flags:; udp: 1232
;; QUESTION SECTION:
;cleantechhub.net.		IN	TXT

;; ANSWER SECTION:
cleantechhub.net.	3600	IN	TXT	"v=spf1 include:_spf.google.com ~all"
cleantechhub.net.	3600	IN	TXT	"1|www.cleantechhub.net"

;; Query time: 328 msec
;; SERVER: 198.18.0.53#53(198.18.0.53) (UDP)
;; WHEN: Tue Dec 08 06:18:53 UTC 2026
;; MSG SIZE  rcvd: 128
```

### `dig TXT _dmarc.cleantechhub.net`

```
; <<>> DiG 9.18.39-0ubuntu0.24.04.3-Ubuntu <<>> TXT _dmarc.cleantechhub.net
;; global options: +cmd
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 30772
;; flags: qr rd ra; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1

;; OPT PSEUDOSECTION:
; EDNS: version: 0, flags:; udp: 1232
;; QUESTION SECTION:
;_dmarc.cleantechhub.net.	IN	TXT

;; ANSWER SECTION:
_dmarc.cleantechhub.net. 3600	IN	TXT	"v=DMARC1;p=none;rua=mailto:admin@cleantechhub.net;"

;; Query time: 144 msec
;; SERVER: 198.18.0.53#53(198.18.0.53) (UDP)
;; WHEN: Tue Dec 08 06:18:54 UTC 2026
;; MSG SIZE  rcvd: 115
```

### `dig TXT google._domainkey.cleantechhub.net`

```
; <<>> DiG 9.18.39-0ubuntu0.24.04.3-Ubuntu <<>> TXT google._domainkey.cleantechhub.net
;; global options: +cmd
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 52157
;; flags: qr rd ra; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1

;; OPT PSEUDOSECTION:
; EDNS: version: 0, flags:; udp: 1232
;; QUESTION SECTION:
;google._domainkey.cleantechhub.net. IN	TXT

;; ANSWER SECTION:
google._domainkey.cleantechhub.net. 3600 IN TXT	"v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAlbQEAaOAzjSE05bDqpc8jU9cHlsXKeP5Muqf3s/iylkwrqktWIpnVgrXZhLDkCRHekvYUJxG2tYKd2QrK6M1ufIs6eJBAfd2Aq9e80brtksc6k5vM6Axb5yTPud9Yqlf4WE+TfQUkNKoHqhLz/BGTCJxrkm6/Ww1grLJ0eZ0WTQ+Fx/ojC8SPX3NsT0S5LMjN" "Lnoy8KZjwp48e2Yx6hduIO8EqSbeGfo7yVrYpL/NI/baBqhzEqnvokLFYxdRF5IiX7CuFmbsm0zLBly3BVSNgJMH9AWMW56oT7DYicABms6lUoFBI59tK5l2Px7V+xffXCbIcIo9jREPMqh5th7XwIDAQAB"

;; Query time: 152 msec
;; SERVER: 198.18.0.53#53(198.18.0.53) (UDP)
;; WHEN: Tue Dec 08 06:18:54 UTC 2026
;; MSG SIZE  rcvd: 487
```

### `dig MX cleantechhub.net`

```
; <<>> DiG 9.18.39-0ubuntu0.24.04.3-Ubuntu <<>> MX cleantechhub.net
;; global options: +cmd
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 56825
;; flags: qr rd ra; QUERY: 1, ANSWER: 5, AUTHORITY: 0, ADDITIONAL: 1

;; OPT PSEUDOSECTION:
; EDNS: version: 0, flags:; udp: 1232
;; QUESTION SECTION:
;cleantechhub.net.		IN	MX

;; ANSWER SECTION:
cleantechhub.net.	3600	IN	MX	10 alt3.aspmx.l.google.com.
cleantechhub.net.	3600	IN	MX	1 aspmx.l.google.com.
cleantechhub.net.	3600	IN	MX	5 alt2.aspmx.l.google.com.
cleantechhub.net.	3600	IN	MX	10 alt4.aspmx.l.google.com.
cleantechhub.net.	3600	IN	MX	5 alt1.aspmx.l.google.com.

;; Query time: 144 msec
;; SERVER: 198.18.0.53#53(198.18.0.53) (UDP)
;; WHEN: Tue Dec 08 06:18:54 UTC 2026
;; MSG SIZE  rcvd: 163
```

### `dig TXT datalab.cleantechhub.net`

```
; <<>> DiG 9.18.39-0ubuntu0.24.04.3-Ubuntu <<>> TXT datalab.cleantechhub.net
;; global options: +cmd
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 2990
;; flags: qr rd ra; QUERY: 1, ANSWER: 0, AUTHORITY: 1, ADDITIONAL: 1

;; OPT PSEUDOSECTION:
; EDNS: version: 0, flags:; udp: 1232
;; QUESTION SECTION:
;datalab.cleantechhub.net.	IN	TXT

;; AUTHORITY SECTION:
cleantechhub.net.	60	IN	SOA	dns10.ovh.ca. tech.ovh.net. 2093812681 86400 3600 3600000 60

;; Query time: 192 msec
;; SERVER: 198.18.0.53#53(198.18.0.53) (UDP)
;; WHEN: Tue Dec 08 06:18:54 UTC 2026
;; MSG SIZE  rcvd: 110
```

### `dig TXT _dmarc.datalab.cleantechhub.net`

```
; <<>> DiG 9.18.39-0ubuntu0.24.04.3-Ubuntu <<>> TXT _dmarc.datalab.cleantechhub.net
;; global options: +cmd
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NXDOMAIN, id: 55599
;; flags: qr rd ra; QUERY: 1, ANSWER: 0, AUTHORITY: 1, ADDITIONAL: 1

;; OPT PSEUDOSECTION:
; EDNS: version: 0, flags:; udp: 1232
;; QUESTION SECTION:
;_dmarc.datalab.cleantechhub.net. IN	TXT

;; AUTHORITY SECTION:
cleantechhub.net.	60	IN	SOA	dns10.ovh.ca. tech.ovh.net. 2093812681 86400 3600 3600000 60

;; Query time: 140 msec
;; SERVER: 198.18.0.53#53(198.18.0.53) (UDP)
;; WHEN: Tue Dec 08 06:18:54 UTC 2026
;; MSG SIZE  rcvd: 117
```

### `dig TXT google._domainkey.datalab.cleantechhub.net`

```
; <<>> DiG 9.18.39-0ubuntu0.24.04.3-Ubuntu <<>> TXT google._domainkey.datalab.cleantechhub.net
;; global options: +cmd
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NXDOMAIN, id: 21018
;; flags: qr rd ra; QUERY: 1, ANSWER: 0, AUTHORITY: 1, ADDITIONAL: 1

;; OPT PSEUDOSECTION:
; EDNS: version: 0, flags:; udp: 1232
;; QUESTION SECTION:
;google._domainkey.datalab.cleantechhub.net. IN TXT

;; AUTHORITY SECTION:
cleantechhub.net.	60	IN	SOA	dns10.ovh.ca. tech.ovh.net. 2093812681 86400 3600 3600000 60

;; Query time: 144 msec
;; SERVER: 198.18.0.53#53(198.18.0.53) (UDP)
;; WHEN: Tue Dec 08 06:18:54 UTC 2026
;; MSG SIZE  rcvd: 128
```

### `dig MX datalab.cleantechhub.net`

```
; <<>> DiG 9.18.39-0ubuntu0.24.04.3-Ubuntu <<>> MX datalab.cleantechhub.net
;; global options: +cmd
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 10692
;; flags: qr rd ra; QUERY: 1, ANSWER: 0, AUTHORITY: 1, ADDITIONAL: 1

;; OPT PSEUDOSECTION:
; EDNS: version: 0, flags:; udp: 1232
;; QUESTION SECTION:
;datalab.cleantechhub.net.	IN	MX

;; AUTHORITY SECTION:
cleantechhub.net.	59	IN	SOA	dns10.ovh.ca. tech.ovh.net. 2093812681 86400 3600 3600000 60

;; Query time: 112 msec
;; SERVER: 198.18.0.53#53(198.18.0.53) (UDP)
;; WHEN: Tue Dec 08 06:18:55 UTC 2026
;; MSG SIZE  rcvd: 110
```

**Supplementary (not in ticket query list):** `datalab.cleantechhub.net` A → `51.195.45.77` (**source**, same resolver, 2026-12-08).

---

## Step 2 — Proposed records (OVH zone `cleantechhub.net`)

DNS UI labels below use OVH-style subdomains. FQDN shown for clarity.

### A. New on `datalab.cleantechhub.net` (required for `From:` on that host)

| Action | Type | Host in OVH | FQDN | Value | TTL |
|--------|------|-------------|------|-------|-----|
| **ADD** | TXT | `datalab` | `datalab.cleantechhub.net` | `v=spf1 include:_spf.google.com ~all` | 3600 |
| **ADD** | TXT | `google._domainkey.datalab` | `google._domainkey.datalab.cleantechhub.net` | **[POR CONFIRMAR]** — paste full TXT from Google Admin → Apps → Google Workspace → Gmail → **Authenticate email** → domain `datalab.cleantechhub.net`, selector `google` (starts with `v=DKIM1; k=rsa; p=…`) | 3600 |
| **ADD** | TXT | `_dmarc.datalab` | `_dmarc.datalab.cleantechhub.net` | See DMARC table (Week 1 row) | 3600 |
| **ADD** | MX | `datalab` | `datalab.cleantechhub.net` | Same five Google MX targets as apex (**only if** Workspace receives `@datalab.cleantechhub.net`) — **[POR CONFIRMAR]** | 3600 |

**SPF lookup budget (proposed datalab SPF):** one `include:_spf.google.com`; included record uses `ip4`/`ip6` mechanisms only (no nested `include`). Estimated **1** DNS lookup for SPF validation — within the ≤10 limit (**source**: `dig TXT _spf.google.com` on 2026-12-08).

**Do not** add a second SPF TXT on `datalab.cleantechhub.net`. If a bulk provider (e.g. Resend) is added later, merge into a **single** SPF record and re-count lookups before GO.

### B. Optional apex tweaks (`cleantechhub.net`)

| Action | Type | Host | Value | TTL | Notes |
|--------|------|------|-------|-----|-------|
| **KEEP** | TXT | `@` | `v=spf1 include:_spf.google.com ~all` | 3600 | Already correct for Workspace |
| **KEEP** | TXT | `@` | `1\|www.cleantechhub.net` | 3600 | Non-email; unrelated to outreach auth |
| **CHANGE** | TXT | `_dmarc` | Week 1: `v=DMARC1; p=none; sp=none; rua=mailto:admin@cleantechhub.net; pct=100; adkim=r; aspf=r; fo=1` | 3600 | Adds explicit subdomain policy `sp=none` while monitoring |
| **NO CHANGE** | TXT | `google._domainkey` | *(existing)* | 3600 | Apex DKIM already published |

If outreach sends from `@cleantechhub.net` instead of `@datalab.cleantechhub.net`, section A is still recommended before using datalab From addresses (**inference**).

### DMARC rollout (`_dmarc.datalab.cleantechhub.net`)

Relative to first production send from `@datalab.cleantechhub.net`. Adjust calendar anchors at GO.

| Phase | When | `_dmarc.datalab` TXT value |
|-------|------|----------------------------|
| **Week 1** | Publish auth records; first test sends only | `v=DMARC1; p=none; rua=mailto:admin@cleantechhub.net; pct=100; adkim=r; aspf=r; fo=1` |
| **Week 2** | After ≥5 business days clean aggregate (spf=pass, dkim=pass on outreach samples) | `v=DMARC1; p=quarantine; pct=25; rua=mailto:admin@cleantechhub.net; adkim=r; aspf=r; fo=1` |
| **Week 2b** | +3 business days if no spike in failures | Same with `pct=100` |
| **Week 3** | After another ≥5 business days stable quarantine | `v=DMARC1; p=reject; pct=100; rua=mailto:admin@cleantechhub.net; adkim=r; aspf=r; fo=1` |

Parallel apex policy (optional): advance `_dmarc.cleantechhub.net` `p` on the same week boundaries only if apex mail streams share the same report baseline (**[POR CONFIRMAR]**).

**DMARC syntax check:** `v=DMARC1` present; `p` ∈ {none, quarantine, reject}; `rua` mailto URI; `pct` 1–100; `adkim`/`aspf` relaxed `r`; `fo=1` forensic option on failure alignment (**inference**, RFC 7489).

### Google Workspace prerequisites (before DNS GO)

1. Add `datalab.cleantechhub.net` in Admin as **secondary domain** or confirm alias policy for outreach mailboxes (**[POR CONFIRMAR]**).
2. Generate DKIM for that domain; copy DNS TXT — **do not use apex `p=` value for datalab** (**source**: apex key differs from subdomain requirement).
3. Start DKIM authentication in Admin only after the TXT record is live.

---

## Step 3 — Rollback (per record)

| Record | Rollback |
|--------|----------|
| SPF `datalab` TXT | Delete the `v=spf1 include:_spf.google.com ~all` TXT on host `datalab`. |
| DKIM `google._domainkey.datalab` TXT | Delete TXT; in Google Admin, **Stop authentication** for datalab DKIM. |
| DMARC `_dmarc.datalab` TXT | Delete TXT (subdomain has no DMARC enforcement). For partial rollback mid-rollout, restore previous `p=` value from OVH change log. |
| MX `datalab` (if added) | Delete all five MX rows on `datalab`. |
| Apex `_dmarc` (if changed) | Restore: `v=DMARC1;p=none;rua=mailto:admin@cleantechhub.net;` (**source**: dig 2026-12-08). |

---

## Control Tower verification checklist (post-GO)

- [ ] Re-run all eight `dig` commands; paste outputs in Control Tower log.
- [ ] `datalab` TXT returns exactly **one** SPF record.
- [ ] `google._domainkey.datalab.cleantechhub.net` TXT matches Google Admin (**character-for-character**, including `p=`).
- [ ] `_dmarc.datalab.cleantechhub.net` TXT matches active rollout phase.
- [ ] Google Admin → Gmail → Authenticate email: DKIM status **Authenticating** for datalab.
- [ ] Send **test** message `From: …@datalab.cleantechhub.net` to external mailbox; headers show `spf=pass`, `dkim=pass`, `dmarc=pass` (or `none` in Week 1).
- [ ] Confirm aggregate reports arrive at `admin@cleantechhub.net` within 7 days (**[POR CONFIRMAR]** mailbox owner).
- [ ] Document phase date and `p=` in Notion row **A8-2**.

---

## Open dependencies

| Gap | Owner |
|-----|-------|
| Confirm outreach `From` domain (`@datalab` vs `@cleantechhub.net`) | Gideon |
| Workspace domain + mailbox for datalab | Gideon |
| DKIM TXT from Admin console | Gideon / Infra |
| DMARC `rua` mailbox and whether to add `ruf` | Gideon |
| MX rows needed for datalab (receive vs send-only) | Gideon |
| Alternate ESP (e.g. Resend) in scope for A8-2 | Gideon |

---

*Draft only. DNS zone remains unchanged until explicit GO.*