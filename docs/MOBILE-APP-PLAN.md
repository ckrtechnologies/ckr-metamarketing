# CKR Meta Marketing — Mobile App Implementation Plan

- **Project:** CKR Meta Marketing (In-House)
- **Target Folder:** `mobile/`
- **Backend API:** Express 5 (`backend/`) — existing REST + Socket.IO endpoints
- **Skills Applied:** `ckr-frontend-native`, `ckr-app-shell` (Utility Shell), `ckr-screen-focus`, `ckr-phased-implementation`
- **Scope:** 100% feature parity with the active web portal (`frontend/`), **excluding** `FutureUpgrades` ("Coming Soon" Facebook Ads & Schedule Posting).

---

## 1. Architecture & Stack (per `ckr-frontend-native`)

- **Language:** JavaScript only (`.js` / `.jsx`) — **no TypeScript**.
- **Framework:** React Native **bare CLI** (latest stable `^0.88.1`+ / React `^19.2.3`+, New Architecture / Fabric enabled).
- **Environment:** Strictly **1 env variable** via `react-native-config`:
  - `API_BASE_URL=https://metacrm-api.ckrtechnologies.in/api` (or `http://10.0.2.2:5003/api` / `http://localhost:5003/api` for local dev).
- **Navigation:** React Navigation 7 (`@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`) — **Utility Shell** (solid app bar, bottom tabs, top-right avatar pushing `Account` on root stack; no hamburger drawer).
- **Safe Area & Keyboard:** Single `<Screen>` wrapper (`src/shared/layout/Screen.jsx`) using `react-native-safe-area-context` (`useSafeAreaInsets`) and `react-native-keyboard-controller` (`KeyboardAwareScrollView`, `KeyboardStickyView`). Screens never import safe-area or keyboard APIs directly.
- **State & Data:** Redux Toolkit + RTK Query (`src/store/`) with one `baseQuery` handling JWT Bearer token injection and 401 handling; Socket.IO client (`socket.io-client`) for live chat updates.
- **UI & Motion:** `react-native-reanimated`, `react-native-gesture-handler`, `@gorhom/bottom-sheet`, `@shopify/flash-list`, `@tabler/icons-react-native` + `react-native-svg`. Design tokens in `src/theme/` matching `frontend/src/index.css` (`#00a884` emerald primary, `#f8fafc` canvas, `#0f172a` ink).

---

## 2. Folder Structure (`mobile/`)

```text
mobile/
├── .env                              # API_BASE_URL only
├── package.json
├── android/
├── ios/
└── src/
    ├── App.jsx                       # GestureHandlerRootView, Provider, SafeAreaProvider, KeyboardProvider
    ├── theme/
    │   ├── tokens.js                 # Colors, spacing, typography, radii (synced with frontend/src/index.css)
    │   └── motion.js                 # Named Reanimated presets
    ├── store/
    │   ├── index.js                  # Redux store
    │   └── baseApi.js                # RTK Query baseQuery (JWT header + error handling)
    ├── services/
    │   └── socket.js                 # Authenticated Socket.IO client for Live Chat
    ├── navigation/
    │   ├── routes.js                 # Route constants matching S-IDs (M01_LOGIN, M03_DASHBOARD, etc.)
    │   ├── RootNavigator.jsx         # native-stack: Splash → AuthStack | MainTabs + detail/modal screens
    │   └── MainTabs.jsx              # 5 bottom tabs (1-word labels)
    ├── shared/
    │   ├── layout/
    │   │   ├── Screen.jsx            # Mandatory root wrapper (insets, status bar, scroll, keyboard, sticky CTA)
    │   │   └── AppBar.jsx            # Solid Utility Shell header + avatar button
    │   └── ui/
    │       ├── KpiTile.jsx
    │       ├── Sheet.jsx             # @gorhom/bottom-sheet wrapper
    │       ├── EmptyState.jsx
    │       ├── ErrorRetry.jsx
    │       └── SkeletonList.jsx
    ├── utils/
    │   ├── format.js                 # ₹ Indian grouping, dates (12 Mar 2026), times (4:30 PM)
    │   └── storage.js                # Token persistence
    └── features/
        ├── auth/                     # M01Login, M02Splash, api.js, slice.js
        ├── dashboard/                # M03Dashboard, api.js
        ├── chat/                     # M04ChatList, M05ChatThread, M06StartChat, components/, api.js
        ├── campaigns/                # M07CampaignList, M08CampaignBuilder, M09CampaignReport, api.js
        ├── contacts/                 # M10ContactList, M11ContactDetail, M12ContactForm, M13GroupManager, M14CsvImport, api.js
        ├── templates/                # M15TemplateList, M16TemplatePreview, M17TemplateBuilder, api.js
        ├── media/                    # M18DocumentList, M19DocumentUpload, api.js
        ├── reports/                  # M20Reports, api.js
        ├── waba/                     # M21WabaList, M22WabaConnect, api.js
        └── account/                  # M23Account (profile, team invite, logout)
```

---

## 3. Navigation Tree (Utility Shell)

```text
RootNavigator (native-stack, headerShown: false)
├── M02_SPLASH
├── AuthStack
│   └── M01_LOGIN
├── MainTabs (5 tabs, 1-word labels, Tabler icons)
│   ├── Dashboard   (M03_DASHBOARD)
│   ├── Chat        (M04_CHAT_LIST — unread badge)
│   ├── Campaigns   (M07_CAMPAIGN_LIST)
│   ├── Contacts    (M10_CONTACT_LIST)
│   └── More        (M24_MORE_MENU → Documents, Templates, Reports, WA Numbers)
└── Root Stack Detail / Flow Screens (tab bar hidden automatically)
    ├── M05_CHAT_THREAD
    ├── M06_START_CHAT          (modal)
    ├── M08_CAMPAIGN_BUILDER
    ├── M09_CAMPAIGN_REPORT
    ├── M11_CONTACT_DETAIL
    ├── M12_CONTACT_FORM        (modal)
    ├── M13_GROUP_MANAGER
    ├── M14_CSV_IMPORT          (modal)
    ├── M15_TEMPLATE_LIST
    ├── M16_TEMPLATE_PREVIEW    (modal)
    ├── M17_TEMPLATE_BUILDER
    ├── M18_DOCUMENT_LIST
    ├── M19_DOCUMENT_UPLOAD     (modal)
    ├── M20_REPORTS
    ├── M21_WABA_LIST
    ├── M22_WABA_CONNECT        (modal)
    └── M23_ACCOUNT             (pushed from top-right avatar)
```

---

## 4. Screen Focus & API Parity Map (per `ckr-screen-focus`)

| ID | Screen | Job (one verb phrase) | Data Points (≤3) | Primary CTA | Backend Endpoints | Overflow → Where |
|---|---|---|---|---|---|---|
| M01 | `M01Login` | Sign in to workspace | Email, Password | Sign In | `POST /api/auth/login`, `GET /api/auth/me` | — |
| M03 | `M03Dashboard` | Monitor campaign overview | 4 KPI tiles, Recent campaigns list | New Campaign | `GET /api/analytics/all` | Tap KPI → `Reports` / `Campaigns` |
| M04 | `M04ChatList` | Browse active customer chats | Filter chips, Conversation list | Start Chat | `GET /api/chat/conversations`, `GET /api/chat/unread` | Tap row → `M05ChatThread` |
| M05 | `M05ChatThread` | Reply to customer thread | Header status, Message stream, Composer | Send | `GET /api/chat/conversations/:id/messages`, `/poll`, `POST .../send`, `send-media`, `send-template` | Close/Assign/Delete → Header overflow sheet |
| M06 | `M06StartChat` | Start new WhatsApp chat | Phone/Contact picker, Initial message/template | Send Message | `POST /api/chat/start` | — |
| M07 | `M07CampaignList` | Manage broadcast campaigns | Status filter, Campaign list | Create Campaign | `GET /api/campaigns` | Launch/Pause/Delete → Row action sheet; Tap → `M09` |
| M08 | `M08CampaignBuilder` | Create broadcast campaign | Name, Template, Target Group/Contacts | Save / Launch | `POST /api/campaigns`, `PATCH /api/campaigns/:id`, `POST /api/campaigns/:id/launch` | Schedule & variable mapping → Step 2 |
| M09 | `M09CampaignReport` | Inspect campaign delivery | Funnel summary, Recipient status list | Export CSV | `GET /api/campaigns/:id/report`, `GET /api/campaigns/:id/export` | Share sheet for CSV export |
| M10 | `M10ContactList` | Search and filter contacts | Search/Group filter, Contact list | Add Contact | `GET /api/contacts`, `GET /api/contacts/groups`, `GET /api/contacts/tags` | Bulk actions & CSV import → Overflow sheet |
| M11 | `M11ContactDetail` | View contact profile | Contact summary, Tags/Group, Metadata | Open Chat | `PATCH /api/contacts/:id`, `DELETE /api/contacts/:id` | Edit → `M12ContactForm` |
| M12 | `M12ContactForm` | Save contact details | Name, Phone, Group, Tags | Save Contact | `POST /api/contacts`, `PATCH /api/contacts/:id` | Custom metadata → collapsed section |
| M13 | `M13GroupManager` | Organize contact groups | Group list | New Group | `GET/POST/PATCH/DELETE /api/contacts/groups` | — |
| M14 | `M14CsvImport` | Import contacts from CSV | File picker, Group selector, Result summary | Import CSV | `POST /api/contacts/import-csv` | — |
| M15 | `M15TemplateList` | Browse Meta templates | Status filter, Template list | Create Template | `GET /api/waba/:id/templates` | Tap → `M16TemplatePreview` |
| M16 | `M16TemplatePreview` | Preview WhatsApp template | WhatsApp bubble preview, Status badge | Use / Delete | `DELETE /api/waba/:id/templates/:name` | — |
| M17 | `M17TemplateBuilder` | Submit Meta template | Name/Category/Lang, Header/Body/Footer, Buttons | Submit Template | `POST /api/waba/:id/templates` | Buttons config → bottom sheet |
| M18 | `M18DocumentList` | Manage CDN documents | Document list | Upload Document | `GET /api/media`, `DELETE /api/media/:filename` | Share/Copy URL → row action sheet |
| M19 | `M19DocumentUpload` | Upload document to CDN | File picker, Upload progress | Upload | `POST /api/media` | — |
| M20 | `M20Reports` | Analyze messaging metrics | Funnel KPIs, Daily chart, Top templates | Export / Refresh | `GET /api/analytics/overview`, `funnel`, `daily-messages`, `daily-campaigns`, `top-templates`, `campaign-performance` | Campaign breakdown → tap row |
| M21 | `M21WabaList` | Manage WhatsApp numbers | Connected WABA list | Connect Number | `GET /api/waba`, `POST /api/waba/:id/activate`, `DELETE /api/waba/:id` | Edit → `M22WabaConnect` |
| M22 | `M22WabaConnect` | Connect WABA credentials | WABA ID, Phone ID, Display Number/Name, Token | Save & Connect | `POST /api/waba/connect`, `PATCH /api/waba/:id` | — |
| M23 | `M23Account` | Manage user & team | Profile card, Active WABA, Team invite (owner/admin) | Sign Out | `GET /api/auth/me`, `POST /api/auth/invite` | — |

---

## 5. Phased Implementation Plan (Vertical Slices per `ckr-phased-implementation`)

Each phase is delivered end-to-end (**RTK Query API → Screen(s) → Live API Verification**) before moving to the next.

### Phase 0 — Project Scaffold, Theme & Utility Shell
- **Goal:** Bootable React Native bare CLI app (`^0.88.1`+ / React `^19.2.3`+, JS only, New Architecture enabled) inside `mobile/` with navigation shell and shared primitives.
- **Deliverables:**
  - Initialize RN bare CLI inside `mobile/`, install approved deps (`react-navigation` 7, `safe-area-context`, `keyboard-controller`, `reanimated`, `gesture-handler`, `@gorhom/bottom-sheet`, `@shopify/flash-list`, `@reduxjs/toolkit`, `react-redux`, `@tabler/icons-react-native`, `react-native-svg`, `socket.io-client`, `react-native-config`).
  - `mobile/.env` with single `API_BASE_URL`.
  - `src/theme/tokens.js` & `src/theme/motion.js` (synced with `frontend/src/index.css`).
  - `src/store/index.js` & `src/store/baseApi.js` (JWT Bearer header + 401 handler).
  - `src/shared/layout/Screen.jsx` (insets, status bar, keyboard-aware scroll, sticky CTA) & `AppBar.jsx` (solid header + avatar).
  - `src/shared/ui/` (`KpiTile`, `Sheet`, `EmptyState`, `ErrorRetry`, `SkeletonList`).
  - `src/navigation/routes.js`, `RootNavigator.jsx`, `MainTabs.jsx` (5 tabs: `Dashboard`, `Chat`, `Campaigns`, `Contacts`, `More`).
- **Gate:** App compiles and launches on Android & iOS simulators showing the Utility Shell tabs with zero warnings.

---

### Phase 1 — Auth, Dashboard & Account (Vertical Slice)
- **Goal:** Users can sign in, persist JWT session, view live dashboard KPIs, invite team members, and sign out.
- **Deliverables:**
  - `features/auth/` (`api.js`, `slice.js`, `M02Splash.jsx`, `M01Login.jsx`).
  - `features/dashboard/` (`api.js`, `M03Dashboard.jsx` — 4 clickable KPI tiles + recent campaigns + `New Campaign` CTA).
  - `features/account/` (`M23Account.jsx` — profile, active WABA status, team invite modal for `owner`/`admin`, sign out).
- **Endpoints:** `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/invite`, `GET /api/analytics/all`.
- **Gate:** Login with `admin@ckrtechnologies.in`, kill & relaunch app (session persists), verify live KPIs load and keyboard never covers login CTA.

---

### Phase 2 — Live Chat & Real-Time Messaging (Vertical Slice)
- **Goal:** Full 1:1 WhatsApp inbox parity with real-time Socket.IO updates, media/template replies, and conversation management.
- **Deliverables:**
  - `src/services/socket.js` (authenticated Socket.IO connection).
  - `features/chat/` (`api.js`, `M04ChatList.jsx` with unread badge & filters, `M05ChatThread.jsx` with message stream + sticky composer + overflow sheet for assign/close/delete, `M06StartChat.jsx` modal).
  - Attachment picker for sending images/PDFs (`send-media`) and template selector sheet (`send-template`).
- **Endpoints:** `GET /api/chat/unread`, `GET /api/chat/conversations`, `POST /api/chat/start`, `GET /api/chat/conversations/:id/messages`, `/poll`, `POST .../send`, `send-media`, `send-template`, `close`, `assign`, `DELETE`.
- **Gate:** Send & receive live text, media, and template messages; verify composer and input stay above keyboard on Android & iOS.

---

### Phase 3 — Contacts, Groups & CSV Import (Vertical Slice)
- **Goal:** Full CRM contact management, grouping, tagging, bulk actions, and CSV import.
- **Deliverables:**
  - `features/contacts/` (`api.js`, `M10ContactList.jsx` with search, group/tag filters, multi-select bulk actions; `M11ContactDetail.jsx`; `M12ContactForm.jsx`; `M13GroupManager.jsx`; `M14CsvImport.jsx`).
- **Endpoints:** `GET/POST/PATCH/DELETE /api/contacts`, `bulk-delete`, `bulk-group`, `bulk-status`, `groups`, `tags`, `import-csv`.
- **Gate:** Create, edit, group, bulk-update, and import contacts via CSV from device storage; tap contact to jump straight to `M05ChatThread`.

---

### Phase 4 — Templates & Documents / Media (Vertical Slice)
- **Goal:** Browse/preview/create Meta templates and upload/manage CDN documents.
- **Deliverables:**
  - `features/templates/` (`api.js`, `M15TemplateList.jsx`, `M16TemplatePreview.jsx`, `M17TemplateBuilder.jsx` with header/body/footer/buttons).
  - `features/media/` (`api.js`, `M18DocumentList.jsx`, `M19DocumentUpload.jsx` with document picker + share/copy CDN URL).
- **Endpoints:** `GET/POST/DELETE /api/waba/:id/templates`, `GET/POST/DELETE /api/media`.
- **Gate:** Preview and submit a Meta template; upload a PDF to CDN and copy/share its public URL.

---

### Phase 5 — Campaigns, Reports & WA Numbers (Vertical Slice)
- **Goal:** End-to-end broadcast campaign creation/execution, detailed analytics, and WABA number management.
- **Deliverables:**
  - `features/campaigns/` (`api.js`, `M07CampaignList.jsx`, `M08CampaignBuilder.jsx`, `M09CampaignReport.jsx` with CSV export share sheet).
  - `features/reports/` (`api.js`, `M20Reports.jsx` — overview, funnel, daily messages/campaigns, top templates, campaign performance).
  - `features/waba/` (`api.js`, `M21WabaList.jsx`, `M22WabaConnect.jsx` for `owner`/`admin`).
  - `M24MoreMenu.jsx` (routes to Documents, Templates, Reports, WA Numbers).
- **Endpoints:** `/api/campaigns/*`, `/api/analytics/*`, `/api/waba/*`.
- **Gate:** Create, launch/pause, and inspect a campaign report + export CSV; connect/activate a WABA account.

---

### Phase 6 — Native Gate QA & Release Builds
- **Goal:** Production-ready Android & iOS builds passing all CKR Native Gate checks.
- **Checks:**
  - Tested on small Android (≤360dp, gesture nav), Android 3-button nav, iPhone notch/Dynamic Island, iPhone SE.
  - Zero safe-area overlap, zero keyboard/CTA overlap, system font scale up to 1.3× intact.
  - Zero `console.log`, zero cross-feature imports, all screens ≤250 lines using `<Screen>` and theme tokens.
  - Generate signed Android APK/AAB and iOS TestFlight archive.
