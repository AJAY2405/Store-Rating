# Storefront Ratings

Express + PostgreSQL API, React (Vite) frontend.

## 1. Database
    createdb store_ratings

## 2. Backend
    cd backend
    cp .env.example .env      # edit DATABASE_URL and JWT_SECRET
    npm install
    npm run db:init           # creates tables and the first admin
    npm run dev               # http://localhost:5000

## 3. Frontend
    cd frontend
    cp .env.example .env
    npm install
    npm run dev               # http://localhost:5173

First admin login: the ADMIN_EMAIL / ADMIN_PASSWORD from backend/.env
(default admin@example.com / Admin@12345).
