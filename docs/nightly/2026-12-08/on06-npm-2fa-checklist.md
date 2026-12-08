# ON-06 · Enable 2FA on npm account `cleantechhub`

**Audience:** Gideon (on his own device)  
**Account:** npm user `cleantechhub`  
**Notion:** P2c-3  
**Lane:** NL-B ON-06 · Control Tower · Infra (MAKER checklist only — no login, no account changes by agents)  
**Sources:** Official npm documentation at [docs.npmjs.com](https://docs.npmjs.com) (citations below). CTH recovery storage is **inference** from CleantechHUB practice (password vault), not from npm.

---

## What you are doing

Enable two-factor authentication (2FA) on the CleantechHUB npm account, save recovery codes in the team password vault, and confirm CI/automation still works with granular access tokens (and trusted publishing, if used).

npm requires either **2FA on the account** or a **granular access token with Bypass 2FA** for publishing. **source:** [About two-factor authentication](https://docs.npmjs.com/about-two-factor-authentication)

---

## Prerequisites (before you sign in)

| Step | Action | Source |
|------|--------|--------|
| 1 | Use a **trusted personal device** and browser you control (this checklist assumes you perform all steps locally). | **inference** (operational; not from npm) |
| 2 | Update the npm CLI to **5.5.1 or higher** (newer recommended). **source:** [Configuring two-factor authentication — Prerequisites](https://docs.npmjs.com/configuring-two-factor-authentication#prerequisites) |
| 3 | If you plan to use a **security key** (WebAuthn): use a **modern browser that supports WebAuthn** (Touch ID, Face ID, Windows Hello, or a hardware key such as YubiKey). **source:** [Configuring two-factor authentication — Prerequisites](https://docs.npmjs.com/configuring-two-factor-authentication#prerequisites), [About two-factor authentication](https://docs.npmjs.com/about-two-factor-authentication) |
| 4 | If you plan to use an **authenticator app**: install a TOTP app on your phone before starting (npm docs refer to “authenticator app”, “mobile authenticator”, and TOTP at login). **source:** [Accessing npm using two-factor authentication](https://docs.npmjs.com/accessing-npm-using-2fa) |
| 5 | Know which **2FA mode** you want (next section). You can align CLI behavior later with `npm profile enable-2fa`. **source:** [npm-profile](https://docs.npmjs.com/cli/v11/commands/npm-profile) |

---

## Choose 2FA mode: `auth-and-writes` vs `auth-only`

npm supports two modes. **source:** [About two-factor authentication — Two-factor authentication on npm](https://docs.npmjs.com/about-two-factor-authentication#two-factor-authentication-on-npm)

| Mode | When npm asks for a second factor | Typical CleantechHUB fit |
|------|-----------------------------------|---------------------------|
| **`auth-and-writes`** (default) | Authorization actions **and** write actions (publish, deprecate, change access, create/revoke tokens, etc.) | **Recommended** if this account publishes or changes packages. **inference** |
| **`auth-only`** | Only authorization actions (login, profile changes, enable/disable 2FA modes, create/revoke tokens) — **not** publish/unpublish/deprecate/access changes listed under auth-and-writes | Use only if you understand publish/write actions will **not** require 2FA the same way. **source:** compare action tables in [About two-factor authentication](https://docs.npmjs.com/about-two-factor-authentication#authorization-and-writes) and [authorization only](https://docs.npmjs.com/about-two-factor-authentication#authorization-only) |

**CLI equivalents (after 2FA is enabled):**

- `npm profile enable-2fa auth-and-writes` — **source:** [npm-profile](https://docs.npmjs.com/cli/v11/commands/npm-profile), [Configuring two-factor authentication — Enabling 2FA from the command line](https://docs.npmjs.com/configuring-two-factor-authentication#enabling-2fa-from-the-command-line)
- `npm profile enable-2fa auth-only` — same sources

Default for `npm profile enable-2fa` is **`auth-and-writes`**. **source:** [npm-profile](https://docs.npmjs.com/cli/v11/commands/npm-profile)

---

## Choose second factor: security key vs authenticator app

| Option | npm guidance | Setup path in this checklist |
|--------|--------------|------------------------------|
| **Security key** (WebAuthn / biometrics / hardware key) | Recommended for web setup; required for **configuring** security-key from CLI limitations (“can only be configured from the web”). **source:** [Configuring two-factor authentication](https://docs.npmjs.com/configuring-two-factor-authentication#configuring-2fa-from-the-website), [About two-factor authentication](https://docs.npmjs.com/about-two-factor-authentication) | **Path A** (steps marked **A**) |
| **Authenticator app** (TOTP / “mobile authenticator”) | Select on the **2FA method** page; CLI login accepts “OTP from your authenticator app” and TOTP prompts with `--auth-type=web`. **source:** [Configuring two-factor authentication — Enabling 2FA](https://docs.npmjs.com/configuring-two-factor-authentication#enabling-2fa) step 5, [Accessing npm using two-factor authentication](https://docs.npmjs.com/accessing-npm-using-2fa) | **Path B** (steps marked **B**) |

npm’s written setup steps after method selection are **detailed for security keys**; for authenticator apps, docs name the method on the selection screen and describe **using** TOTP at login, not a separate numbered enroll flow. **source:** [Configuring two-factor authentication](https://docs.npmjs.com/configuring-two-factor-authentication), [Accessing npm using two-factor authentication](https://docs.npmjs.com/accessing-npm-using-2fa)

---

## Checklist — enable 2FA on the website (recommended path)

Perform these steps signed in as **`cleantechhub`** on [npmjs.com](https://www.npmjs.com).

| # | Step | Source |
|---|------|--------|
| 1 | Open the npm **Sign In** page, enter account details, and sign in. | [Configuring two-factor authentication — Enabling 2FA](https://docs.npmjs.com/configuring-two-factor-authentication#enabling-2fa) |
| 2 | Click your **profile picture** (upper right) → **Account**. | Same |
| 3 | Under **Two-Factor Authentication**, click **Enable 2FA**. | Same |
| 4 | Enter your **current account password** → **Confirm password to continue**. | Same |
| 5 | On the **2FA method** page, select the method to enable → **Continue**. | Same (see **Path A** or **Path B** below) |
| **A6** | *(Security key only)* Provide a name → **Add security key** → follow browser steps to register the key. | [Configuring two-factor authentication — Enabling 2FA](https://docs.npmjs.com/configuring-two-factor-authentication#enabling-2fa) step 6 |
| **B6** | *(Authenticator app only)* After **Continue**, complete the **browser enrollment steps** npm shows for the authenticator method until you reach the **recovery code** screen (npm docs do not list separate sub-steps for this branch). | **inference** from steps 5 and 7 in [Configuring two-factor authentication](https://docs.npmjs.com/configuring-two-factor-authentication#enabling-2fa); usage: [Accessing npm using two-factor authentication](https://docs.npmjs.com/accessing-npm-using-2fa) |
| 7 | On the **recovery code** page, copy recovery codes to a safe location **that is not your second-factor device**. npm recommends a password manager. | [Configuring two-factor authentication — Enabling 2FA](https://docs.npmjs.com/configuring-two-factor-authentication#enabling-2fa) |
| 8 | **CTH:** Store the recovery codes in the **team password vault** (dedicated secure note for npm `cleantechhub` recovery codes). Do not store them only on the 2FA phone. | **inference** (CleantechHUB practice) |
| 9 | Read npm’s warning: using a recovery code to log in starts a **72-hour security hold** (no publish, no new access tokens, no account settings changes during the hold). | [Configuring two-factor authentication — Enabling 2FA](https://docs.npmjs.com/configuring-two-factor-authentication#enabling-2fa), [Recovering your 2FA-enabled account](https://docs.npmjs.com/recovering-your-2fa-enabled-account) |
| 10 | After confirming codes are saved, click **Go back to settings**. | [Configuring two-factor authentication — Enabling 2FA](https://docs.npmjs.com/configuring-two-factor-authentication#enabling-2fa) |

### Optional — align 2FA mode from the CLI

Only if you need to switch between **`auth-and-writes`** and **`auth-only`** after enrollment:

| # | Step | Source |
|---|------|--------|
| 11 | On your machine, run `npm login` if not already logged in to the registry. | [Configuring two-factor authentication — Enabling 2FA from the command line](https://docs.npmjs.com/configuring-two-factor-authentication#enabling-2fa-from-the-command-line) |
| 12 | Run `npm profile enable-2fa auth-and-writes` **or** `npm profile enable-2fa auth-only`. Complete password / 2FA prompts. | [npm-profile](https://docs.npmjs.com/cli/v11/commands/npm-profile), [Configuring two-factor authentication](https://docs.npmjs.com/configuring-two-factor-authentication#enabling-2fa-from-the-command-line) |
| 13 | Verify mode: `npm profile get` and check the `two-factor auth` field. | [npm-profile](https://docs.npmjs.com/cli/v11/commands/npm-profile), [Managing your profile settings](https://docs.npmjs.com/managing-your-profile-settings#viewing-user-account-profile-settings-from-the-command-line) |

**Note:** Security-key registration remains **web-only** even if you adjust mode from the CLI. **source:** [Configuring two-factor authentication — Enabling 2FA from the command line](https://docs.npmjs.com/configuring-two-factor-authentication#enabling-2fa-from-the-command-line)

### Optional — secondary recovery (GitHub link)

| # | Step | Source |
|---|------|--------|
| 14 | Account → under **Linked Accounts & Recovery Option** → **Link with GitHub** → authorize. | [Configuring two-factor authentication — Configuring account recovery options](https://docs.npmjs.com/configuring-two-factor-authentication#configuring-account-recovery-options), [Managing your profile settings — Linking your npm and GitHub accounts](https://docs.npmjs.com/managing-your-profile-settings#linking-your-npm-and-github-accounts) |

---

## Recovery codes — ongoing handling

| # | Step | Source |
|---|------|--------|
| 15 | Treat recovery codes as **single-use**; regenerating invalidates all prior codes. | [Recovering your 2FA-enabled account — Viewing and regenerating recovery code](https://docs.npmjs.com/recovering-your-2fa-enabled-account#viewing-and-regenerating-recovery-code) |
| 16 | To view or rotate: **Account** → **Modify 2FA** → **Manage Recovery Codes** → **Regenerate Code** if needed. | Same |
| 17 | After any regeneration, update the copy in the **password vault**. | **inference** (CleantechHUB practice) |
| 18 | If both device and codes are lost, use npm account recovery (support ticket flow). | [Recovering your 2FA-enabled account — Misplaced recovery codes](https://docs.npmjs.com/recovering-your-2fa-enabled-account#misplaced-recovery-codes) |

---

## CI, automation, and granular access tokens (after 2FA is on)

Enabling account 2FA does **not** automatically break automation if tokens are configured correctly. **source:** [About access tokens](https://docs.npmjs.com/about-access-tokens), [About two-factor authentication](https://docs.npmjs.com/about-two-factor-authentication)

### Understand token behavior

| Topic | What npm docs say | Source |
|-------|-------------------|--------|
| Token type | As of November 2025, only **granular access tokens** are supported (legacy tokens removed). | [About access tokens](https://docs.npmjs.com/about-access-tokens) |
| **Bypass 2FA** | Optional at token creation; default **unchecked (false)**. When **true**, token can bypass 2FA for **publishing** even if account/package 2FA is on. Do not enable bypass if package/org requires fully enforced 2FA. | [Creating and viewing access tokens](https://docs.npmjs.com/creating-and-viewing-access-tokens), [About access tokens — About granular access tokens](https://docs.npmjs.com/about-access-tokens#about-granular-access-tokens) |
| **August 2026** | Bypass-2FA tokens **cannot** perform account-identity/governance actions (email/password, 2FA changes, token management, maintainer changes, org governance). Those need **interactive 2FA**. | [About access tokens — Account-identity actions](https://docs.npmjs.com/about-access-tokens#account-identity-actions-require-an-interactive-2fa-challenge) |
| **Package setting** | **Require two-factor authentication and disallow tokens** blocks granular tokens **regardless** of Bypass 2FA. | [Requiring 2FA for package publishing and settings modification](https://docs.npmjs.com/requiring-2fa-for-package-publishing-and-settings-modification) |
| **Trusted publishing** | OIDC-based publishing does **not** use long-lived npm tokens; “disallow tokens” affects traditional tokens, not trusted publishers. | [Trusted publishing for npm packages](https://docs.npmjs.com/trusted-publishers), [Requiring 2FA for package publishing](https://docs.npmjs.com/requiring-2fa-for-package-publishing-and-settings-modification) |
| **Stage-only tokens** | Safer automation path: CI stages with `npm stage publish`; a maintainer with 2FA approves. | [About access tokens — About stage-only tokens](https://docs.npmjs.com/about-access-tokens#about-stage-only-tokens) |

### Checklist — review automation after 2FA

| # | Step | Source |
|---|------|--------|
| 19 | On npmjs.com: profile picture → **Access Tokens**. List all tokens for `cleantechhub`. | [Creating and viewing access tokens — Viewing tokens on the website](https://docs.npmjs.com/creating-and-viewing-access-tokens#viewing-tokens-on-the-website) |
| 20 | For **each** automation/CI token, record (in your vault or internal runbook, not in this repo): name, scopes/packages, expiry, **Bypass two-factor authentication** yes/no, publish vs stage-only permission. | [Creating and viewing access tokens](https://docs.npmjs.com/creating-and-viewing-access-tokens), [About access tokens](https://docs.npmjs.com/about-access-tokens) |
| 21 | CLI alternative: `npm token list` (abbreviated tokens only). Use `--json` if you need token IDs for revocation. | [npm-token](https://docs.npmjs.com/cli/v11/commands/npm-token), [Creating and viewing access tokens — Viewing tokens on the CLI](https://docs.npmjs.com/creating-and-viewing-access-tokens#viewing-tokens-on-the-cli) |
| 22 | For each **publish** workflow: confirm whether it uses **trusted publishing** (OIDC), a **granular token with Bypass 2FA**, **stage-only + manual approve**, or **interactive publish** with 2FA. | [Requiring 2FA for package publishing](https://docs.npmjs.com/requiring-2fa-for-package-publishing-and-settings-modification), [Trusted publishing](https://docs.npmjs.com/trusted-publishers), [About access tokens](https://docs.npmjs.com/about-access-tokens) |
| 23 | If a workflow used a token **without** Bypass 2FA and relied on password/basic auth: create or update a **granular token** on the website (CLI cannot create granular tokens per current docs) with correct permissions. **source:** [Creating and viewing access tokens — Creating tokens with the CLI](https://docs.npmjs.com/creating-and-viewing-access-tokens#creating-tokens-with-the-cli) |
| 24 | Trigger a **non-production test** of each pipeline (dry-run install/publish or staging workflow). Confirm success before the next production release. | **inference** (verification practice; validate against your CI logs) |
| 25 | For packages you harden: review **Settings → Publishing access** (2FA + token policy). | [Requiring 2FA for package publishing — Configuring two-factor authentication on package settings](https://docs.npmjs.com/requiring-2fa-for-package-publishing-and-settings-modification#configuring-two-factor-authentication-on-package-settings) |
| 26 | Revoke unused publish tokens after migrating to trusted publishing or stage-only. | [Trusted publishing — Migration tip](https://docs.npmjs.com/trusted-publishers#migration-tip), [npm-token — Revoking tokens](https://docs.npmjs.com/cli/v11/commands/npm-token) |

**CLI note:** `npm token create` supports `--bypass-2fa` for granular tokens when created via CLI; npm docs still direct granular token creation to the **website** for full options. **source:** [npm-token — bypass-2fa](https://docs.npmjs.com/cli/v11/commands/npm-token), [Creating and viewing access tokens](https://docs.npmjs.com/creating-and-viewing-access-tokens)

---

## After enabling — verification list

Short pass/fail checks immediately after setup:

| # | Check | Pass criteria | Source |
|---|--------|---------------|--------|
| V1 | Account 2FA status | **Account** settings show 2FA **enabled** (or `npm profile get` shows `two-factor auth: auth-and-writes` or `auth-only`). | [Managing your profile settings](https://docs.npmjs.com/managing-your-profile-settings), [npm-profile](https://docs.npmjs.com/cli/v11/commands/npm-profile) |
| V2 | Web login + 2FA | Sign out and sign in again; complete security-key or TOTP challenge. | [Accessing npm using two-factor authentication](https://docs.npmjs.com/accessing-npm-using-2fa) |
| V3 | CLI login | `npm login` or `npm login --auth-type=web` completes with 2FA (OTP or browser/WebAuthn flow). | [Accessing npm using two-factor authentication](https://docs.npmjs.com/accessing-npm-using-2fa) |
| V4 | Recovery codes vaulted | Recovery codes exist in the **password vault** and match the latest set on npm (or note regeneration date). | **inference** (CTH) + [Configuring two-factor authentication](https://docs.npmjs.com/configuring-two-factor-authentication#enabling-2fa) |
| V5 | Automation inventory | Every CI token documented; Bypass 2FA and permissions match intended workflow. | [About access tokens](https://docs.npmjs.com/about-access-tokens), [Creating and viewing access tokens](https://docs.npmjs.com/creating-and-viewing-access-tokens) |
| V6 | CI smoke test | At least one automated job that installs/publishes against npm still succeeds. | **inference** (operational) |
| V7 | Package policy | Publishing access settings match your security target (default vs disallow tokens). | [Requiring 2FA for package publishing](https://docs.npmjs.com/requiring-2fa-for-package-publishing-and-settings-modification) |

---

## Open questions for Gideon (17:00 walkthrough)

Answer on the walkthrough, not required to finish tonight’s doc.

1. **2FA mode:** Confirm **`auth-and-writes`** for `cleantechhub`, or document why **`auth-only`** is intentional. **source context:** [About two-factor authentication](https://docs.npmjs.com/about-two-factor-authentication)
2. **Second factor:** **Security key** (which device/key?) vs **authenticator app** (which app?) — affects CLI login flow. **[POR CONFIRMAR]**
3. **GitHub link:** Link npm to GitHub for recovery now, or skip? **source:** [Configuring account recovery options](https://docs.npmjs.com/configuring-two-factor-authentication#configuring-account-recovery-options)
4. **Publish model per package:** Default 2FA + bypass token, **disallow tokens**, **trusted publishing**, or **stage-only** CI? List affected package names. **[POR CONFIRMAR]** **source:** [Requiring 2FA](https://docs.npmjs.com/requiring-2fa-for-package-publishing-and-settings-modification), [Trusted publishing](https://docs.npmjs.com/trusted-publishers)
5. **Token inventory:** Which granular tokens and GitHub/GitLab secrets must stay after 2FA? Any token to rotate/revoke tonight? **[POR CONFIRMAR]**
6. **Org enforcement:** Is `cleantechhub` in an npm org that **enforces** 2FA (would block disabling 2FA later)? **source:** [Configuring two-factor authentication — Disabling 2FA](https://docs.npmjs.com/configuring-two-factor-authentication#disabling-2fa) **[POR CONFIRMAR]**

---

## Document index (npm sources used)

- [About two-factor authentication](https://docs.npmjs.com/about-two-factor-authentication)
- [Configuring two-factor authentication](https://docs.npmjs.com/configuring-two-factor-authentication)
- [Accessing npm using two-factor authentication](https://docs.npmjs.com/accessing-npm-using-2fa)
- [Recovering your 2FA-enabled account](https://docs.npmjs.com/recovering-your-2fa-enabled-account)
- [Managing your profile settings](https://docs.npmjs.com/managing-your-profile-settings)
- [About access tokens](https://docs.npmjs.com/about-access-tokens)
- [Creating and viewing access tokens](https://docs.npmjs.com/creating-and-viewing-access-tokens)
- [Requiring 2FA for package publishing and settings modification](https://docs.npmjs.com/requiring-2fa-for-package-publishing-and-settings-modification)
- [Trusted publishing for npm packages](https://docs.npmjs.com/trusted-publishers)
- [npm-profile (CLI)](https://docs.npmjs.com/cli/v11/commands/npm-profile)
- [npm-token (CLI)](https://docs.npmjs.com/cli/v11/commands/npm-token)