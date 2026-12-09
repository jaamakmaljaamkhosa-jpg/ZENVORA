# Zenvora

Zenvora is a Next.js App Router marketplace for independent sellers and international buyers. It includes a responsive storefront, PostgreSQL-backed public listings and product management, credential-based accounts, seller applications and role-restricted workspaces.

## Requirements

- Node.js 20.9 or later
- PostgreSQL 14 or later
- npm

## Run locally

1. Install dependencies:

   ```sh
   npm install
   ```

2. Create `.env` from `.env.example`. Set a reachable PostgreSQL `DATABASE_URL` and a private random `SESSION_SECRET` of at least 32 characters. For example, generate a secret with `openssl rand -base64 32`.

3. Apply the checked-in database migration and populate categories:

   ```sh
   npm run db:deploy
   npm run db:seed
   ```

   For local schema iteration, use `npm run db:migrate` instead of `db:deploy`.

4. Start the development server:

   ```sh
   npm run dev
   ```

   Visit [http://localhost:3000](http://localhost:3000).

5. Before deploying, run:

   ```sh
   npm test
   npm run typecheck
   npm run lint
   npx prisma validate
   npm run build
   ```

Railway or another Node.js host can run the app with `npm run build` and `npm start`. Provision PostgreSQL, set `DATABASE_URL` and `SESSION_SECRET` in the hosting provider's environment settings, and run `npm run db:deploy` as a release/deploy step. Run `npm run db:seed` once after the first migration to add categories and disabled country reference rows. Without `DATABASE_URL`, the public storefront uses a clearly labeled local demonstration catalog; database-backed APIs report an unavailable service rather than pretending to connect. No deployment, billing or external account has been created by this project.

## Access control and accounts

- Public registration creates buyer accounts only. Passwords are hashed with bcrypt; the signed, HTTP-only, same-site session cookie expires after seven days.
- Five consecutive incorrect passwords lock an active account for 15 minutes. Failed attempts and lockout state are stored in PostgreSQL.
- A signed-in buyer can submit a seller application. Seller access remains pending until an administrator approves it.
- Admin role is not self-selectable or granted from email input. A trusted operator must promote the first administrator directly in PostgreSQL, for example:

  ```sql
  UPDATE "User" SET role = 'ADMIN' WHERE email = 'operator@example.com';
  ```

- Seller application review is available at `/dashboard/admin`; seller and buyer dashboards require an active account and the corresponding role.
- Keep `SESSION_SECRET` private and rotate it if compromised. Use HTTPS in production.

## Commerce and integration boundaries

- Product images on the showcase catalog use public Unsplash URLs. Seller product creation accepts an HTTPS image URL; no image storage/upload service is integrated.
- With a configured database, the homepage, browse page and product detail pages show active products from approved shops. Without one, the storefront explicitly uses local demonstration products. `/api/products` returns database products and reports a service error if the database is unavailable.
- Sellers can create and edit product drafts, archive listings, and see order items and calculated completed-order earnings. Admins can approve/reject seller applications and publish, report or archive submitted products.
- The shopping bag is browser-local. Buyer addresses are stored per account and checkout validates address ownership, product visibility, currency consistency and current inventory against PostgreSQL. Checkout deliberately does not create an order or charge a customer: a real payment provider is not configured, and the API states that no order was placed.
- Orders, payments, shipments, reviews, wishlists, notifications and commissions are modeled in Prisma. Buyer order history and seller order-item views read persisted orders; order creation, refunds, fulfillment actions, review persistence and account-synced wishlists are not available until their related flows are implemented.
- `lib/commission.ts` calculates and stores a 10% platform commission only for completed order items, with a unique commission per order item to make repeated calculations idempotent. It does not process payouts. The 90% seller share is before payment fees, taxes and refunds.
- Currency and country fields are modeled, but live exchange rates and localized price conversions are not implemented. English/Urdu selection persists and updates document language/direction; primary navigation and homepage hero copy are translated, while the rest of the interface still needs complete Urdu translation and RTL review.
- No payment, mail, analytics, shipping or cloud image credentials are present or required for the local storefront. Add provider credentials only after selecting and testing those services. Do not treat a checkout validation response as an order or payment confirmation.

## Financial readiness and provider configuration

The financial schema now has country/payment-provider/method configuration, seller payout-account references, idempotent transaction/payout/refund records, exchange-rate snapshots, webhook-event deduplication, and audit-log storage. Country rows are seeded disabled; no payment providers or payment methods are configured. The schema does not itself execute or verify payments, refunds, payouts, KYC, exchange rates, or webhooks.

**No real payment or payout provider is integrated.** Checkout therefore remains unavailable and does not create an order or charge a buyer. Do not set a provider or method to `CONFIGURED`/enabled until the provider's official APIs, merchant eligibility and approvals, country-specific legal requirements, credentials, webhook signing and operational controls have been independently verified and implemented. Payment credentials belong in the deployment secret manager, not PostgreSQL or Git. Seller account records are designed to retain a provider-issued reference only; do not store bank logins, PINs, OTPs, card security codes, or raw bank details.

The seeded country/currency rows are reference data, not a declaration that Zenvora can legally operate or accept a particular payment method in those markets. Seller applications draw country choices from those database rows; further countries can be added as data, but there is not yet an admin UI for country/provider configuration. The read-only `/api/payment-methods?country=XX` endpoint and seller payment status/history page expose only methods whose country, method and provider are all enabled and marked configured. No methods are seeded, so results are empty until verified provider integrations are implemented and configured. Buyer checkout payment selection, hosted onboarding, payout-account changes and payout execution are not implemented.

## Railway operations

- Required runtime variables: `DATABASE_URL` (Railway PostgreSQL connection string) and `SESSION_SECRET` (at least 32 characters). No payment-provider or image-storage variables are currently consumed by the application.
- Build/start: `npm run build` and `npm start`. Run `npm run db:deploy` as a release step before serving traffic; run `npm run db:seed` only when initializing reference data.
- Backups: enable and verify PostgreSQL backups in the hosting provider. Before risky schema changes, also create an encrypted `pg_dump` backup; periodically test restoring it into a separate database. Never commit backup files or credentials.
- Recovery: provision a replacement PostgreSQL database, restore the latest verified backup, set its `DATABASE_URL` and the existing `SESSION_SECRET`, run `npm run db:deploy`, then validate application health before directing traffic to it.
- No production deployment, paid service, or external provider account has been created or tested by this repository.

## Main paths

- `app/`: storefront pages, dashboards and API routes
- `components/`: reusable UI and client interactions
- `lib/`: Prisma client, session helpers, sample catalog and commission calculation
- `prisma/schema.prisma`: PostgreSQL data model
- `prisma/migrations/`: additive PostgreSQL migrations

## License and product imagery

The repository does not bundle third-party product photography. Replace demonstration image URLs with seller-authorized images before production use.
