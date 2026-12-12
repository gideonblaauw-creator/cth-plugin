# REIN Data Room — Claude / API Read-Only Access Spec

**Maker:** N12 (batch `AM10-20`, Gideon GO **9 Dec 2026**)  
**Audience:** Sebastian Fernandez de Cordova (PVBLIC), Chris **[PENDIENTE — full name / org]**, Infrastructure Desk, REIN Hubs Desk  
**Status:** Internal draft — **nothing provisioned** until Gideon GO on each rollout gate  
**Compiled:** 10 Dec 2026 (UTC)  
**Checker target:** N12-CHK  

---

## 1. Purpose and scope

This spec defines how **PVBLIC REIN Hub partners** (starting with **Sebastian** and **Chris**) can use **Claude Desktop / Cursor / API clients** to **read** REIN Data Room materials safely: auditable, least-privilege, **no write or delete**, with **folder-level isolation** per hub vertical (e.g. **FIBRA**, **NCUK**, core REIN network packs).

**In scope**

- Architecture options and a **recommended Option A**
- Security, governance, and Infisical key handling
- Rollout checklist with explicit **HITL gates**
- Alignment with CleantechHUB’s existing surfaces (no new hosts)

**Out of scope (this PR)**

- Creating service accounts, OAuth clients, MCP tokens, or API keys
- Sharing credentials with PVBLIC
- Merging NCUK / REIN confidential content into the public `cth-plugin` repo
- **Teclogi** `cth-data-room-scanner` (Lane A lock — Teclogi-only; separate product)

---

## 2. Current CTH architecture (repo-aligned)

| Layer | Role for REIN data room | Read path today | Write path |
| --- | --- | --- | --- |
| **Google Drive** | Partner packs, decks, sponsor pipelines, “REIN Hubs folder” (desk workflow) | Desk / Gideon via **Google Drive MCP** (`skills/google-drive/SKILL.md`); REIN Desk pulls Gmail/Drive/Calendar/Monday (`skills/rein-hubs-comms/SKILL.md`) | Lane B **Drive packs** via Hands + `lane: drive-folder`; Desk HITL before external share |
| **VPS archive** `/opt/claude-files` | Operational SoT for projects (e.g. `Projects/REIN/`, Datalab, Advisory Board) | **files-mcp** on VPS, Remote SSH, OpenCode — **not** cloned into GitHub | Hands on `{type: machine, name: vps}` only; never Mac/box as SoT |
| **Docmost** `programs.cleantechhub.net` | Programme handbooks, **NCUK dataroom** (Vault workbench) | HTTPS share links; human login | Vault / Infra; Gideon HITL on publish |
| **Public decks** `decks.cleantechhub.net/rein/…` | Sanitised partner HTML (e.g. externado-ncuk scroll deck) | Public GET | Presentations desk + Caddy on OVH VPS (`docs/infra/caddy/decks.cleantechhub.net.caddy`) |
| **BookStack** `wiki.cleantechhub.net` | CleantechHUB knowledge base | MCP / web | Infra |
| **Secrets** | API keys, SA JSON, MCP tokens | **Infisical** `cth-agents` by **name only** (`skills/infisical/SKILL.md`) | Infrastructure Desk registers keys; **no values in git/chat/PRs** |
| **Lane A code** | Product agents (e.g. dataroom scanner) | GitHub owning repo | Wrong repo = harness miss (`skills/harness/SKILL.md` Lane A lock) |

**Open action (source):** CCE Hubs notes **“data-room API access with Chris”** as a Seb deliverable (Gmail `1a1d0e7568b5e2b1`, Nov 2026). This spec answers that thread without provisioning.

**REIN HOLD:** Harness still requires explicit Gideon go before outbound to REIN/Pvblic (`skills/rein-hubs-comms/SKILL.md`). Rollout steps below assume HOLD may be active until cleared.

---

## 3. Requirements

### 3.1 Functional

| ID | Requirement |
| --- | --- |
| FR-1 | Sebastian and Chris can **query and read** documents in their **scoped** REIN data room slice via Claude or a documented HTTP/MCP API. |
| FR-2 | Support **PDF, Google Docs/Sheets/Slides, and markdown/HTML** exports common in REIN packs. |
| FR-3 | **Folder-level isolation:** a principal sees only roots assigned to their hub/vertical (e.g. FIBRA, NCUK, network core). |
| FR-4 | **No listing** of CleantechHUB internal desks (Grants, Teclogi, Sustenttia, etc.) or unrelated Drive trees. |
| FR-5 | Sessions are **read-only** (no create/update/delete/trash/share). |

### 3.2 Non-functional

| ID | Requirement |
| --- | --- |
| NFR-1 | **Audit log:** who accessed which file id/path, when, client id (retain **90 days** minimum; **[PENDIENTE]** exact store). |
| NFR-2 | **Key rotation** at least annually or on offboarding; emergency revoke **< 1 h** after Gideon GO. |
| NFR-3 | Credentials live in **Infisical** only; runtime cache on VPS regenerable from Infisical. |
| NFR-4 | All external principals **named accounts** (no anonymous “anyone with link” API keys). |

---

## 4. Architecture options

### Option A — **Scoped Google Drive service account + read-only Drive MCP/API** (recommended)

**Pattern**

1. CTH creates a **Google Cloud service account** (SA) dedicated to `rein-dataroom-readonly`.
2. SA is granted **Viewer** on **specific Shared Drive folders or My Drive folders** only (per vertical).
3. CTH runs a **single** Drive MCP or thin **read-only proxy** on the **existing OVH VPS** (alongside BookStack/Caddy), authenticated via SA key stored in Infisical.
4. PVBLIC users (Seb, Chris) receive **per-user API tokens** or **OAuth delegation** that map to the same read-only backend but **separate audit identities** (see §6).

```mermaid
flowchart LR
  subgraph clients [PVBLIC clients]
    Seb[Sebastian Claude/Cursor]
    Chris[Chris Claude/API]
  end
  subgraph vps [OVH VPS]
    MCP[Read-only Drive MCP or proxy]
    Log[Access audit log]
  end
  subgraph google [Google Drive]
    FIBRA[FIBRA folder]
    NCUK[NCUK folder]
    CORE[REIN core pack]
  end
  Infisical[(Infisical cth-agents)]
  Seb --> MCP
  Chris --> MCP
  MCP --> Log
  MCP --> FIBRA
  MCP --> NCUK
  MCP --> CORE
  Infisical -.->|SA key + MCP token names| MCP
```

| Pros | Cons |
| --- | --- |
| Matches how REIN Desk already works (Drive + Gmail) | Requires Google Workspace admin to scope folders |
| Native Google exports for Docs/Sheets | SA key hygiene critical |
| Easy to revoke one folder without touching VPS archive | Large binaries need download quotas |
| MCP pattern already standard in CTH harness | Per-user identity may need extra proxy layer |

---

### Option B — **Curated VPS index API + token auth** (archive mirror)

**Pattern**

1. Infra maintains a **manifest** under `/opt/claude-files/Projects/REIN/data-room-index/` (JSON): stable ids, titles, hub tags, **relative archive paths**, optional Drive file ids.
2. A small **read-only HTTP API** on the VPS (Caddy route + auth middleware) serves **metadata + signed read URLs** or **streamed file bytes** for allowed ids only.
3. Claude connects via **custom MCP** or `WebFetch` + bearer token (names in Infisical).

| Pros | Cons |
| --- | --- |
| Strong **isolation** from full Drive; CTH controls exactly what is indexed | **Mirror lag** unless sync job is built |
| Works for non-Drive assets already on archive | Another service to secure and patch |
| Central audit on VPS | Does not replace live Google Docs unless exported |

---

### Option C — **Docmost / programme shares only** (NCUK + handbooks)

**Pattern:** Issue **read-only Docmost share links** or API if Docmost exposes it; map NCUK chapters to REIN structure (Vault owns `programs.cleantechhub.net`).

| Pros | Cons |
| --- | --- |
| Already used for accelerator handbook baseline | May not cover full Drive-based REIN pack |
| Good for narrative HTML/PDF handbooks | Partner Claude integration less standard than Drive MCP |

---

### Option D — **Composio / user OAuth (each partner’s Google)**

**Pattern:** Seb and Chris connect **their own** Google via Composio; CTH shares folders to their emails as Viewers.

| Pros | Cons |
| --- | --- |
| No SA JSON on server | **Audit is per-user Gmail**, not CTH-central |
| Fast pilot | Harder to enforce uniform tool allowlists |
| | Offboarding = manual unshare list |

---

### Recommendation summary

| Option | Use when |
| --- | --- |
| **A (recommended)** | Primary production path: **central audit**, Infisical keys, folder isolation, Claude MCP |
| B | Supplement for **VPS-only** artifacts not in Drive |
| C | **NCUK** and published programme docs on Docmost |
| D | **Time-boxed pilot** only if A blocked on Google admin < 48 h — still requires Gideon GO |

**Recommended composite:** **A + C** — Drive-read MCP for pack files; Docmost shares for structured programme/NCUK pages; **B** only if a file exists solely under `/opt/claude-files` without a Drive id.

---

## 5. Least-privilege security and governance

### 5.1 Scope rules

1. **Read-only IAM:** Drive role **Viewer** or **Content manager (view-only custom)** — never Editor/Organizer on API paths.
2. **Tool allowlist:** MCP tools limited to `list`, `get`, `export`, `search` — **deny** `create`, `update`, `delete`, `share`, `permissions.*`.
3. **Folder roots (examples — ids [PENDIENTE]):**

   | Vertical | Intended principals | Root |
   | --- | --- | --- |
   | REIN network core | Seb, Chris | `[PENDIENTE]` Drive folder id |
   | FIBRA | Seb, Valentina, Kerry (read) | `[PENDIENTE]` |
   | NCUK | NCUK partners (subset) | Docmost space + `[PENDIENTE]` Drive |
   | Admin / financial | **None** via partner API | Excluded |

4. **No REIN dollar amounts** in logs or tool responses beyond what is already in approved public factsheets (`skills/rein-hubs-brand/SKILL.md`).

### 5.2 Identity and tokens

| Artifact | Storage | Notes |
| --- | --- | --- |
| Google SA JSON | Infisical `cth-agents` / prod / `REIN_DATAROOM_GDRIVE_SA` **[name only]** | Machine identity |
| MCP server token (if used) | Infisical `REIN_DATAROOM_MCP_TOKEN` | Per-server |
| Per-user bearer (Seb, Chris) | Infisical `REIN_DATAROOM_USER_SEB`, `REIN_DATAROOM_USER_CHRIS` | Maps to audit `sub` |
| OAuth client ids | Infisical | If Option D pilot |

**Infra Desk key registration (Gideon 10 Dec 2026 standing rule):** Every new secret **name** is registered in the Infrastructure Desk catalogue (Vault workbench) with owner, rotation date, and consumers — **before** any value is bound to production. Hands tickets cite **names only** (`skills/infrastructure-comms/SKILL.md`, `skills/infisical/SKILL.md`).

### 5.3 Audit logging

Minimum fields: `timestamp`, `principal`, `action`, `resource_id`, `resource_path`, `bytes`, `result`, `client_ip` (if applicable).

- **Retention:** 90 days hot; **[PENDIENTE]** cold archive policy.
- **Review:** Infrastructure Desk monthly; sample matches Drive’s own audit where available.

### 5.4 Rotation and offboarding

| Event | Action |
| --- | --- |
| Annual rotation | New SA key → dual-run → revoke old (Gideon GO) |
| Partner offboarding | Revoke user token + remove Drive ACL within 24 h (Gideon GO) |
| Suspected leak | Revoke all REIN dataroom tokens; rotate SA; post-mortem ticket |

### 5.5 Harness alignment

- **No secrets** in `cth-plugin`, tickets, or PR bodies.
- **No** copying `/opt/claude-files` into GitHub.
- **Lane A:** this spec is harness/docs only; implementation tickets may target VPS compose/Caddy — not `cth-data-room-scanner` unless Teclogi scope.
- **REIN HOLD:** no partner-facing “you can log in now” message without Gideon GO.

---

## 6. Recommended Option A — target design

### 6.1 Components

1. **Google Workspace:** Shared drive `REIN Data Room` with subfolders `core/`, `fibra/`, `ncuk/`, …  
2. **Service account:** `rein-dataroom-readonly@…` with domain-wide **read** scoped to those folder ids only.  
3. **VPS service:** `rein-dataroom-mcp` container (read-only fork of Google Drive MCP) behind Caddy; TLS `*.cleantechhub.net`.  
4. **Client config:** Partners add MCP URL + **personal** bearer (issued after GO) in Claude/Cursor — template in `HARNESS.md` style, no tokens in repo.  
5. **Docmost:** Parallel **viewer** shares for handbook-style content linked from index README.

### 6.2 Principal map (initial)

| Person | Email | Access slice |
| --- | --- | --- |
| Sebastian Fernandez de Cordova | `sebastian@pvblic.org` | Core + FIBRA read ( **[PENDIENTE]** confirm verticals) |
| Chris | `[PENDIENTE]` | Core + data-room API slice agreed with Seb (Nov 2026 action) |
| CTH operators | `gideon.blaauw@cleantechhub.net` | Full internal (existing); not via partner tokens |

### 6.3 Claude vs raw API

| Client | Integration |
| --- | --- |
| Claude Desktop / Cowork | MCP connector URL + bearer |
| Cursor | Project `.mcp.json` entry (user-local), pointer only in repo |
| Custom scripts | `GET /v1/files/{id}/export` on proxy **[PENDIENTE]** OpenAPI host path |

All paths hit the **same** read-only backend and audit pipeline.

---

## 7. Rollout checklist (HITL gates)

| Step | Owner | Action | Gate |
| --- | --- | --- | --- |
| R0 | REIN Desk | Confirm folder map + vertical list with Seb/Chris | **Gideon GO** |
| R1 | Infra | Register secret **names** in Infisical catalogue | **Gideon GO** |
| R2 | Infra / Google admin | Create SA; scope Viewer on `[PENDIENTE]` folder ids | **Gideon GO** |
| R3 | Hands | Deploy read-only MCP/proxy on OVH (compose + Caddy) | **Gideon GO** |
| R4 | Infra | Enable audit log sink; test deny write tools | N12-CHK pass |
| R5 | Infra | Issue **Seb** bearer; smoke test Claude read | **Gideon GO** + Seb ack |
| R6 | Infra | Issue **Chris** bearer after email confirmed | **Gideon GO** |
| R7 | REIN Desk | Send one-page “how to connect” (no secrets in email — use secure channel) | **Gideon GO** (REIN HOLD) |
| R8 | Infra | Calendar rotation reminder + offboarding runbook link | Standing |

**[PENDIENTE] items that block R2/R6:** Chris email; Drive folder ids for core/FIBRA/NCUK; Docmost NCUK share ids; audit log backend choice.

---

## 8. Verification (maker)

| Check | Method |
| --- | --- |
| Spec references real CTH surfaces | Repo search + skills cited above |
| No credentials in PR | Manual + secret scan |
| Control file schema | `jsonschema` vs `RUN-FILE-SCHEMA.v5.json` (FB-07 branch host) |
| SHA-256 on primary asset | `sha256sum` on this markdown file |

---

## 9. Related tickets and repos

| Item | Link / note |
| --- | --- |
| Maker | N12 (`AM10-20`) |
| FIBRA parallel run | `runs/fibra-2026-12-10/` (Wave 2 PRs) |
| NCUK data room history | `cth-plugin` PRs #75, #76, #85 (draft-era; confirm before reuse) |
| Teclogi scanner | `gideonblaauw-creator/cth-data-room-scanner` — **not** REIN PVBLIC |

---

## 10. Approval

**Awaiting Gideon's approval** before any provisioning, partner email, or credential issuance.

*Internal working spec — CleantechHUB × PVBLIC REIN Hubs. Never cite REIN Hubs dollar amounts in partner-facing copy.*