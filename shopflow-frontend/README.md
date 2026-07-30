# ShopFlow — POS & Inventory Frontend

A mobile-first React frontend for the ShopFlow POS & Inventory API.

## Stack
- React + Vite
- React Router
- Axios (single instance with a JWT interceptor in `src/api/client.js`)
- Tailwind CSS

## Setup

```bash
npm install
npm run dev
```

The app expects the ShopFlow API to be running at `http://127.0.0.1:8000`
(see `src/api/client.js` — `BASE_URL` — if you need to point elsewhere).

## Structure

```
src/
  api/client.js        Axios instance, auth header interceptor, 401 handling
  context/AuthContext.jsx   Login/register/logout, current user
  components/           Shared UI: Layout (nav), Modal, ConfirmDialog, Field, etc.
  pages/                 One file per screen (Dashboard, Products, Billing, ...)
  utils/format.js        Currency/date formatting helpers
```

## Notes
- Protected routes redirect to `/login` when logged out; a 401 from the API
  clears the token and does the same.
- Billing (POS) is the core screen: search adds items to a running "receipt"
  cart, with a fixed total/Generate Bill bar at the bottom for one-handed use.
- Not included yet (by design, per the brief): offline mode, barcode scanner
  hardware integration, PDF invoice export, employee/role-based views.
