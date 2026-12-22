# Smartroute

Bus levy payments for Lusaka minibus drivers, built with Next.js and Supabase.

Drivers register their bus and get a QR code to stick on it. Scanning the QR shows whether the levy is paid. The council sees every bus on one dashboard.

**Try the demo:** [driver page](https://mboma888.github.io/smartroute/) · [council dashboard](https://mboma888.github.io/smartroute/council.html). The demo is a separate set of plain web pages in `docs/`. It has no server or database, the payments are simulated and the data is made up. It shows the planned payment flow, which the real app does not have yet.

**Status: working prototype, not in use by real drivers or by the council.** Registration, QR codes, levy status and the dashboard work against a real database. Payments and logins are not built yet.

This is an independent project by David Mboma, built with Claude as an AI coding assistant. It is not connected to or endorsed by Lusaka City Council.

## Timeline
- January 2026: the idea.
- October 2026: first presented, at the Zambia AfroCities Café, an Ubuntu AI Community event.
- December 2026: prototype built and shown at the Grok Bot Lusaka Meetup.

## What works in the app now
- `/register`: a driver registers their bus. Details are checked and saved to the database. The same plate cannot be registered twice.
- `/register/done/<bus>`: shows the bus's own QR code to print and stick on the bus.
- `/pay/<qr-token>`: the page the QR opens. Shows the driver, the bus, the amount due and whether the current week or month is paid.
- `/council`: totals, every bus, paid/unpaid, and Verify / Reject buttons for new drivers.

## What the app does not do yet
- **No payments.** The "Pay now" button is switched off and no mobile money company is connected. The app never creates a payment, so every bus shows as unpaid unless you add a test row to the `payments` table yourself.
- **No logins.** Anyone who can open `/council` can see drivers' names and phone numbers and verify or reject them. Run it on your own machine with made-up data only, and do not put it online with real people's details until logins are done.
- **Verification is only a label.** A bus's QR page opens before the council has verified the driver, and it says "Waiting for council check".
- **No receipts, SMS or live charts.** They are in the next phases below.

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

The tests do not cover the pages or the database.

GitHub Actions (`.github/workflows/ci.yml`) runs lint, the type check and the tests on every push and pull request.

## Folder guide
- `src/app/` pages. Each folder is a web address.
- `src/app/*/actions.ts` server code that saves to the database.
- `src/lib/` shared helpers: database client, phone network detection, levy periods, form rules (`validation.ts`).
- `docs/` the demo pages, served by GitHub Pages.
- `tests/` automated tests.
- `supabase/migrations/` the database tables.

## Next phases
3. Logins: drivers by phone + SMS code, council officers by email. Lock the council page.
4. Payments: MTN MoMo and Airtel Money sandboxes first, real money last.
5. Dashboard charts and an unpaid-bus list for enforcement.
6. PDF receipts, then put it online (Vercel).
