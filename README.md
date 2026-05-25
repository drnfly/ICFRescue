# ICF Rescue

Takeoff, estimating, and full-service ICF build delivery for DIYers in over their head.

## Quick Start with Docker

```bash
docker compose up -d
```

Open http://localhost:3000

## Without Docker

```bash
npm install
node server.js
```

## API

- `POST /api/lead` — Submit a project lead
- `GET /api/leads` — View submitted leads (admin)