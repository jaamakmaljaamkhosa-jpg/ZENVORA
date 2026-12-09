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

Railway or another Node.js host can run the app with `npm run build` and `npm start`. Configure the PostgreSQL connection and session secret in the hosting provider's environment settings, and run `npm run db:deploy` as a release/deploy step. Without `DATABASE_URL`, the public storefront uses a clearly labeled local demonstration catalog; database-backed APIs report an unavailable service rather than pretending to connect. No deployment, billing or external account has been created by this project.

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

## Main paths

- `app/`: storefront pages, dashboards and API routes
- `components/`: reusable UI and client interactions
- `lib/`: Prisma client, session helpers, sample catalog and commission calculation
- `prisma/schema.prisma`: PostgreSQL data model
- `prisma/migrations/`: initial SQL migration

## License and product imagery

The repository does not bundle third-party product photography. Replace demonstration image URLs with seller-authorized images before production use.
