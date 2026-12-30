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

## Owner dashboard and deployment

For the full dashboard use PostgreSQL with verified TLS. A local SQLite-only demo supports the lead inbox only. Use a dedicated test database and synthetic records for rehearsals. Demo mode still writes records, permissions and device approvals.

1. Use Node 24, run `npm ci` and run `npm run setup` once for a fresh local environment. Existing installations must add the missing entries from .env.example manually. Keep private values out of source control. Generate separate random secrets with `openssl rand -hex 32` for ADMIN_SETUP_CODE, SESSION_SECRET, PAYMENT_LINK_SECRET, CRON_SECRET and WHATSAPP_VERIFY_TOKEN. Set a unique ADMIN_PASSWORD of at least 12 characters.
2. Set DATABASE_URL in a private setup shell. Run `npm run setup:leads` for a new lead table. Existing Trustify installations can keep their lead data. Run `npm run setup:office` before deploying the new app. This executes migrations/001_office.sql in a transaction, using the credentials in DATABASE_URL. Use a direct or session connection for migrations when available. Keep the trustify schema out of exposed API schemas. For the existing public lead table verify RLS and revoke public, anonymous and authenticated API role access before accepting personal data. Grant only the necessary schema usage, table operations and sequence access to the runtime database role. Take a backup before migration. Reverting app code does not require dropping tables.
3. Use a separate database for each preview. Set the runtime connection, server secrets and NEXT_PUBLIC_SITE_URL to the exact site origin in the hosting environment. Start with DEMO_MODE=true. Run `npm test`, `npm run build` and `npm start`. Only use `TRUSTIFY_TEST_DB=isolated` on an empty disposable loopback test database with both migrations applied and an explicit DATABASE_URL. The integration test writes fictional records.
4. Sign in at /admin using the password and the first-device setup code. Save the displayed one-time recovery code offline. It is never displayed again. Remove ADMIN_SETUP_CODE from the host after enrolment. Another browser must sign in, show its request code to the owner, receive approval in Access and sign in again. Verify the code out of band. Do not approve an unfamiliar device. Revocation blocks subsequent requests. Sessions last eight hours. Losing the device cookie requires approval again.
5. The recovery screen requires the current recovery code and a new password. This revokes all devices, replaces the password and generates a new recovery code. After recovery the database password hash takes precedence over ADMIN_PASSWORD. Rotating SESSION_SECRET invalidates device tokens and active sessions. Keep a current recovery code available to regain access. Configure host rate limits on sign-in, callback and reference endpoints. Review account access and activity regularly.
6. In Customers add a contact and record service and marketing permissions independently. Enter evidence with date and source. Add one or more policies. For renewals choose Renew and enter a later expiry. Verify that only the new cycle is due. Phone changes and policy edits cancel open quotes. Review pending payments first. Linked financial records prevent accidental deletion.
7. In Import & export download the CSV template. Both CSV and .xlsx use the first sheet with identical headers. Use plain values, ISO dates, unique mobile numbers and unique insurer/policy pairs. Repeat the same customer details across policies. Review skipped rows. Existing contacts retain permissions. Export customer and policy rows to CSV and protect the downloaded file. In Campaigns review the selected audience and personalized sample before confirming. Maximum 500 recipients per batch. Imported permission must represent real consent. An inbound STOP suppresses service and marketing messages until the owner records renewed permission.
8. For live UPI set BUSINESS_UPI_ID and BUSINESS_UPI_NAME to client-authorised details. In Policies choose Quote, enter INR, and issue a private seven-day link. Demo previews have no payable UPI link. Customers can submit a 12-digit reference. Pending requests remain reviewable after link expiry. Verify bank credit independently before approving. Rejected references require a fresh quote. Approval queues a receipt for customers with service consent. Policy issuance and renewal are separate actions. No automatic bank verification is performed.
9. Configure the Meta credentials below, WHATSAPP_APP_SECRET and WHATSAPP_VERIFY_TOKEN. Register /api/whatsapp for GET verification and signed POST messages and delivery updates. Subscribe to messages for the configured phone number. Verify templates and provider permissions before setting DEMO_MODE=false. This activates both messaging and the live UPI workflow. Never switch a database containing test customers to live mode.
10. The Vercel cron in vercel.json targets 10:00 IST daily. Set CRON_SECRET and verify a bearer-authenticated GET to /api/cron/reminders. Check 8-day owner, 7-day customer and optional 3-day customer cases and repeat the run to verify deduplication. Review Delivery, refresh after sends, and process remaining queued jobs manually if needed. A worker processes at most 500 jobs per invocation. Review Failed and Check provider results with Meta before any resend. Delivery status depends on signed provider callbacks. The history view shows the latest 500 messages and 100 activity events. Size the hosting plan and database for the actual workload.
11. Before client handover validate the public domain, HTTPS, business details, payment destination, approved devices, controlled real-number messaging and a supervised payment. Obtain written acceptance and provide account access and setup instructions. Do not put credentials in the handover archive.

## WhatsApp Business Cloud API

Use [Meta WhatsApp Manager](https://business.facebook.com/wa/manage/home/) to connect the sending business number. Set WHATSAPP_PHONE_NUMBER_ID to the numeric sender ID, WHATSAPP_ACCESS_TOKEN to a server-side token with whatsapp_business_messaging access and WHATSAPP_API_VERSION to the supported Graph version for your app, including the leading v. OWNER_WHATSAPP_NUMBER must be a separate reachable recipient. For Meta testing, verify all test recipients.

Submit the following English (US) body-only positional templates with the exact names, sample values and wording below. The locale is en_US. Use the category Meta approves for each use case, including marketing consent for announcements. Approval must be obtained in the owner's account. Use controlled test numbers before live rollout.

### customer_receipt

Hello {{1}}, Trustify confirms receipt of {{2}} for policy {{3}}. Reference: {{4}}. This receipt does not confirm policy issuance.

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

Use the insurance interest, preferred time and absolute /admin/leads URL. Only a newly inserted request triggers an owner alert. The message contains no visitor name or phone number. The visitor is never messaged automatically. In demo mode check Delivery for a preview result. For delivery, configure the approved template and WhatsApp credentials above. Delivery is best effort, with no retries. A failed notification leaves the request saved in the inbox.

### payment_received

```text
Trustify received {{1}} from {{2}} for policy {{3}}. Payment ID: {{4}}.
```

Formatted INR amount, customer name, policy number, Razorpay payment ID (in positional order).

The older Razorpay routes are retained for isolated test orders only. Leave Razorpay settings blank for the manual UPI workflow.

## Health tools and claims

Open /tools. Compare selected daily limits and related expenses for New India Assurance Arogya Sanjeevani (NIAHLIP25044V022425) and New India Mediclaim Basic (NIAHLIP25040V102425) at ₹3, ₹5 or ₹10 lakh. The embedded prospectus links identify each edition. The estimator uses annual individual base premiums for one adult aged 18–65, before discounts, taxes or loading. Its monthly figure is annual divided by 12. Verify rates and terms against current insurer documents before launch and update lib/planning.ts whenever pricing changes. The family checklist uses age, household composition and priorities locally. It does not assess eligibility.

The /claims page links to insurer resources for selected motor or health combinations. Verify routes periodically. Unverified cases point to the policy contact. Requests for assistance are separate from registration with the insurer.

## Callback requests and the lead inbox

Use Node 24 or Node 22.13+ for the local SQLite demo. For a local test, keep DEMO_MODE=true and DATABASE_URL empty with the configured localhost origin. Use fictional contact details. Local requests persist in .trustify/demo.sqlite, including across restarts. Never commit, upload or serve this folder.

1. Spend 20 focused seconds browsing Home, insurance services, health tools, Partners or About. A centred, dismissible callback form appears once per tab session. Hidden tabs, idle time after 45 seconds, open dialogs and focused form fields pause the counter. The timer lives in memory and a page reload resets the count. Session storage holds only the offer flag. Visitors can also request a call immediately from Home, a service detail page, Contact or Quote.
2. Submitting requires a name, Indian mobile number and explicit permission for a callback. The server records the chosen insurance, time preference, entry point, consent wording and submission time. The service detail page suggests the current cover. An active request with the same phone and insurance type keeps its original details. Closing or converting it allows a fresh request.
3. Sign in at /admin and open Lead pipeline (/admin/leads). Refresh to see new enquiries. Search by phone, cover or name. Open a lead card to call, change status, save notes, set a follow-up date or permanently delete an enquiry. The Due filter uses India dates. Refresh before retrying a stale edit. Monthly conversion uses the current status of retained requests grouped by creation month in India. The month selector affects only the report. Review the inbox regularly even if alerts are enabled.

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

The signed-in Clients view at /admin/clients groups won records by normalized name and phone. Each profile shows other enquiries under the same identity, private notes and matching policies from the customer repository. Check the identity before discussing a policy. Marking a lead Won does not create a policy, record payment or grant marketing consent. Reopening or deleting the final win removes that profile. Customers with policies also appear in the policy dashboard, independently of lead status.

## Search and domain launch

After ownership and HTTPS are confirmed, connect trustify.org.in as the primary domain. Set NEXT_PUBLIC_SITE_URL=https://trustify.org.in and rebuild. Redirect alternate hosts to the primary domain while preserving paths and query strings. Check login, callback submission and any existing payment URLs after switching. Verify the domain in Google Search Console, submit https://trustify.org.in/sitemap.xml and inspect the homepage. Search metadata follows the configured HTTPS origin at build time. Private routes require their own authentication or signed links regardless of robots rules.

### Pre-provisioned first login

If the database owner provisioned a one-time setup hash, use the matching private code with your normal admin password under First device setup. The database clears the hash on enrolment. Store the new recovery code offline. Without a provisioned hash the first login requires ADMIN_SETUP_CODE. Preview-only payment links use a separate derived key if PAYMENT_LINK_SECRET is absent. Configure a dedicated payment secret before live use.
