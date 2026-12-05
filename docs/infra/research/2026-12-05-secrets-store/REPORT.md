# Secrets store replacement research (Tier 0 memo)

**Date:** 2026-12-05  
**Status:** Research only — no installs, no VPS access, no secret values in this document.  
**Context:** CleantechHUB today uses **Infisical Cloud** project `cth-agents` as the durable secrets source of truth ([`skills/infisical/SKILL.md`](../../../skills/infisical/SKILL.md)). An **expired Infisical machine token** in a VPS env file broke the nightly **restic → Backblaze B2** job (keys fetched via `infisical secrets get`: `B2_ACCOUNT_ID`, `B2_ACCOUNT_KEY`, `RESTIC_PASSWORD` — **names only**). Target host: **opencode-vps** (Debian, Docker, Tailscale; ~47 GB RAM under pressure; root disk ~87% used). **Budget: $0** (OSS / self-host only).

---

## Executive summary

| Recommendation | Rationale |
| --- | --- |
| **Primary: OpenBao** (MPL-2.0 Vault fork) | Fits memory-constrained VPS (~40–512 MiB container vs multi-GB Infisical stack), mature **AppRole** machine auth, **audit** device, **Raft snapshots** + offline unseal material on Mac, HTTP API + `bao` CLI for bash/systemd/agents. |
| **Fallback: self-hosted Infisical** | Lowest migration friction (same CLI/API/project model) if OpenBao operational cost (unseal, policies) is unacceptable — **accept ~4–8 GB RAM** and three-container footprint unless PG/Redis are externalized. |
| **Not viable (zero-budget self-host):** Vaultwarden + `bws` | Vaultwarden does **not** implement Bitwarden Secrets Manager; maintainers cite licensing ([discussion #5702](https://github.com/dani-garcia/vaultwarden/discussions/5702), [#7457](https://github.com/dani-garcia/vaultwarden/discussions/7457)). |

---

## Options compared (scored)

**Scale:** 5 = excellent fit for CTH constraints, 1 = poor / disqualified.  
**Weight** reflects opencode-vps memory pressure and automation-heavy use (restic, systemd, Grok Bot, Cloud Hands).

| Criterion (weight) | OpenBao | Self-hosted Infisical | SOPS + age (git) | Passbolt CE | Vaultwarden + `bws` | 1Password (`op`)* |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| RAM footprint (×3) | **5** | **2** | **5** | **2** | **3** | N/A (cloud) |
| Non-expiring machine auth (×3) | **4** | **5** | **4** | **2** | **0** | **3** |
| CLI for bash / systemd (×2) | **5** | **5** | **5** | **3** | **0** | **4** |
| API / SDK for agents (×2) | **5** | **5** | **2** | **3** | **0** | **4** |
| Audit log (×2) | **5** | **5** | **1** | **3** | **0** | **3** |
| Backup + Mac encrypted copy (×2) | **4** | **4** | **5** | **3** | **0** | **2** |
| Tailscale-only exposure (×1) | **5** | **5** | **5** | **5** | **5** | N/A |
| Migrate from Infisical Cloud (×2) | **3** | **5** | **3** | **2** | **1** | **2** |
| Lockout risk (×2) (5 = lower risk) | **3** | **3** | **3** | **3** | — | **4** |
| **Weighted total** (max 135) | **107** | **98** | **88** | **58** | **24** | — |

\*1Password listed as **non-free reference only** ([service accounts](https://www.1password.dev/service-accounts); optional `--expires-in`; no zero-cost self-hosted SM).

### Evidence notes per option

#### OpenBao

- **License / activity:** MPL-2.0; active releases through **v2.7.3** (Nov 2026) on [GitHub](https://github.com/openbao/openbao/releases).
- **RAM:** ~20–40 MiB idle cited ([SelfHost Atlas](https://selfhostatlas.com/self-host/openbao)); ~39.7 MiB with KV v2 + AppRole + audit in Docker ([Jacar guide](https://jacar.es/en/how-to-install-openbao-with-docker/)); recommend **512 MiB** cgroup limit for headroom.
- **Machine auth:** [AppRole](https://openbao.org/docs/auth/approle/) — stable `role_id` + `secret_id`; set `secret_id_ttl=0` for non-expiring secret ID (guard like a password); access tokens are short-lived but renewable via login ([Jacar](https://jacar.es/en/how-to-install-openbao-with-docker/)). [OpenBao Agent + systemd + AppRole](https://exitzero.hd-baba.com/tutorials/openbao-agent-systemd-approle-rotation/) pattern for rotation.
- **Audit:** Declarative `audit "file"` in server config ([docs](https://openbao.org/docs/configuration/audit/)); HMAC’d request/response log.
- **Backup:** [Raft snapshot](https://jacar.es/en/how-to-install-openbao-with-docker/) (`bao operator raft snapshot save`); unseal key shards stored **offline** on Mac inside **age**-encrypted archive (see Mac copy below).

#### Self-hosted Infisical

- **License:** MIT core ([GitHub Infisical/infisical](https://github.com/Infisical/infisical)).
- **RAM:** Compose minimum **4 GB** total for app + PostgreSQL + Redis ([Docker Compose docs](https://infisical.com/docs/self-hosting/deployment-options/docker-compose)); small prod guidance **8 GB** for PostgreSQL alone ([hardware requirements](https://infisical.com/docs/self-hosting/configuration/requirements)). Independent install measured backend **~883 MiB** + PostgreSQL **~200 MiB** on 4 GB host ([ComputingForGeeks](https://computingforgeeks.com/install-infisical-secrets-manager/)).
- **Machine auth:** [Universal Auth](https://infisical.com/docs/documentation/platform/identities/universal-auth) — Client Secret TTL **0** = never expires; **Access Token Period** for renewable non-expiring tokens (“secret zero”); [PR #3029](https://github.com/Infisical/infisical/pull/3029) clarifies TTL `0` = non-expiring in backend.
- **Export / migrate:** `infisical export --format=json` per environment ([CLI export](https://github.com/Infisical/infisical/blob/main/docs/cli/commands/export.mdx)); full project structure import still a [feature request](https://github.com/Infisical/infisical/discussions/6308). API v3 secrets CRUD documented ([public API index](https://opendeep.wiki/Infisical/infisical/20-reference/public-api-index)).

#### SOPS + age

- **License:** SOPS ([getsops.io](https://getsops.io)); age ([FILO](https://age-encryption.org)).
- **RAM:** No daemon — negligible.
- **Ops pattern:** Encrypt `.env` / YAML in a **private** git repo or `cth-plugin`-adjacent secrets repo; decrypt at runtime to `/run` via systemd `ExecStartPre` ([DCHost walkthrough](https://www.dchost.com/blog/en/the-calm-way-to-secrets-on-a-vps-gitops-with-sops-age-systemd-magic-and-rotation-you-can-sleep-on/)); [age identity docs](https://getsops.io/docs/usage/identities/age/).
- **Gaps:** No first-class audit trail (git blame / PR history only); weak story for ad-hoc agent reads unless every consumer gets an age key; rotation = `sops updatekeys` + redeploy.

#### Passbolt CE

- **License:** AGPL / open core; **2 GB RAM** minimum ([requirements](https://www.passbolt.com/docs/hosting/requirements/)).
- **Machine use:** JWT/GPG-oriented human users; [action logs](https://www.passbolt.com/docs/admin/audit-log/) recorded in CE but rich **Activity** UI/API needs Pro/Cloud.
- **Fit:** Team password sharing more than high-volume machine `get` per cron job.

#### Vaultwarden + Bitwarden Secrets Manager / `bws`

- Vaultwarden: GPLv3-compatible **password manager** server — **not** Secrets Manager.
- [Vaultwarden maintainers](https://github.com/dani-garcia/vaultwarden/discussions/5702): SM is Bitwarden-licensed, **no** `bws` / machine-account API on Vaultwarden roadmap.
- **Bitwarden SM** cloud offers non-expiring machine tokens ([access tokens](https://bitwarden.com/help/access-tokens/)) and [`bws` CLI](https://bitwarden.com/help/secrets-manager-cli/) but **fails the self-host-on-VPS** requirement for the SM control plane (distinct from self-hosting **Passwords** only).

#### 1Password CLI (reference)

- **Pricing:** Business / hosted ([comparison](https://1password.dev/service-accounts)).
- **Machine auth:** [Service account tokens](https://www.1password.dev/service-accounts/get-started) with optional expiry; **not** zero budget; secrets live in 1Password cloud unless **Connect** server is operated (extra infra, not full SM self-host).

---

## Practitioner signals (2025–2026)

Verified threads only; skipped unauthenticated X API.

| Source | Takeaway | URL |
| --- | --- | --- |
| HN — OpenBao Namespaces (May 2025) | Teams migrating from Vault/HCP to **self-hosted OpenBao**; API compatibility with Vault tooling (ESO, cert-manager) emphasized | https://news.ycombinator.com/item?id=44132486 |
| HN — HCP Vault Secrets EOL (Jun 2025) | Commenters point to **OpenBao** as on-prem Vault fork | https://news.ycombinator.com/item?id=44328855 |
| HN — Vault CVEs (Aug 2025) | OpenBao maintainer notes CVE patching; reporter migrating **HCP Vault → self-hosted OpenBao** | https://news.ycombinator.com/item?id=44821434 |
| HN — SOPS + age (2025) | Recommended for static secrets / GitOps; debate on complexity vs `pass` | https://news.ycombinator.com/item?id=47355452 |
| HN — kiln vs SOPS (Jul 2025) | Git-native age workflows as **Infisical/Vault alternative** for offline deploys | https://news.ycombinator.com/item?id=44594367 |
| GitHub — Vaultwarden SM | **No** Secrets Manager in Vaultwarden | https://github.com/dani-garcia/vaultwarden/discussions/5702 |

---

## Target architecture (primary: OpenBao)

Mermaid uses high-contrast fills for slide/export readability.

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {
  'primaryColor': '#2D6A4F',
  'primaryTextColor': '#ffffff',
  'primaryBorderColor': '#1B4332',
  'secondaryColor': '#1B4332',
  'secondaryTextColor': '#ffffff',
  'tertiaryColor': '#95D5B2',
  'tertiaryTextColor': '#1B4332',
  'lineColor': '#1B4332',
  'textColor': '#1B4332',
  'mainBkg': '#f8faf9'
}}}%%
flowchart TB
  subgraph mac["Gideon MacBook Air (offline bundle)"]
    ageMac["age-encrypted backup volume\n- Raft snapshots\n- Unseal key shards\n- Break-glass export manifest\n(names only, no values)"]
  end

  subgraph tailscale["Tailscale mesh (100.x)"]
    subgraph vps["opencode-vps"]
      caddy["Caddy / reverse proxy\nTLS + ACL"]
      bao["OpenBao container\nRaft storage · KV v2\naudit → file"]
      agent["OpenBao Agent\nAppRole login · template\noptional per service"]
      jobs["systemd timers / cron\nrestic → B2 · n8n · bots"]
      docker["Other Docker stacks"]
    end
    hands["Cloud Hands / Grok Bot\nbao CLI or HTTP API"]
  end

  infisicalCloud[("Infisical Cloud\n(cth-agents)\nlegacy until cutover")]

  hands -->|"Tailscale HTTPS"| caddy
  jobs -->|"localhost / docker network"| agent
  agent --> bao
  caddy --> bao
  bao -->|"audit file"| vps
  bao -->|"scheduled raft snapshot"| ageMac
  infisicalCloud -.->|"one-time export\nPhase 0–1"| bao
  jobs -->|"RESTIC_* after pilot"| agent
```

**Exposure:** Bind OpenBao listener to **Tailscale IP** or **loopback + Caddy** on tailnet only; no public `0.0.0.0:8200` on WAN. Aligns with existing Tailscale posture on opencode-vps.

**Mac local copy:** Nightly or post-change workflow: `raft snapshot` + audit log segment + **age**-encrypt to an external drive or Obsidian-adjacent **encrypted** sparsebundle using a key held only on Mac + offline recovery shard — **never** commit ciphertext to public `cth-plugin`.

---

## Phased migration plan

### Phase 0 — Stopgap (tonight)

See [Immediate stopgap](#immediate-stopgap-tonights-backup) below.

### Phase 1 — Pilot: restic → B2 job only

1. **Inventory** secret names/paths for the backup script only (`B2_ACCOUNT_ID`, `B2_ACCOUNT_KEY`, `RESTIC_PASSWORD`, Infisical auth material — names only).
2. **Deploy OpenBao** on opencode-vps (single-node Raft, pinned image tag, **512 MiB** memory limit, data volume on `/mnt/data` if root disk tight).
3. **Initialize** with **5-of-3 or 3-of-5 Shamir** unseal keys; store shards in **two** offline locations (Mac age bundle + second holder).
4. Enable **KV v2** mount (e.g. `cth/`); write pilot secrets; AppRole `restic-read` with `secret_id_ttl=0`, IP-bound `secret_id_bound_cidrs` to VPS tailnet IP.
5. **Parallel read:** Cron still uses Infisical; add shadow step that reads same keys from OpenBao in dry-run (compare exit codes, not logged values).
6. **Cutover:** Update restic unit to `bao kv get` or Agent-rendered `/run/restic.env` (mode `0700`); keep Infisical path commented for rollback.

### Phase 2 — VPS systemd & Docker consumers

- Migrate high-churn machine identities (n8n credentials, Doctor_Bot, backup-adjacent jobs) namespace-by-namespace.
- Introduce **OpenBao Agent** sidecars or `ExecStartPre` templates for compose stacks.
- Document **key names only** in tickets/PRs per harness secrets gate.

### Phase 3 — Cloud Hands & Grok Bot

- Tailscale-accessible `bao` alias or thin HTTP wrapper; tokens via AppRole with policy per desk.
- Update [`skills/infisical/SKILL.md`](../../../skills/infisical/SKILL.md) only after Gideon locks new SoT (out of scope for this memo).

### Phase 4 — Decommission Infisical Cloud

- Final `infisical export --format=json` per environment; verify row counts vs OpenBao KV listings (metadata only).
- Revoke cloud machine identities; archive encrypted export on Mac; retain read-only org access 30 days if budget allows (free tier).

**If primary fails (fallback path):** Run **self-hosted Infisical** on same VPS with Universal Auth TTL `0` / Access Token Period configured **before** cutover; import via `infisical export` → API batch create; accept RAM cost or move PostgreSQL to `/mnt/data` and cap audit retention to control disk (87% root).

---

## Rollback plan

| Stage | Rollback action |
| --- | --- |
| During Phase 1 pilot | Re-point restic unit to Infisical CLI + refreshed Universal Auth session; disable OpenBao Agent sidecar |
| After Phase 2 partial | Per-service toggle in systemd drop-in: `EnvironmentFile=/run/infisical-cache.env` regenerated from Infisical Cloud |
| OpenBao unavailable (sealed) | Unseal with quorum shards; if Raft corrupt, restore **last age bundle snapshot** to new container; never delete Infisical Cloud until Phase 4 sign-off |
| Bad migration write | KV v2 versioning allows undelete; restore Raft snapshot from Mac if mount metadata corrupted |

**Lockout controls:** Maintain **two** independent break-glass paths for 90 days: (1) Infisical Cloud human login, (2) OpenBao root token in age bundle on Mac — use only with HITL.

---

## Immediate stopgap (tonight's backup)

**Problem:** Expired **machine token** in the VPS env file used by `infisical secrets get` — not necessarily expired **Universal Auth client secret**.

**Preferred (no new stack):** On opencode-vps, using existing Infisical **machine identity** credentials stored outside the expired token file (Client ID + Client Secret — **rotated in Infisical UI if unknown**):

1. Human with Infisical Cloud access: confirm machine identity for restic still has role to read `B2_ACCOUNT_ID`, `B2_ACCOUNT_KEY`, `RESTIC_PASSWORD` in project `cth-agents`.
2. Set Universal Auth **Access Token TTL / Max TTL** to support renewal, or enable **Access Token Period** for renewable tokens ([Universal Auth docs](https://infisical.com/docs/documentation/platform/identities/universal-auth)).
3. On VPS, refresh session **without** committing tokens to git:
   - `infisical login --method=universal-auth --client-id=… --client-secret=… --plain --silent` → update the **runtime-only** env file consumed by cron (same path as today).
4. Run the backup script **manually once**; confirm B2 snapshot ID in logs (not secret values).

**Break-glass (if Universal Auth unavailable tonight):** Root-only file on VPS (mode `0600`) listing **only** the three restic-related variable **names**, values pasted once from Infisical UI; point tonight's cron `EnvironmentFile=` at it; **delete values** after OpenBao pilot loads KV — document in Engine Room journal, not in this repo.

**Prevent repeat:** Add credential-expiry alert in Infisical for the machine identity ([machine identity alerts](https://infisical.com/docs/documentation/platform/identities/machine-identities)); calendar reminder 7 days before any non-zero TTL; long-term fix is Phase 1 OpenBao AppRole with `secret_id_ttl=0` + Agent auto-login.

---

## Primary recommendation (detail)

**OpenBao** is the best fit for CleantechHUB's **zero-budget, memory-pressured, automation-heavy** profile: a single container with **tens of MiB** steady RAM versus **multiple GB** for self-hosted Infisical, while still providing enterprise-style **audit**, **namespaced policies**, and a **stable HTTP API** that Vault-skilled tooling and agents already understand. Machine authentication via **AppRole** with a non-expiring `secret_id` (stored root-only on VPS) plus short-lived renewable tokens matches how restic, systemd, and future Cloud Hands jobs behave — login, fetch, exit — without embedding long-lived API tokens that silently expire in flat env files. **Raft snapshots** and age-encrypted copies on the Mac Air give a defensible backup/restore story that does not depend on Infisical Cloud remaining available during incident response. The main cost is operational: **unseal quorum**, declarative audit config, and careful migration from `cth-agents` via export scripts — acceptable for Infrastructure Desk ownership on opencode-vps.

**Fallback:** **Self-hosted Infisical** if the team optimizes for **migration speed** and **identical CLI** over RAM; configure Universal Auth so token expiry cannot break cron again.

---

## References

- OpenBao: https://openbao.org/docs/
- Infisical self-hosting: https://infisical.com/docs/self-hosting/deployment-options/docker-compose
- Infisical Universal Auth: https://infisical.com/docs/documentation/platform/identities/universal-auth
- SOPS age: https://getsops.io/docs/usage/identities/age/
- Passbolt requirements: https://www.passbolt.com/docs/hosting/requirements/
- Bitwarden `bws` CLI: https://bitwarden.com/help/secrets-manager-cli/
- CTH Infisical pointer: [`skills/infisical/SKILL.md`](../../../skills/infisical/SKILL.md)

---

*Tier 0 — no Understanding Lab CTA. Awaiting Gideon's approval before any implementation or public comms.*