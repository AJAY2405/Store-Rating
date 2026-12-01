# Storefront Ratings
Express + PostgreSQL API, React (Vite) frontend.

## 1. Database
    createdb store_ratings

## 2. Backend
    cd backend
     npm i
     .env file: [
           PORT=5000
           DATABASE_URL=
           JWT_SECRET=
           JWT_EXPIRES_IN=
           CLIENT_ORIGIN=
           ADMIN_EMAIL=admin@example.com
           ADMIN_PASSWORD=Admin@12345


     ]
    npm run dev               # http://localhost:5000

## 3. Frontend
    cd frontend
    .env :[
        VITE_API_URL=http://localhost:5000/api
    ]
    npm install
    npm run dev              
    http://localhost:5173

First admin login: the ADMIN_EMAIL / ADMIN_PASSWORD from backend/.env
(default admin@example.com / Admin@12345).
