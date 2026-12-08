# Sahulat Frontend (React + Vite + Tailwind)

## Setup
1. `npm install`
2. Copy `.env.example` to `.env`. Set `VITE_API_URL` to your backend URL (e.g. `http://localhost:5000/api`).
3. `npm run dev` and open http://localhost:5173

Test logins (after running the backend seed): `customer@sahulat.test`, `provider@sahulat.test`, `admin@sahulat.test`. Password: `Password123!`

## Deploy on Vercel
1. Import this folder as a Vercel project. Framework preset: Vite.
2. Add the environment variable `VITE_API_URL` = `https://<backend>.vercel.app/api`
3. Redeploy after changing any `VITE_` variable.
4. On the backend, set `CLIENT_URL` to this frontend's URL (no trailing slash).

## Notes
- Live updates use polling (every 5 to 10 seconds), not Socket.IO.
- The JWT is kept in localStorage for simplicity.
- The backend checks all roles and ownership. The frontend only hides buttons.

## AI tools used
Declare here: (fill in before submission)
