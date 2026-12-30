# Trustify implementation handover

This package is a local update based on GitHub revision f0aa8dc. It has no credentials or database contents. It does not apply migrations on app startup. Follow README.md for setup, template text and handover checks.

## Existing Trustify installation

1. Back up the database and test a separate staging project. Keep existing leads and the existing DATABASE_URL private. Use Node 24 and run `npm ci` from the extracted app folder.
2. Provide the staging database connection through a private .env.local file or the shell. For a new database run `npm run setup:leads`. For an existing leads installation leave its table in place. Run `npm run setup:office` to create the private schema. If you apply migrations/001_office.sql directly through a SQL editor, wrap it in a transaction. Review the role grants in README.md.
3. Keep DEMO_MODE=true. Supply ADMIN_SETUP_CODE for first enrolment, ADMIN_PASSWORD, PAYMENT_LINK_SECRET, SESSION_SECRET, CRON_SECRET and the correct NEXT_PUBLIC_SITE_URL. Do not use production credentials in staging.
4. Run `npm test`, `npm run build`, and `npm start`. Confirm sign-in at /admin and save your one-time recovery code. The first login requires both password and setup code. Future new devices need owner approval. Verify the existing lead inbox before accepting new enquiries.
5. Review the application on staging and approve deployment separately. Apply the database migration before publishing the new dashboard. The running site is unaffected until you deploy.

## Testing record

The production build and standalone TypeScript checks passed. All 21 tests passed with the optional integration case enabled against disposable local PostgreSQL over TLS. The integration test is skipped in regular test runs. It exercises policy changes, duplicate reminders, import, campaign permissions, receipt approval, STOP, signed status updates and revoked access.

A local Chromium session exercised the first login, second browser rejection, approval, revocation, Excel upload, creation of a signed quote, submission of a synthetic UTR, manual approval, mobile layout at 390 px and recovery logout. The database schema was also applied twice on a disposable database.

## Live acceptance still required

- Verify Meta template approvals, signed webhook registration, owner alerts, customer reminders and recipient delivery callbacks with authorised test numbers.
- Confirm the business UPI ID and recipient name with the client. Verify an authorised test payment against bank credit. A submitted reference alone proves nothing.
- Confirm the scheduled job with the actual host, restore a backup, verify roles, check the domain and HTTPS, and review data retention with the owner.
- No live email, WhatsApp send, payment, bank verification or production database migration was performed. The dashboard is intended for a small owner team. Use batches up to 500 and monitor the queue.
