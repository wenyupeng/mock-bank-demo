# Mock Bank Demo

Mock Bank Demo is a small service-oriented banking sample with three runnable apps:

- `account-service`: account creation and account lookup API
- `balance-service`: balance and transaction API
- `client-interface`: Next.js web UI that proxies calls to both backend services

## env file
Create `.env` files in `account-service` and `balance-service` with the following content:

account-service/.env
```bash
MONGO_URI=mongodb://admin:adminpwd@localhost:27017/mock-bank?authSource=admin
PORT=3001
```

balance-service/.env
```bash
MONGO_URI=mongodb://admin:adminpwd@localhost:27017/mock-bank?authSource=admin
PORT=3002
```

client-interface/.env
```bash
MONGO_URI=mongodb://admin:adminpwd@localhost:27017/mock-bank?authSource=admin
ACCOUNT_SERVICE_URL=http://localhost:3001
BALANCE_SERVICE_URL=http://localhost:3002
PORT=3003
```

## Prerequisites

- Node.js 20 or later
- npm
- MongoDB running at `mongodb://admin:adminpwd@localhost:27017/mock-bank?authSource=admin` (if you meet error about MongoDB connection, make sure you have a user named `admin` with password `adminpwd` and a database named `mock-bank`)

## Install

Run this once for each package:

```bash
npm --prefix account-service install
npm --prefix balance-service install
npm --prefix client-interface install
```

## Development Startup

Open three terminals from the project root:

```bash
npm run dev:account
```

```bash
npm run dev:balance
```

```bash
npm run dev:client
```

Then open `http://localhost:3003/banking`.

## Build And Production Startup

Build every package from the project root:

```bash
npm run build
```

Start each compiled app in separate terminals:

```bash
npm run start:account
npm run start:balance
npm run start:client
```

## Docker Images

Build the three images from the project root:

```bash
docker build -t mock-bank-account-service ./account-service
docker build -t mock-bank-balance-service ./balance-service
docker build -t mock-bank-client-interface ./client-interface
```

Run the services with the same ports used by local development:

```bash
docker run --rm -p 3001:3001 --name mock-bank-account-service \
  -e PORT=3001 \
  -e MONGO_URI="mongodb://host.docker.internal:27017/mock-bank?authSource=admin" \
  mock-bank-account-service
```

```bash
docker run --rm -p 3002:3002 --name mock-bank-balance-service \
  -e PORT=3002 \
  -e MONGO_URI="mongodb://host.docker.internal:27017/mock-bank?authSource=admin" \
  mock-bank-balance-service
```

```bash
docker run --rm -p 3003:3003 --name mock-bank-client-interface \
  -e ACCOUNT_SERVICE_URL="http://host.docker.internal:3001" \
  -e BALANCE_SERVICE_URL="http://host.docker.internal:3002" \
  -e MONGO_URI="mongodb://host.docker.internal:27017/mock-bank?authSource=admin" \
  mock-bank-client-interface
```

Use `host.docker.internal` when MongoDB and the backend services run on the host machine. If everything runs in a Docker network, replace those URLs with the container service names.

## API Summary

- `POST /api/accounts` through `account-service`
- `GET /api/accounts/:accountId` through `account-service`
- `GET /api/balance?accountId=...` through `balance-service`
- `POST /api/balance` and `PUT /api/balance` through `balance-service`
- `GET /api/transaction?accountId=...` through `balance-service`
- `POST /api/transaction` through `balance-service`
