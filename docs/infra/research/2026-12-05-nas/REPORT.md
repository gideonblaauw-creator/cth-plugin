# NAS research memo — Gideon setup (Bogotá, Colombia)

**Date:** 2026-12-05  
**Tier:** Understanding Lab **0** (research only; no lab CTA)  
**Scope:** Compare NAS and no-NAS options for a tight budget. No purchases, no server access, no secrets.  
**FX assumption:** ~**4,200 COP/USD** (approximate; verify at purchase time). Prices below are **verified on the cited page** unless marked **unverified**.

## Executive summary

Gideon’s real pain is **backup storage colocated with production** on the OVH VPS (~37 GB root free, ~32 GB on `/mnt/data`), not lack of cloud backup. **Restic → Backblaze B2** already covers offsite copy #3. A NAS (or a Bogotá-local disk) best serves as **local copy #2**: Time Machine for the MacBook Air, a **restic/rsync target** that is not on VPS disks, and optional Obsidian vault snapshots—reachable over **Tailscale** from anywhere.

| Budget tier | Best pick |
|-------------|-----------|
| **Zero** (~0 USD new hardware) | **Keep stack; re-home local backup target** — Mac-attached storage if already owned, or **thin local restic repo on Mac internal disk** (short term) + existing B2; **stop growing rsnapshot on VPS** where possible. |
| **Under ~USD 250** | **2 TB USB-C SSD** (Kingston XS1000 / SanDisk Extreme class, ~791k–893k COP) on the Mac: **Time Machine + restic local secondary repo**; sync vault via existing Tailscale rsync to VPS *only as convenience mirror*, not primary backup store. |
| **Under ~USD 600** | **Synology DS223j (diskless) + 2× WD Red Plus 4 TB** in **SHR/RAID1** (~4 TB usable): dedicated **local restic + rsync + Time Machine (SMB)** on LAN/Tailscale; VPS keeps compute/Docker only. |

**Not recommended at this budget:** UGREEN DXP2800 / DS225+ (Colombia street price blows the USD 600 cap), Pi 5 USB NAS (reliability and total cost), Unraid (subscription), or running heavy Docker on the NAS (keep Docker on the VPS).

---

## Current architecture (baseline)

| Component | Role today | Backup relevance |
|-----------|------------|------------------|
| MacBook Air | Personal + work; Obsidian vault; Google Drive | Should be **copy #1** (working data) |
| OVH VPS `opencode-vps` | Docker, n8n, Cursor workers; rsnapshot under `/srv/backups`; restic → B2 | **Copy #2 and production on same disks** — fragile for 3-2-1 |
| Tailscale | Mac ↔ VPS ↔ Android exit node | Makes Bogotá NAS reachable without port-forwarding |
| B2 (restic) | Offsite encrypted | **Copy #3** — keep |
| Google Drive | Shared docs | Collaboration, not a substitute for restic |

---

## Options compared (Colombia-oriented)

### Price snapshot (diskless chassis / kit, COP)

| Option | COP (indicative) | ~USD @ 4,200 | Source / note |
|--------|------------------|--------------|---------------|
| Synology **DS223j** (diskless) | 1,050,000 | ~250 | [Selling Colombia](https://www.sellingcolombia.com/product/nas-synology-ds223j-colombia) |
| Synology **DS225+** (diskless) | 1,837,500 (+IVA noted on site) | ~437+ | [Selling Colombia category](https://www.sellingcolombia.com/product-category/servidores-nas-colombia/nas-synology-colombia/) |
| Synology **DS224+** | **No COP price / sin stock** | **unverified** ~400+ import | [Falabella CO](https://www.falabella.com.co/falabella-co/product/132513511/Servidor-Nas-Synology-DS224+-negro/132513512); EU ~€398 [idealo](https://www.idealo.es/precios/203130698/synology-diskstation-ds224.html) |
| UGREEN **DXP2800** (diskless) | 2,584,900–2,790,000 | ~615–664 | [Torrex](https://store.torrex.com.co/producto/nas-ugreen-dxp2800-2-bahias-8-gb-ram-red-2-5gbe-hasta-80-tb-almacenamiento), [UGREEN CO](https://ugreen.com.co/tienda/nas-ugreen-dxp2800-80tb/) |
| TerraMaster **F2-212** (diskless) | **~USD 170 list** | **unverified** ~650k–900k landed CO | [TerraMaster](https://www.terra-master.com/es-es/blogs/news/private-cloud-nas); no stable CO retailer in search |
| QNAP 2-bay entry | **unverified** | **unverified** | MercadoLibre CO mostly international listings; skip until quoted locally |
| Raspberry Pi **5 8 GB** board only | 638,000–924,900 | ~152–220 | [SNimport](https://snimport.com/product/13032/), [Electronilab Bogotá](https://electronilab.co/tienda/raspberry-pi-5-8gb-ram/) |
| ASUS **PN42 N100** barebone | 907,900 | ~216 | [Even More](https://storevenmore.com/products/90mr00x3-m002z0-imp6723) |
| **2 TB USB SSD** (no NAS) | 791,000–893,000 | ~188–213 | [ORT Computadores](https://tienda.ortcomputadores.com.co/producto/ssd-externo-kingston-xs1000-usb-c/), [MercadoLibre SanDisk 2TB](https://listado.mercadolibre.com.co/sandisk-ssd-m.2) |

### Drive cost per TB (4 TB NAS HDD, COP)

| Drive | COP | COP/TB | Source |
|-------|-----|--------|--------|
| WD Red Plus 4 TB (WD40EFPX) | 570,000 | 142,500 | [Quaddrix](https://www.quaddrix.com.co/producto/disco-duro-nas-wester-digital-red-4-tb) |
| Seagate IronWolf 4 TB | 990,000 (+IVA note) | 247,500 | [Futuratecnologia](https://futuratecnologia.com.co/product/dd-4-teras-seagate-ironwolf-nas-st4000vn006-nuevo-original-valores-antes-de-iva) |
| MercadoLibre IronWolf 4 TB | **varies / import** | **unverified** | [ML CO search](https://listado.mercadolibre.com.co/seagate-ironwolf-hdd-nas-4tb) |

**Rule of thumb:** budget **≥2× largest single dataset** usable capacity after RAID (for 2-bay mirror, buy **two** drives; usable ≈ one drive).

---

## Scored comparison table

**Weights:** Colombia cost & availability (30%), backup fit for 3-2-1 / moving data off VPS (25%), Tailscale + restic/rsync/Time Machine (20%), power & noise in apartment (10%), ops burden (10%), Docker/extra apps (5%).

**Scores:** 1 (poor) – 5 (excellent). **Total** = weighted sum (max 5.0).

| Approach | Cost CO (30%) | Backup fit (25%) | TS/restic/TM (20%) | Power/noise (10%) | Ops (10%) | Apps (5%) | **Total** |
|----------|---------------|------------------|---------------------|-------------------|-----------|-----------|-----------|
| **No NAS: USB SSD + B2 only** | 5.0 | 4.0 | 4.5 | 5.0 | 5.0 | 1.0 | **4.33** |
| **Synology DS223j + 2×4 TB** | 4.0 | 5.0 | 5.0 | 4.5 | 4.5 | 3.5 | **4.58** |
| **Synology DS225+ / DS224+ class** | 2.5 | 5.0 | 5.0 | 4.0 | 4.5 | 4.0 | **4.18** |
| **UGREEN DXP2800 (N100)** | 2.0 | 4.5 | 4.5 | 3.5 | 3.5 | 5.0 | **3.73** |
| **TerraMaster F2-212** | 3.5† | 4.5 | 4.0 | 4.5 | 3.5 | 3.0 | **3.93** |
| **QNAP entry 2-bay** | 2.5† | 4.0 | 4.0 | 4.0 | 3.0 | 4.0 | **3.55** |
| **N100 mini PC + OpenMediaVault** | 3.5 | 4.5 | 4.5 | 4.5 | 2.5 | 3.5 | **3.83** |
| **N100 mini PC + TrueNAS Scale** | 3.0 | 5.0 | 4.5 | 4.0 | 2.0 | 4.0 | **3.78** |
| **Unraid on mini PC** | 2.5 | 4.5 | 4.0 | 4.0 | 3.0 | 4.5 | **3.68** |
| **Raspberry Pi 5 + USB HDD** | 3.0 | 3.0 | 3.5 | 3.0 | 2.0 | 2.0 | **2.88** |

† Import/duty uncertainty lowers **Cost CO** score.

### Feature matrix (abbreviated)

| | Tailscale | restic target | rsnapshot pull target | Time Machine | RAID/ZFS | Docker | Subscriptions |
|--|-----------|---------------|----------------------|--------------|----------|--------|---------------|
| USB SSD + Mac | Via Mac | On Mac or SSD APFS volume | Mac `rsync --daemon` or SSH | Native macOS | No | On VPS | B2 only (existing) |
| DS223j (DSM) | Package or subnet router | SSH/SFTP, SMB, or Docker restic | `rsync` over SSH | **SMB Time Machine** (Synology) | **SHR/RAID1** | Limited (ARM; not for n8n) | Optional Synology apps |
| DXP2800 (UGOS) | Yes (community reports) | SSH/SMB | Yes | Often via SMB | RAID | **Docker** (N100) | None for base |
| OMV / TrueNAS DIY | Yes | Native/ZFS datasets | Yes | SMB (OMV); TrueNAS SMB | ZFS mirror (TrueNAS) | TrueNAS apps; OMV plugins | TrueNAS free; Unraid **paid** |
| Pi 5 + USB | Yes | Possible | Fragile USB UAS | Poor fit | None | Not recommended | None |

**Power (idle-ish):** DS223j **4 W** (hibernation) / **16.31 W** (access) per [Synology spec](https://www.synology.com/en-global/products/DS223j). N100 boxes often **6–15 W**. Pi 5 **5–8 W** plus USB hub/drives **10–20+ W** under load.

**Noise:** DS223j **~18.2 dB(A)** idle rated. Fanless N100 silent. Pi depends on kit; 3.5″ USB docks can be audible.

---

## What a NAS would and would not fix

### Would fix or improve

- **Moves bulk backup storage off VPS disks** — rsnapshot tiers and restic cache/repos can live on Bogotá LAN storage.
- **True local copy #2** for Mac (Time Machine) and Obsidian vault snapshots without eating `/mnt/data`.
- **Faster restores in Colombia** — LAN/Tailscale to home disk vs pulling everything from B2.
- **Isolation** — backup corruption or ransomware on VPS does not automatically destroy the only local copy if NAS is snapshotted or air-gapped by account.

### Would not fix (keep on VPS)

- **Docker production** (BookStack, n8n, Caddy, workers) — VPS RAM/CPU is the right place; do not duplicate on ARM NAS.
- **Public ingress** — Caddy/TLS stays on VPS; NAS stays private (Tailscale only).
- **B2 bill** — still need offsite restic; NAS replaces *local* capacity, not cloud.
- **Google Drive workflow** — unchanged.
- **VPS disk pressure from containers/logs** — requires retention tuning on VPS, not NAS alone.

---

## 3-2-1 backup flow (target state)

```mermaid
%%{init: {'theme':'base', 'themeVariables': { 'primaryColor':'#2D6A4F','primaryTextColor':'#ffffff','primaryBorderColor':'#1B4332','lineColor':'#1B4332','secondaryColor':'#95D5B2','secondaryTextColor':'#1B4332','tertiaryColor':'#1B4332','tertiaryTextColor':'#ffffff','background':'#ffffff','mainBkg':'#e8f5e9','nodeBorder':'#1B4332','clusterBkg':'#c8e6c9','clusterBorder':'#2D6A4F','titleColor':'#1B4332','edgeLabelBackground':'#ffffff'}}}%%
flowchart TB
  subgraph copy1["Copy 1 — working data"]
    MAC["MacBook Air<br/>Obsidian · work files"]
    VPS_LIVE["VPS live data<br/>Docker volumes · /mnt/data"]
  end

  subgraph copy2["Copy 2 — local backup (target: Bogotá)"]
    NAS["NAS or USB SSD<br/>restic repo · rsync · Time Machine"]
  end

  subgraph copy3["Copy 3 — offsite"]
    B2["Backblaze B2<br/>restic encrypted"]
  end

  MAC -->|"daily vault rsync over Tailscale"| VPS_LIVE
  MAC -->|"Time Machine"| NAS
  VPS_LIVE -->|"rsnapshot / rsync pull"| NAS
  MAC -->|"restic backup"| NAS
  NAS -->|"restic copy or second job"| B2
  VPS_LIVE -->|"existing restic"| B2

  style copy1 fill:#e8f5e9,stroke:#2D6A4F,stroke-width:2px,color:#1B4332
  style copy2 fill:#95D5B2,stroke:#1B4332,stroke-width:2px,color:#1B4332
  style copy3 fill:#1B4332,stroke:#2D6A4F,stroke-width:2px,color:#ffffff
```

**Interpretation:** Copy **#2** should **not** be only the same VPS disks as production. B2 remains **#3**. Two restic paths (VPS→B2 and NAS→B2) are acceptable if repository keys and retention policies are documented.

---

## Tiered recommendations (detail)

### Tier A — Zero new spend

1. **Inventory** what is already on the Mac (external disk?) and size of Obsidian + Time Machine needs.
2. **Policy:** treat B2 as authoritative offsite; VPS rsnapshot = **short TTL** staging for *operational* rollback only, not archival.
3. **Vault:** keep daily sync to VPS for *access*, but add **weekly encrypted restic** from Mac → B2 (or duplicate repo) so vault history is not single-path.
4. **Tailscale:** ensure Mac and VPS ACLs block inbound public; NAS not required for this step.

### Tier B — Under ~USD 250 (~1.05M COP)

**Pick: 2 TB USB-C SSD** (~791k–893k COP verified retail).

1. **APFS encrypted** volume; **Time Machine** destination.
2. **restic** local repository on SSD; **copy** or second backup job to existing B2.
3. Optional: **borg/rsync** export of Obsidian to SSD before nightly VPS sync.
4. **Power:** negligible (~2–5 W via Mac USB); **silent**.

**Stretch alternative:** **DS223j diskless only** (~1.05M COP) and defer drives — only if a second budget wave for 2× HDDs (~1.14M COP) is certain within weeks; otherwise prefer SSD.

### Tier C — Under ~USD 600 (~2.52M COP)

**Pick: Synology DS223j + 2× WD Red Plus 4 TB** (SHR-1 / RAID1).

| Line item | COP (verified components) |
|-----------|---------------------------|
| DS223j diskless | 1,050,000 |
| 2× WD Red 4 TB @ 570,000 | 1,140,000 |
| **Total** | **~2,190,000 (~USD 521)** |

1. Install drives; **SHR with 1-disk redundancy** (~4 TB usable).
2. **Tailscale** on DSM (package) or route via Mac subnet router.
3. **Shared folder** `backup` — SMB for **Time Machine**; SSH for **rsync**.
4. **VPS:** `rsync`/`restic` **pull or push** to NAS over Tailscale (scheduled); **trim** local `/srv/backups` retention once NAS jobs pass.
5. **B2:** keep VPS→B2; add **NAS→B2** for Mac backups and NAS snapshots.
6. **Do not** migrate Docker stacks to DS223j (ARM, weak for n8n fleet).

**Why not UGREEN at this tier:** street price ~2.58M+ COP **before** drives exceeds cap; better if budget rises ~USD 800+.

**Why not DIY TrueNAS/Unraid now:** PN42-class boxes lack **multiple SATA bays** without hacks; TrueNAS wants ECC + reliable boot pool—ops time is high for solo operator.

---

## Setup plan (phased)

| Phase | When | Actions | Success check |
|-------|------|---------|---------------|
| **0 — Document** | Week 0 | Measure datasets: Mac, Obsidian, VPS `/srv/backups`, Docker named volumes, restic B2 stats | Sizes written in runbook |
| **1 — Copy #2 local** | Tier B or C | Buy SSD *or* NAS+drives; encrypt; test restore one file | Restore < 15 min |
| **2 — Time Machine** | Same | Point TM to SMB (NAS) or APFS (SSD) | macOS shows successful backup |
| **3 — restic** | Same | New repo on copy #2; retain policy 7d/4w/6m; keep B2 | `restic check` clean |
| **4 — VPS redirect** | After NAS stable | Schedule pull from VPS to NAS; reduce rsnapshot on-disk weeks | VPS disk free ↑ 20%+ |
| **5 — Tailscale** | Same | NAS on tailnet; ACL tag `backup`; no public ports | Reach NAS from Mac away from home |
| **6 — Obsidian** | Optional | SSD/NAS snapshot before VPS sync | Vault file version recoverable |
| **7 — Review** | Monthly | Test B2 + local restore; SMART disk check | Quarterly restore drill |

**Bogotá practicalities:** buy drives from Bogotá retailers (Quaddrix, Selling SAS, Electronilab) to simplify RMA; confirm **110 V** wiring or use included 100–240 V adapters. Schedule heavy `restic` jobs off-peak if on residential power.

---

## Risks and tradeoffs

| Risk | Mitigation |
|------|------------|
| **Theft / apartment loss** | B2 remains; encrypt NAS/SSD |
| **Single-disk SSD tier** | No redundancy — rely on B2; upgrade to 2-bay mirror later |
| **Synology account / DSM cloud** | Use local accounts; disable phone-home where possible |
| **Import NAS (TerraMaster)** | Warranty and COP uncertainty — quote local first |
| **Pi USB disconnects** | Avoid for primary backup |
| **Running Docker on NAS** | Keep compute on VPS; NAS = storage only |

---

## Sources (Colombia pricing)

- Synology DS223j: https://www.sellingcolombia.com/product/nas-synology-ds223j-colombia  
- Synology DS225+ / category: https://www.sellingcolombia.com/product-category/servidores-nas-colombia/nas-synology-colombia/  
- Falabella DS224+ (sin stock): https://www.falabella.com.co/falabella-co/product/132513511/Servidor-Nas-Synology-DS224+-negro/132513512  
- UGREEN DXP2800: https://store.torrex.com.co/producto/nas-ugreen-dxp2800-2-bahias-8-gb-ram-red-2-5gbe-hasta-80-tb-almacenamiento  
- WD Red 4 TB: https://www.quaddrix.com.co/producto/disco-duro-nas-wester-digital-red-4-tb  
- IronWolf 4 TB: https://futuratecnologia.com.co/product/dd-4-teras-seagate-ironwolf-nas-st4000vn006-nuevo-original-valores-antes-de-iva  
- Kingston SSD 2 TB: https://tienda.ortcomputadores.com.co/producto/ssd-externo-kingston-xs1000-usb-c/  
- Raspberry Pi 5 8 GB: https://electronilab.co/tienda/raspberry-pi-5-8gb-ram/  
- ASUS PN42 N100: https://storevenmore.com/products/90mr00x3-m002z0-imp6723  
- Synology DS223j power: https://www.synology.com/en-global/products/DS223j  
- TerraMaster F2-212 list USD 169.99: https://www.terra-master.com/es-es/blogs/news/private-cloud-nas  

---

*Awaiting Gideon's approval if any part of this memo is reused in public-facing CleantechHUB communications; internal infra use only.*