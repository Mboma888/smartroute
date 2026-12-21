# Smartroute

Bus levy payments for Lusaka minibus drivers, built with Next.js and Supabase.

## What works now (phases 1 and 2)
- `/register`: a driver registers their bus. Details are checked and saved to the database.
- `/register/done/<bus>`: shows the bus's own QR code to print and stick on the bus.
- `/pay/<qr-token>`: the page the QR opens. Shows the driver, the bus and whether this week's or month's levy is paid. The Pay button comes in phase 4.
- `/council`: council dashboard with totals, every bus, paid/unpaid, and Verify / Reject buttons for new drivers.

## Run it on your laptop
1. Install Node.js 22 or newer from https://nodejs.org
2. Make a free project at https://supabase.com
3. In Supabase open **SQL Editor**, paste everything in `supabase/migrations/0001_init.sql`, and press **Run**.
4. Copy `.env.example` to `.env.local` and fill in the values from Supabase **Project Settings > API**.
5. In this folder run:
   ```
   npm install
   npm run dev
   ```
6. Open http://localhost:3000

## Tests
Run `npm test`. The tests in `tests/` check the rules that money depends on:
- phone numbers are cleaned up and matched to MTN, Airtel or Zamtel
- weekly levy periods run Monday to Sunday and monthly periods cover the calendar month (leap years too)
- the registration form rejects bad NRCs, plates, names and routes, and only allows weekly or monthly plans

GitHub Actions (`.github/workflows/ci.yml`) runs lint, the type check and the tests on every push and pull request.

## Folder guide
- `src/app/` pages. Each folder is a web address.
- `src/app/*/actions.ts` server code that saves to the database.
- `src/lib/` shared helpers: database client, phone network detection, levy periods, form rules (`validation.ts`).
- `tests/` automated tests.
- `supabase/migrations/` the database tables.

## Next phases
3. Logins: drivers by phone + SMS code, council officers by email. Lock the council page.
4. Payments: MTN MoMo and Airtel Money sandboxes first, real money last.
5. Dashboard charts and an unpaid-bus list for enforcement.
6. PDF receipts, then put it online (Vercel).
