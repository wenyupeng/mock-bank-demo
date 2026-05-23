# client-interface

`client-interface` is the Next.js UI for Mock Bank Demo. It runs on `http://localhost:3003` and proxies banking requests to `account-service` and `balance-service` through local Next.js API routes.

## Scripts

```bash
npm run dev
npm run build
npm run start
```

## Environment

```bash
MONGO_URI=mongodb://admin:adminpwd@localhost:27017/mock-bank?authSource=admin
ACCOUNT_SERVICE_URL=http://localhost:3001
BALANCE_SERVICE_URL=http://localhost:3002
```

## Pages

- `/`: home page
- `/user`: existing user workflow
- `/banking`: account, balance, and transaction workspace

## Local API Routes

- `GET /api/accounts?accountId=...`
- `POST /api/accounts`
- `GET /api/balance?accountId=...`
- `POST /api/balance`
- `PUT /api/balance`
- `GET /api/transactions?accountId=...`
- `GET /api/transactions?transactionId=...`
- `POST /api/transactions`
