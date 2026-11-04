# CKR Meta Marketing — User Stories (v1.2)

- **Client:** Panda Machines / CKR Meta Marketing (India)
- **Prepared by:** CKR Technologies · 03 Nov 2026
- **Model:** Meta Cloud API Marketing, CRM, WhatsApp Automation, Website Lead Engine & Multi-Channel Upgrades
- **Scope Version:** v1.2 (Includes Website Lead Capture & Auto-Ingestion to CRM)

---

## How to Read This Document

- **Type:**
  - `Website`: Public-facing website & lead generation form
  - `CRM`: Contact management, lead ingestion, and tags
  - `WhatsApp`: WhatsApp Business Cloud API & Messaging suite
  - `FB-Ads`: Meta Ads Manager integration & Campaign Optimization
  - `Schedule`: Facebook & Instagram scheduled publishing with AI Studio
  - `Common`: Shared platform features (Auth, Dashboard, Media, Settings)
- **Priority:**
  - **P1:** Launch scope (Core WhatsApp Business Suite, Campaigns, Live Chat, Templates, Website Lead Form)
  - **P2:** Immediate Future Upgrades (FB Ads Manager integration, Source Analytics)
  - **P3:** Extended Roadmap (Multi-Channel AI Schedule Posting for FB + Instagram)

---

## 1. Website Visitor / Prospective Buyer

| ID | User Story | Type | Pri | Status |
|---|---|---|---|---|
| W01 | As a **Prospective Buyer**, I want to browse Panda Machines' product catalogue and submit an inquiry with my name, phone number, city, and machine model so that the sales team can contact me with a quote. | Website | P1 | Ready |
| W02 | As a **Prospective Buyer**, I want to receive instant on-screen confirmation and a direct WhatsApp chat option after submitting the form so that I can immediately connect with a representative. | Website | P1 | Ready |

---

## 2. Administrator, Marketer & Sales Agent

| ID | User Story | Type | Pri | Status |
|---|---|---|---|---|
| A01 | As an Admin, I want to authenticate via secure JWT login so that only authorized team members can access customer chats and campaigns. | Common | P1 | Live |
| A02 | As a Marketer, I want to broadcast pre-approved WhatsApp templates to custom contact groups so that I can drive engagement and lead conversion at scale. | WhatsApp | P1 | Live |
| A03 | As a Support Agent, I want to manage two-way live customer chats in real-time with automatic 24-hour service window tracking so that inquiries are resolved promptly. | WhatsApp | P1 | Live |
| A04 | As a Marketer, I want to create and submit rich WhatsApp message templates (header media, formatted text, dynamic variables, and interactive CTA buttons) directly to Meta for approval so that I don't have to leave the dashboard. | WhatsApp | P1 | Live |
| A05 | As an Admin, I want to manage contacts, group tags, and custom fields with CSV import/export so that audience lists are clean and segmented. | WhatsApp | P1 | Live |
| A06 | As an Admin, I want to view outbound delivery status receipts and campaign performance analytics so that I can measure broadcast effectiveness. | WhatsApp | P1 | Live |
| A07 | As a Marketer, I want to manage official document assets (PDF brochures, price lists, receipts) and click to view/download them directly inside chat messages so that media sharing is transparent. | WhatsApp | P1 | Live |
| A13 | As a Marketer, I want incoming website form submissions to automatically create or update contacts in the CRM with the `🌐 Website` tag and `Website Leads` group so that all inquiries are captured with zero manual entry. | CRM | P1 | Ready |
| A14 | As a Sales Agent, I want to view the buyer's requirement, machine interest, and location inside their CRM contact profile, and click **Chat** to immediately open WhatsApp conversation. | CRM | P1 | Ready |
| A15 | As an Admin, I want to filter contacts by source (`Website` vs `CSV Import` vs `Manual`) so that I can evaluate which marketing channels generate the highest conversion. | CRM | P2 | Planned |
| A08 | **[Future Upgrade 1]** As an Ad Specialist, I want to connect my Meta Ad Account and manage Facebook Ads Manager campaigns directly from the portal so that I can monitor ad spend, impressions, clicks, and ROAS in one unified dashboard. | FB-Ads | P2 | Coming Soon |
| A09 | **[Future Upgrade 1]** As an Ad Specialist, I want to inspect and toggle campaign hierarchy (Campaigns → Ad Sets → Ads) and modify daily budgets so that I can optimize ad performance in real time. | FB-Ads | P2 | Coming Soon |
| A10 | **[Future Upgrade 2]** As a Content Creator, I want to connect Facebook Pages and Instagram Business accounts to a centralized visual content calendar so that I can schedule multi-channel posts in advance. | Schedule | P3 | Coming Soon |
| A11 | **[Future Upgrade 2]** As a Marketer, I want to generate promotional captions, engaging headlines, and relevant hashtags using integrated ChatGPT / OpenAI AI Studio so that drafting creative content takes seconds. | Schedule | P3 | Coming Soon |
| A12 | **[Future Upgrade 2]** As a Social Media Manager, I want to upload image assets, attach AI-generated copy, preview post appearance on mobile feeds, and auto-push them at scheduled dates/times so that social presence is maintained automatically. | Schedule | P3 | Coming Soon |

---

## 3. Summary by Priority & Role

| Role | P1 (Launch) | P2 (Phase 2) | P3 (Roadmap) | Total |
|---|:---:|:---:|:---:|:---:|
| Website Visitor / Prospective Buyer | 2 | 0 | 0 | 2 |
| Administrator, Marketer & Sales | 9 | 3 | 3 | 15 |
| **Total** | **11** | **3** | **3** | **17** |

---

## 4. Scope-by-Surface Map

| Surface | Target Users | P1 Stories | P2 Stories | P3 Stories |
|---|---|---|---|---|
| **Website & Lead Form (`/website`)** | Prospective Buyers | W01, W02 | — | — |
| **WhatsApp Marketing Hub (`/crm`)** | Marketers & Agents | A01–A07, A13, A14 | A15 | — |
| **FB Ads Manager** | Ad Specialists | — | A08, A09 | — |
| **Social Schedule & AI Studio** | Content & Social Teams | — | — | A10, A11, A12 |

---

**Sign-off:** Confirmed by Client: ____________________ · Prepared by CKR Technologies, 03 Nov 2026
