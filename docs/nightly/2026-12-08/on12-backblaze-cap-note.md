# ON-12 · Backblaze B2 daily cap at 100% (Notion P2c-4)

**Lane:** NL-B ON-12 · Engine Room · Workbench `85949e8a`  
**Language:** English  
**Account access:** None for this agent. All live usage values are **[POR CONFIRMAR]** until Gideon reads **B2 Cloud Storage → Caps & Alerts** at walkthrough.

---

## 1. What B2 daily data caps are

A **data cap** is a **daily dollar limit** on how much your account can **spend** in specific usage categories. Caps are meant to **limit charges** from storage, downloads, and API transaction usage—not to meter raw bytes or call counts directly in the UI. **source:** [Understand Backblaze B2 Data Caps and Alerts](https://www.backblaze.com/docs/cloud-storage-data-caps-and-alerts)

### Cap categories (Caps & Alerts page)

The Backblaze Help article lists **four** categories you can cap in the web console:

| # | Category | What it limits (concept) | Free tier before paid usage (same article) |
|---|----------|--------------------------|------------------------------------------|
| 1 | **Daily Storage Caps** | Daily **storage charges** (paid storage above free allowance) | First **10 GB** stored per day not charged for storage **source:** [How to use B2 data caps & alerts](https://help.backblaze.com/hc/en-us/articles/217931138-How-to-use-B2-data-caps-alerts) |
| 2 | **Daily Download Bandwidth Caps** | Daily **download** charges | **1 GB** downloads free per day **source:** same Help article |
| 3 | **Daily Class B Transaction Caps** | Daily spend on **Class B** API calls (downloads / reads) | **2,500** Class B calls free per day **source:** same Help article; pricing detail **source:** [Understanding B2 Pricing Structure](https://help.backblaze.com/hc/en-us/articles/217667478-Understanding-B2-Pricing-Structure) |
| 4 | **Daily Class C Transaction Caps** | Daily spend on **Class C** API calls (listings, bucket/key management) | **2,500** Class C calls free per day **source:** same Help article |

**Class A** transactions (uploads / writes) are **free** at the transaction level. **source:** [How to use B2 data caps & alerts](https://help.backblaze.com/hc/en-us/articles/217931138-How-to-use-B2-data-caps-alerts)

**Note:** The newer product doc also states caps can be set for **storage** and for **Class A, B, and C** transactions, and that **Class D** (e.g. Event Notifications outbound) **cannot** be capped. **source:** [Understand Backblaze B2 Data Caps and Alerts](https://www.backblaze.com/docs/cloud-storage-data-caps-and-alerts). If the live **Caps & Alerts** UI shows only the four Help categories, treat the Help list as the UI source of truth and confirm Class A caps in-console. **[POR CONFIRMAR]**

### Reset time

Daily usage counters **reset at 12:00 AM GMT** (Help: “12AM GMT”; docs: “12:00 AM GMT”). **source:** [How to use B2 data caps & alerts](https://help.backblaze.com/hc/en-us/articles/217931138-How-to-use-B2-data-caps-alerts), [Understand Backblaze B2 Data Caps and Alerts](https://www.backblaze.com/docs/cloud-storage-data-caps-and-alerts)

### What “cap” means in dollars

When editing caps, you enter the **maximum dollars per day** you want to spend in each category (after free tiers). **source:** [How to Create and Manage Caps and Alerts](https://www.backblaze.com/docs/cloud-storage-create-and-manage-caps-and-alerts)

Pricing for downloads and excess transactions: **source:** [Understanding B2 Pricing Structure](https://help.backblaze.com/hc/en-us/articles/217667478-Understanding-B2-Pricing-Structure) and [Pricing Organized by API Calls](https://www.backblaze.com/cloud-storage/transaction-pricing).

---

## 2. What happens at 75% and 100%

| Threshold | Behavior documented by Backblaze |
|-----------|----------------------------------|
| **75%** of a set cap | **Alerts** fire (if configured). **source:** [Understand Backblaze B2 Data Caps and Alerts](https://www.backblaze.com/docs/cloud-storage-data-caps-and-alerts) |
| **100%** of a set cap | **Alerts** fire; **API access can be blocked** with **403 Forbidden** and code **`cap_exceeded`** (integrations should stop and tell the user to review B2 Caps). **source:** [Integration Checklist](https://www.backblaze.com/docs/cloud-storage-integration-checklist) |
| **100%** (alternate API wording) | **`transaction_cap_exceeded`** on `b2_authorize_account` for some accounts; message points to **Caps & Alerts** in the sidebar. **source:** [b2_authorize_account](https://www.backblaze.com/apidocs/b2-authorize-account) |

Error handling summary for **403**: “You have reached a storage cap limit, or account access may be impacted in some other way.” **source:** [Understanding Backblaze B2 Native API Error Handling and Status Codes](https://www.backblaze.com/docs/cloud-storage-native-api-error-handling-and-status-codes)

**inference:** A repeat “100% cap” alert on P2c-4 likely means **one category** hit its **daily dollar cap**, which may surface as **failed backups/sync** (403 / cap errors) until the cap is raised or UTC midnight reset—confirm which category on **Caps & Alerts**.

If **no caps** are configured, usage and charges can be **unlimited**. **source:** [Understand Backblaze B2 Data Caps and Alerts](https://www.backblaze.com/docs/cloud-storage-data-caps-and-alerts)

---

## 3. View usage and raise a cap (Backblaze web console)

### 3A. Open Caps & Alerts (caps, alert settings, and in-console usage view)

Gideon: read **current usage vs cap** from this page for the table in §5.

1. Sign in at [https://secure.backblaze.com/user_signin.htm](https://secure.backblaze.com/user_signin.htm). **source:** [Transaction History and Invoices](https://help.backblaze.com/hc/en-us/articles/217665708-Transaction-History-and-Invoices)
2. Under **B2 Cloud Storage**, click **Caps & Alerts**. **source:** [How to use B2 data caps & alerts](https://help.backblaze.com/hc/en-us/articles/217931138-How-to-use-B2-data-caps-alerts), [How to Create and Manage Caps and Alerts](https://www.backblaze.com/docs/cloud-storage-create-and-manage-caps-and-alerts)
3. Review each category’s **configured cap**, **spend/limit indicators**, and any **75% / 100%** alert state shown on that page. **[POR CONFIRMAR:** exact column labels on the live page]

If **B2 Cloud Storage** is missing in the sidebar: **Account → My Settings → Enable Products**, enable **B2 Cloud Storage**. **source:** [How to use B2 data caps & alerts](https://help.backblaze.com/hc/en-us/articles/217931138-How-to-use-B2-data-caps-alerts)

### 3B. Raise (or remove) a daily cap

1. On **Caps & Alerts**, click **Edit Caps**. **source:** [How to Create and Manage Caps and Alerts](https://www.backblaze.com/docs/cloud-storage-create-and-manage-caps-and-alerts)
2. For the category that hit 100%, clear **No Cap** and enter a higher **maximum dollars per day**, **or** select **No Cap** only if you accept unlimited daily spend in that category. **source:** same page
3. Click **Update Caps**.
4. Wait up to **10 minutes** for changes to apply. **source:** same page

### 3C. Configure cap alerts (email / SMS)

1. On **Caps & Alerts**, for each category, click **(Edit)** next to alerts.
2. Set alert amounts; Backblaze sends alerts at **75%** and **100%** of the cap. **source:** [How to Create and Manage Caps and Alerts](https://www.backblaze.com/docs/cloud-storage-create-and-manage-caps-and-alerts)
3. Enable **email** and/or **text** on the Caps & Alerts page. **source:** [How to use B2 data caps & alerts](https://help.backblaze.com/hc/en-us/articles/217931138-How-to-use-B2-data-caps-alerts)
4. Click **Update Alert**.

### 3D. Optional: monthly B2 billing breakdown (not per-category daily cap %)

For **historical / monthly** charges (not the same as today’s cap meter):

1. **Account → Billing**.
2. Open the **B2 Cloud Storage** tab.
3. Expand a billing period for a charge breakdown. **source:** [Understanding the B2 Billing Page](https://help.backblaze.com/hc/en-us/articles/218514337-Understanding-the-B2-Billing-Page), [Transaction History and Invoices](https://help.backblaze.com/hc/en-us/articles/217665708-Transaction-History-and-Invoices)

Daily detailed CSV usage (if enabled on the account): **Usage Reports** docs. **source:** [Usage Reports for Partner API Accounts and Groups](https://www.backblaze.com/docs/cloud-storage-use-partner-api-reports)

---

## 4. Likely causes to check after a 100% cap alert

Use **Caps & Alerts** to see **which category** reached 100% first, then investigate matching workloads.

| If this cap tripped | Check these causes | Basis |
|---------------------|-------------------|--------|
| **Download bandwidth** | Backup **restore**, **verify**, or **re-sync** re-downloading large objects; CDN or public bucket hotlinking; rclone/restic **check** passing full dataset | **inference** from Class B + download pricing **source:** [Pricing Organized by API Calls](https://www.backblaze.com/cloud-storage/transaction-pricing); CTH context: restic → B2 failures noted in `docs/ai-apps/securecheck/` (internal, not Backblaze) |
| **Class B transactions** | High **GetObject** / `b2_download_file_*` volume; many small files; parallel download threads | **source:** Class B list in [Pricing Organized by API Calls](https://www.backblaze.com/cloud-storage/transaction-pricing); multithread downloads **source:** [Integration Checklist](https://www.backblaze.com/docs/cloud-storage-integration-checklist) |
| **Class C transactions** | Aggressive **list** polling (`b2_list_file_names`, `ListObjectsV2`); sync tools scanning buckets every few minutes; mis-tuned **cron** | **source:** Class C list in [Pricing Organized by API Calls](https://www.backblaze.com/cloud-storage/transaction-pricing); background sync timing **source:** [Integration Checklist](https://www.backblaze.com/docs/cloud-storage-integration-checklist) |
| **Storage** | Retention of **non-current file versions**; failed **lifecycle** cleanup; sudden upload spike | **inference**; versioning note **source:** [Integration Checklist](https://www.backblaze.com/docs/cloud-storage-integration-checklist) |
| **Lifecycle rules** | Rules triggering **copies**, re-writes, or unexpected **downloads** via downstream jobs | **inference** — confirm rules in bucket settings **[POR CONFIRMAR]** |
| **Class D (no cap)** | **Event Notifications** outbound volume; won’t trip transaction caps but adds cost | **source:** [Understand Backblaze B2 Data Caps and Alerts](https://www.backblaze.com/docs/cloud-storage-data-caps-and-alerts) |

**inference:** Multiple clients (restic, rclone, UI browse, automation) against one bucket can stack **Class B + Class C + bandwidth** on the same UTC day.

---

## 5. Usage figures (Caps & Alerts page)

**All values below are placeholders.** Gideon: replace each **[POR CONFIRMAR]** from **B2 Cloud Storage → Caps & Alerts** during the 17:00 walkthrough.

| Category | Daily cap ($) | Free tier (reference) | Spend today ($) | % of cap | Alert state (75% / 100%) | Notes |
|----------|---------------|------------------------|-----------------|----------|---------------------------|-------|
| Daily Storage | [POR CONFIRMAR] | 10 GB/day not charged (storage) | [POR CONFIRMAR] | [POR CONFIRMAR] | [POR CONFIRMAR] | |
| Daily Download Bandwidth | [POR CONFIRMAR] | 1 GB/day downloads free | [POR CONFIRMAR] | [POR CONFIRMAR] | [POR CONFIRMAR] | |
| Daily Class B Transactions | [POR CONFIRMAR] | 2,500 calls/day free | [POR CONFIRMAR] | [POR CONFIRMAR] | [POR CONFIRMAR] | |
| Daily Class C Transactions | [POR CONFIRMAR] | 2,500 calls/day free | [POR CONFIRMAR] | [POR CONFIRMAR] | [POR CONFIRMAR] | |
| **Category that triggered P2c-4** | [POR CONFIRMAR] | — | [POR CONFIRMAR] | **100%** (reported) | [POR CONFIRMAR] | Confirm which row hit 100% |

UTC date for “today”: **[POR CONFIRMAR]** (caps reset 12:00 AM GMT). **source:** [Understand Backblaze B2 Data Caps and Alerts](https://www.backblaze.com/docs/cloud-storage-data-caps-and-alerts)

---

## Official source index

| Topic | URL |
|-------|-----|
| Data caps overview | https://www.backblaze.com/docs/cloud-storage-data-caps-and-alerts |
| Create / edit caps & alerts | https://www.backblaze.com/docs/cloud-storage-create-and-manage-caps-and-alerts |
| Help: caps & alerts (4 categories) | https://help.backblaze.com/hc/en-us/articles/217931138-How-to-use-B2-data-caps-alerts |
| Pricing / transaction classes | https://www.backblaze.com/cloud-storage/transaction-pricing |
| Pricing structure (Help) | https://help.backblaze.com/hc/en-us/articles/217667478-Understanding-B2-Pricing-Structure |
| Cap exceeded (403) | https://www.backblaze.com/docs/cloud-storage-integration-checklist |
| API error codes | https://www.backblaze.com/docs/cloud-storage-native-api-error-handling-and-status-codes |
| `transaction_cap_exceeded` | https://www.backblaze.com/apidocs/b2-authorize-account |
| B2 billing page | https://help.backblaze.com/hc/en-us/articles/218514337-Understanding-the-B2-Billing-Page |

---

*Draft for internal walkthrough. No account changes were made by Cloud Hands.*