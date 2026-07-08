# Smart Healthcare Backend

Production-ready backend for Smart Health Centre Management System using Node.js, Express, TypeScript, PostgreSQL, Prisma, JWT auth, RBAC, Swagger, Socket.IO, and Docker.

## Features
- Clean architecture-inspired modular layers (controllers/services/repositories/middleware)
- Full REST modules: auth, users, doctors, patients, departments, appointments, prescriptions, reports, billing/payments, notifications, dashboard
- JWT access/refresh auth + RBAC + password/email token flows
- Prisma PostgreSQL schema with normalized relations and seed data
- File uploads (Multer), PDF generation (PDFKit), email (Nodemailer), realtime notifications (Socket.IO)
- Security: Helmet, CORS, rate limit, HPP, sanitization
- Logging with Winston + Morgan
- Swagger docs at `/api/docs`
- Docker + docker-compose
- Jest + Supertest test suite

## Folder Structure
```text
backend/
├── prisma/
├── src/
├── tests/
├── .env.example
├── docker-compose.yml
├── Dockerfile
├── package.json
└── README.md
```

## Setup
```bash
cd backend
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

## Docker
```bash
cd backend
docker-compose up --build
```

## Testing
```bash
npm test
```

## API docs
- Swagger UI: `http://localhost:4000/api/docs`
