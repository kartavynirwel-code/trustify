# Trustify

A single Next.js App Router application for Rishab Sareen. The TypeScript project uses Tailwind CSS, Framer Motion, React Three Fiber and drei. Fonts are bundled locally. The supplied WebP was losslessly converted to PNG at the original dimensions. The homepage uses a locally generated family illustration, encoded as WebP. The About page uses an extruded shield, raised check, studio lights, animated orbits and a lazy-loaded WebGL scene. The fallback is a still render of the same model. Phones, touch-first screens and viewports up to 1024px use the preloaded still shield from the first frame, keeping the 3D orbit independent of WebGL startup. Reduced motion, data saver, constrained hardware and unavailable WebGL also select the still artwork.

## Run locally

Use Node.js 22 LTS or 24 LTS and npm. From the extracted project root, run

```sh
npm ci
npm run setup
npm run dev
```

Open [Trustify](http://localhost:3000) and [Admin](http://localhost:3000/admin). The setup script creates a private .env.local from .env.example with independent random credentials and refuses to overwrite an existing file. Read ADMIN_PASSWORD in that file. On a manual setup use a strong password of 12–256 characters and independent random secrets of at least 32 characters each for SESSION_SECRET, PAYMENT_LINK_SECRET and CRON_SECRET. Leave both Razorpay keys empty for the offline preview. Restart after changing settings. Use localhost exactly, or configure NEXT_PUBLIC_SITE_URL to match the browser origin. The session cookie requires a secure context.

Run checks with

```sh
npm test
npm run build
npm start
```

Stop the dev server before starting the production server. The tests use mock responses and exercise Kolkata dates, cron authorization, consent, rate limiting, signed tokens, checkout signatures, paid orders, webhook verification and isolated delivery failures.

## Try the demo

- Visit /, /about, /services, /partners, /renew, /claims, /quote and /contact. Each service opens a short comparison guide. Its price request opens the matching category. Renewal and claims enquiries use separate WhatsApp drafts. The default public phone for Rishab Sareen is +91 93293 47029. Enquiries open a WhatsApp draft with the owner's public number. The visitor must send the draft themselves. If OWNER_WHATSAPP_NUMBER is absent or blank, public links use the default number above. A malformed override offers copyable text instead. This fallback never applies to automatic owner alerts. No enquiry is stored.
- Sign in at /admin. Nine fictional policy records come through lib/customers.ts. The fixture dates move with the current Asia/Kolkata calendar day. Demo numbers deliberately cannot receive messages. Two policies are eight days away. One opted-in and one opted-out policy are seven days away.
- Enter a price in rupees on an eligible card. Save & Send issues a seven-day link. The preview includes the customer message and a sample owner alert. Open the link to inspect the policy summary and press Pay to validate it. Without keys the preview stops before checkout. No payment is recorded.
- Type a one-line announcement and confirm the recipient count. Each opted-in record gets an independent result. Success in demo means a preview only. In live messaging mode it means Meta accepted the request. Delivery is not tracked.
- DEMO_MODE=true prevents outbound Cloud API messages, including owner notifications. Preview text is also logged server-side. Use fictional data only with demo logging. The authenticated dashboard calculates scheduled previews, and shows immediate send results during the current visit. It has no permanent log. A captured test payment generates its actual demo alert in server logs.
- To exercise the scheduler locally with the generated environment, run

```sh
node --env-file=.env.local -e 'fetch(process.env.NEXT_PUBLIC_SITE_URL+"/api/cron/reminders",{headers:{Authorization:"Bearer "+process.env.CRON_SECRET}}).then(r=>r.json()).then(console.log)'
```

Expect 9 checked, 3 attempted and 0 failed. The endpoint returns aggregate counts only. Each call scans every record. At eight days the owner receives a request to update the price. At seven days a consenting customer gets an expiry reminder. Repeated calls can repeat messages.

## Vercel

1. Import this folder as a private Git repository in Vercel with the Next.js preset, or deploy its root with the Vercel CLI. Keep the lockfile. Never commit .env.local.
2. Add the variables in .env.example to the appropriate Vercel environment. Use separate generated secrets for production and previews. Set NEXT_PUBLIC_SITE_URL to the canonical HTTPS origin without a path. Set OWNER_NAME to Rishab Sareen and OWNER_WHATSAPP_NUMBER to his **public business** number in +91 format. Only the two NEXT_PUBLIC values are client build configuration. Changing either requires a rebuild. The business number is exposed by the visitor-initiated contact links.
3. Deploy with DEMO_MODE=true first. Check admin login, messaging previews and test checkout. Vercel schedules the production GET /api/cron/reminders with the Bearer CRON_SECRET header. The vercel.json expression `30 4 * * *` means 04:30 UTC or 10:00 IST daily. Use a plan with adequate cron precision and monitor execution logs and failed counts.
4. Add a Vercel Firewall rate-limit rule for POST /api/admin, especially when opening the site publicly. The app also limits login to five attempts per ten minutes per IP per running instance. Local development shares a single bucket. Sessions are signed, Secure, HttpOnly, SameSite=Strict and expire after eight hours. Rotate SESSION_SECRET to invalidate all sessions.
5. Verify contact details, partner relationships, approved copy, customer permissions and applicable business disclosures with the owner before public launch. Never test real messaging against the rolling fixtures. Use fixed dates and controlled recipient numbers first.

## WhatsApp Business Cloud API

Use [Meta WhatsApp Manager](https://business.facebook.com/wa/manage/home/) to connect the sending business number. Set WHATSAPP_PHONE_NUMBER_ID to the numeric sender ID, WHATSAPP_ACCESS_TOKEN to a server-side token with whatsapp_business_messaging access and WHATSAPP_API_VERSION to the supported Graph version for your app, including the leading v. OWNER_WHATSAPP_NUMBER must be a separate reachable recipient. For Meta testing, verify all test recipients.

Submit the following English (US) body-only positional templates with the exact names, sample values and wording below. The locale is en_US. Use the category Meta approves for each use case, including marketing consent for announcements. Approval must be obtained in the owner's account. Only after approval, replacing the fixtures and checking consent, set DEMO_MODE=false to enable actual messaging. This also requires the Razorpay test key pair for issuing quotes. Use a monitored inbox and promptly record STOP requests in the source of truth before further sends. The app does not process incoming WhatsApp replies.

### owner_alert

```text
Trustify renewal: {{1}}, policy {{2}}, expires on {{3}}. Please update the quotation price. Admin: {{4}} for renewal details.
```

Customer name, policy type and number combined, expiry date, admin URL (in positional order).

### expiry_reminder

```text
Hello {{1}}, your {{2}} policy {{3}} expires on {{4}}. Reply to Trustify for renewal assistance.
```

Customer name, policy type, policy number, expiry date (in positional order).

### quote_with_link

```text
Hello {{1}}, your renewal quote for policy {{2}} is {{3}}. Pay here: {{4}} within seven days.
```

Customer name, policy number, formatted INR amount, full signed payment URL (in positional order).

### general_announcement

```text
Hello {{1}}, a message from Trustify: {{2}}. Reply STOP to opt out.
```

Customer name, owner-entered announcement (in positional order).

### callback_received

Trustify received a new {{1}} callback request. Preferred time (IST) is {{2}}. Review it at {{3}} in your dashboard.

Use the insurance interest, preferred time and absolute /admin/leads URL. Only a newly inserted request triggers an owner alert. The message contains no visitor name or phone number. The visitor is never messaged automatically. In demo mode check the server log. For delivery, configure the approved template and WhatsApp credentials above. Delivery is best effort, with no retries. A failed notification leaves the request saved in the inbox.

### payment_received

```text
Trustify received {{1}} from {{2}} for policy {{3}}. Payment ID: {{4}}.
```

Formatted INR amount, customer name, policy number, Razorpay payment ID (in positional order).

## Razorpay test checkout

1. Use the owner's [Razorpay Dashboard](https://dashboard.razorpay.com/) in Test Mode. Create a test key pair. Set NEXT_PUBLIC_RAZORPAY_KEY_ID (rzp_test_...) and RAZORPAY_KEY_SECRET together. The project rejects live keys. Enable automatic payment capture. Test transactions simulate settlement and cannot move funds.
2. Register the public HTTPS endpoint /api/webhook for payment.captured in Test Mode. Set an independent high-entropy RAZORPAY_WEBHOOK_SECRET in both places. Use an isolated test account for this deployment. Local testing of the webhook needs a public HTTPS tunnel. Redeploy or rebuild after changing the key ID.
3. Keep DEMO_MODE=true to suppress WhatsApp while testing Razorpay. Issue a **new** quote after configuring keys. Validate success, dismissal, failed payment and a repeated attempt with the same link. Confirm the test order in the dashboard and check logs for the owner alert.
4. On Save & Send the server validates ₹1–₹10,00,000 and converts the quoted value from the authenticated admin to integer paise. It checks the receipt, creates one order with the quote UUID as receipt and signs its ID, customer ID, quote UUID, amount, demo flag and expiry into the link. With no test keys, the demo issues a preview token only.
5. /api/orders accepts only the token. It looks up the bound Razorpay order, reconciles the amount, receipt, currency and signed notes, and refuses an already-paid order. /api/verify checks the checkout HMAC against the signed order ID and payment ID. Only /api/webhook triggers the payment alert after checking the signature over the raw bytes and reconciling the captured payment against the paid order. Failed alerts return an error so Razorpay can retry.

Treat the URL as a bearer credential. It is signed, not encrypted. Only share it privately. The checkout page exposes the name, insurer, policy category, final four policy characters and price to the holder. It sends no full customer record. Exclude payment URLs from analytics and redact them from infrastructure logs. Changing PAYMENT_LINK_SECRET invalidates existing links and prevents reconciliation of pending orders signed with the old key. Plan key rotation accordingly.

## Health tools and claims

Open /tools. Compare selected daily limits and related expenses for New India Assurance Arogya Sanjeevani (NIAHLIP25044V022425) and New India Mediclaim Basic (NIAHLIP25040V102425) at ₹3, ₹5 or ₹10 lakh. The embedded prospectus links identify each edition. The estimator uses annual individual base premiums for one adult aged 18–65, before discounts, taxes or loading. Its monthly figure is annual divided by 12. Verify rates and terms against current insurer documents before launch and update lib/planning.ts whenever pricing changes. The family checklist uses age, household composition and priorities locally. It does not assess eligibility.

The /claims page links to insurer resources for selected motor or health combinations. Verify routes periodically. Unverified cases point to the policy contact. Requests for assistance are separate from registration with the insurer.

## Callback requests and the lead inbox

Use Node 24 or Node 22.13+ for the local SQLite demo. For a local test, keep DEMO_MODE=true and DATABASE_URL empty with the configured localhost origin. Use fictional contact details. Local requests persist in .trustify/demo.sqlite, including across restarts. Never commit, upload or serve this folder.

1. Spend 20 focused seconds browsing Home, insurance services, health tools, Partners or About. A centred, dismissible callback form appears once per tab session. Hidden tabs, idle time after 45 seconds, open dialogs and focused form fields pause the counter. The timer lives in memory and a page reload resets the count. Session storage holds only the offer flag. Visitors can also request a call immediately from Home, a service detail page, Contact or Quote.
2. Submitting requires a name, Indian mobile number and explicit permission for a callback. The server records the chosen insurance, time preference, entry point, consent wording and submission time. The service detail page suggests the current cover. An active request with the same phone and insurance type keeps its original details. Closing or converting it allows a fresh request.
3. Sign in at /admin and open Lead pipeline (/admin/leads). Refresh to see new enquiries. Search by phone, cover or name. Open a lead card to call, change status, save notes, set a follow-up date or permanently delete an enquiry. The Due filter uses India dates. Refresh before retrying a stale edit. Monthly conversion uses the current status of retained requests grouped by creation month in India. The month selector affects only the report. Review the inbox regularly even if alerts are enabled.

### Hosted setup before accepting leads

1. Create a private PostgreSQL database, for example on Neon. Use a TLS connection trusted by Node. Keep the table inaccessible to public clients. If using Supabase, use a private schema outside the exposed Data API schemas and configure the database role's search path accordingly. Restrict the runtime role to the required table operations.
2. Provide DATABASE_URL to a trusted setup shell through its environment or a private .env.local file. Use a role with table creation permission for this step. Run the following once per database. Repeating it is safe.

```sh
npm ci
npm run setup:leads
```

3. Set the pooled runtime DATABASE_URL as a server secret alongside ADMIN_PASSWORD and SESSION_SECRET on the host. Set NEXT_PUBLIC_SITE_URL to the exact public origin and redeploy. Never prefix the database secret with NEXT_PUBLIC_. Use a separate database for previews. With a database configured, submissions persist even in demo messaging mode. Missing hosted storage returns an error with a direct contact option.
4. Submit a synthetic request, check the inbox and delete the test entry. Configure host rate limits for POST /api/leads as the built-in throttle is per process. Set a retention period, remove expired contacts and keep medical or identity documents out of notes. The inbox currently loads the full list for small teams. Add server pagination before scaling.

This database covers callback requests only. Policy fixtures, payment handling and scheduled reminders remain separate.

## Adding durable storage for policies and payments

- Keep the asynchronous customers(today) and customer(id) repository boundary in lib/customers.ts. Replace the fixture import there with a server-only pooled PostgreSQL adapter. Use one stable record per policy, fixed DATE values, E.164 telephone numbers, current opt-in state and a consent audit trail. Keep the admin checks and signed checkout boundary intact. Do not put private records in source control.
- Add quotes with unique receipts, amounts in paise, order IDs, expiry and lifecycle state. Save the quote before sending. At present only the token and provider order carry the saved price. A new Save & Send creates a distinct quote. Older links stay valid until expiry and cannot be individually revoked. Add a transactional active-quote check before accepting payments.
- Add a payment ledger with unique payment IDs and a transactional notification outbox. Deduplicate reminders by policy, expiry date and template. Retry delivery failures with backoff. The current webhook replay cache and login throttling are process-local and can reset or diverge across Vercel instances. Use shared atomic counters and durable deduplication before handling real customer traffic.
- Turn the sample batch into paginated workers for large lists. Add inbound WhatsApp opt-out processing, notification history, access auditing, backups and retention controls. Test with synthetic data before migrating customers. Live payment support would require a separate reviewed change.

## Partner directory

Local copies of insurer marks used for identification. Trademarks belong to their owners. Confirm current partnerships and brand permissions before public use. Source URLs follow in catalog order.

- [tata.png](https://www.probusinsurance.com/wp-content/uploads/2021/09/TATA-Aig-Insurance.png)
- [icici.svg](https://assets.coverfox.com/static/img/insurers/partners/icic-lombard.b10305c2f16f.svg)
- [bajaj.avif](https://www.kabraconsultancy.com/assets/images/partners/bajaj-general-insurance.avif)
- [digit.png](https://www.probusinsurance.com/wp-content/uploads/2021/09/digit_insurance.png)
- [ergo.png](https://www.probusinsurance.com/wp-content/uploads/2025/06/Hdfc-Ergo-Insurance-1.png)
- [generali.png](https://www.probusinsurance.com/wp-content/uploads/2025/09/Future-Generali-Total-Insurance-Solutions-1.png)
- [care.png](https://www.probusinsurance.com/wp-content/uploads/2021/09/Care-Health-Insurance.png)
- [newindia.png](https://www.probusinsurance.com/wp-content/uploads/2021/09/new_india_assurance-1.png)
- [oriental.avif](https://www.kabraconsultancy.com/assets/images/partners/oriental-insurance-company.avif)
- [national.avif](https://www.kabraconsultancy.com/assets/images/partners/national-insurance.avif)
- [kiwi.avif](https://www.kabraconsultancy.com/assets/images/partners/kiwi-general-insurance.avif)
- [liberty.png](https://www.probusinsurance.com/wp-content/uploads/2021/09/Liberty-General-Insurance.png)
- [zuno.png](https://www.probusinsurance.com/wp-content/uploads/2023/10/zuno-Insurance.png)
- [united.avif](https://www.kabraconsultancy.com/assets/images/partners/united-india-insurance.avif)
- [sbi.png](https://www.probusinsurance.com/wp-content/uploads/2022/10/sbi-general.png)
- [iffco.png](https://www.probusinsurance.com/wp-content/uploads/2021/09/Iffco-Tokio-General-Insurance.png)
- [shriram.png](https://www.probusinsurance.com/wp-content/uploads/2021/09/Shriram-General-Insurance.png)
- [indusind.avif](https://www.kabraconsultancy.com/assets/images/partners/indusind-general-insurance.avif)
- [magma.svg](https://www.magmainsurance.com/documents/5553002/0/Magma+Logo_0424+208X48+px.svg/633a6028-0d82-2e1a-eece-d0a9941e4a86?t=1735814746303)

## Design and motion

The warm homepage uses a responsive illustration and direct links to quotes and renewals. The About page preserves the orbit with lightweight CSS satellites and a lazy desktop WebGL shield. Reduced motion disables the rotation and scroll entrances. Partner search covers all 19 insurers including former names. The home preview can be expanded, and /partners shows the entire directory.

## Visitor tools and animation

- Open /finder, or select Build a checklist on a service page. Three choices generate four questions locally. The visitor can copy the text or open a prefilled WhatsApp conversation. No quote, insurer decision or premium is generated. The WhatsApp button uses the public contact number described above. The visitor controls sending. DEMO_MODE continues to govern automated messages.
- In /renew, choose an expiry date and a lead time to download a calendar event. The review date is calculated from the Indian date at page load and moves to today if the lead time has passed. Import the file into a calendar and set its notifications there. This feature is independent of admin reminders and does not upload the date.
- Open the header search with its icon, Ctrl+K or Command+K. Try “bike”, “calendar” or “Reliance”. Use the arrow keys and Enter to open a result. Escape closes the dialog.
- Off-screen cards use a small, one-time side entrance. They remain accessible without JavaScript. On desktop, the insurance illustrations respond to pointer position.
- In the signed-in dashboard, search policy records by name, policy, insurer, phone or cover type, or filter by expiry. Filters only affect the policy list. The announcement action still addresses all opted-in customers and requires confirmation.

## Project design resources

The .agents/skills folder is part of the project source. Keep it when extracting the archive. No global assistant settings or runtime model installation is required.

- [React Bits](https://github.com/DavidHDev/react-bits) at 7fe393495a743d9ffa48665818c5a60ff99b77bc provided the SpotlightCard reference. Trustify uses a lightweight single-link adaptation with pointer lighting and a keyboard focus ring. The project-specific guide and license are in .agents/skills/react-bits and licenses/React-Bits.md.
- [MotionSites](https://github.com/Motionsites-AI/claude-skill) at a57e6d245ec4982fd804db5ac38711569bdfd094 informed glass surfaces, lighting and the screenshot review. The local edition includes adapted instructions and the MIT reference documents. Original design collections and media stay upstream.
- The [Unsloth Studio](https://github.com/unslothai/unsloth) image-prompting skill guided the art direction for the ten product and support illustrations and the orbital background. Its unmodified instructions and license files are under .agents/skills/image-prompting. This is an authoring resource only. No customer information goes to an AI model.

### Callback availability

When hosted storage is absent the form offers a prefilled WhatsApp draft. Visitors must press Send in WhatsApp. These drafts are not added to the dashboard. When a configured database fails, the visitor can choose WhatsApp with the same details. Only confirmed online bookings show a receipt. GET /api/leads returns the configured route and public chat link, never lead data. The online flag indicates configuration only. Verify persistence with a test booking and check /admin/leads after deployment.


## Managing leads and clients

Drag an enquiry between New lead, Contacted, Qualified, Quoted and Won, or use the Stage selector on a card. Use Closed for unsuccessful leads. The Show filter includes closed records. Active leads can have an optional follow-up date. Finishing a lead clears that date. Older Follow-up records display under Contacted and retain their due dates. Won uses the existing Converted database value, so no new migration is required.

The signed-in Clients view at /admin/clients groups won records by normalized name and phone. Each profile shows other enquiries under the same identity, private notes and matching policies from the customer repository. Check the identity before discussing a policy. Marking a lead Won does not create a policy, record payment or grant marketing consent. Reopening or deleting the final win removes that profile. Policy data still uses fixtures until the customer repository is connected to a real policy store.

## Search and domain launch

After ownership and HTTPS are confirmed, connect trustify.org.in as the primary domain. Set NEXT_PUBLIC_SITE_URL=https://trustify.org.in and rebuild. Redirect alternate hosts to the primary domain while preserving paths and query strings. Check login, callback submission and any existing payment URLs after switching. Verify the domain in Google Search Console, submit https://trustify.org.in/sitemap.xml and inspect the homepage. Search metadata follows the configured HTTPS origin at build time. Private routes require their own authentication or signed links regardless of robots rules.
