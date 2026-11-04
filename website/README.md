# Panda Machines — Single Page React Lead Form

A clean, focused single-page React form for prospective buyers to inquire about machinery. Inquiries are automatically pushed into the **CKR Meta Marketing CRM** in real-time.

---

## Tech Stack
- **Framework:** React 19 (JavaScript) + Vite
- **Styling:** Custom CSS with responsive card layout
- **API Target:** `POST /api/leads` (or `POST /api/v2/leads`)

---

## Form Capabilities
1. **Fields:**
   - Full Name (required)
   - Mobile / WhatsApp Number (+91 10-digit validation, required)
   - City / State
   - Machine Model (Square Bottom, V-Bottom, Flexo Printing, Slitting & Rewinding, Turnkey Plant)
   - Production Requirements / Notes (optional)
2. **CRM Integration:**
   - Automatically upserts contact into CRM
   - Assigns group: `Website Leads`
   - Assigns tag: `🌐 Website`
   - Stores machine model, location, and inquiry history in metadata
   - Real-time Socket.io dispatch to CRM dashboard
3. **Instant Post-Submit Actions:**
   - Clean success confirmation card with lead summary
   - Instant 1-click **"💬 Connect on WhatsApp Now"** button with inquiry text pre-filled
   - Option to submit another inquiry

---

## How to Run

```bash
cd website
npm install
npm run dev
```

Open [http://localhost:5176](http://localhost:5176)
