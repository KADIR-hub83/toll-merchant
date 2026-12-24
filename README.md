# Toll Desk: Merchant Panel (Next.js + Tailwind)

Folders: `backend/` (API + database scripts) and this Next.js app.

## Run
```
cd backend && docker compose up -d && cp .env.example .env && npm install && npm run migrate && npm run seed && npm run dev
npm install
cp .env.example .env.local
npm run dev                    # http://localhost:3002
```
Demo login (with `SEED_DEMO=true`): `demo.merchant` / `Merchant@12345`. Real merchants are created from the Super Admin panel.

Pages: Dashboard (date presets + custom range), Toll booths, Employees, Reports (filters, pagination, search, CSV export, print), Toll rates, Subscription (view-only live countdown).
When the subscription expires the panel stays readable, shows a warning, and the server refuses every new collection.
