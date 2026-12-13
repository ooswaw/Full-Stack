# Moss & Wick: Candle Store Frontend (Lab Task 11)

React + Vite frontend for the NestJS candle store API from Lab Task 10.

## Run it

1. Start the backend (LabTask-10) so it listens on `http://localhost:3006`:
   ```bash
   npm run start:dev
   ```
2. In this folder:
   ```bash
   npm install
   npm run dev          # http://localhost:5173
   ```
   If your backend uses another port, edit `.env` (`VITE_API_URL=http://localhost:3006`).
   `npm run build` creates a production build in `dist/`.

## Pages (navbar: Home, Candles, Gifts, Contact us, About us)

| Route | What it does | Backend used |
|---|---|---|
| `/` | Hero, browse-by-scent (tags from the DB), featured candles | `GET /products` |
| `/candles` | Search by name, filter by tag, sort, product cards | `GET /products` |
| `/candles/:id` | Product detail, quantity, add to cart, related candles | `GET /products/:id` |
| `/gifts` | Gift box builder: pick up to 3 candles, add a note | `GET /products` |
| `/contact`, `/about` | Store info, contact form, about page | none |
| `/register`, `/login` | Create account / log in | `POST /customers/register`, `POST /customers/login` |
| `/account` | Edit details, log out, delete account | `PATCH /customers/:id`, `DELETE /customers/:id` |
| `/cart` | Cart lines, gift wrap + note, delivery details, place order | none (see notes) |
| `/admin` | Add / edit / delete products (footer or account page link, login required) | `POST`, `PATCH`, `DELETE /products` |

## State management

React Context + `useReducer`, no extra libraries. Providers are stacked in `src/main.jsx`.

| Store | File | Holds |
|---|---|---|
| Products | `state/ProductsContext.jsx` | product list, loading/error status, create/update/delete actions, derived tag list |
| Cart | `state/CartContext.jsx` | cart lines, gift wrap + note, drawer open state, totals. Saved to `localStorage` |
| Auth | `state/AuthContext.jsx` | logged-in customer, login/register/update/delete. Saved to `localStorage` |
| Toasts | `state/ToastContext.jsx` | short confirmation and error messages |

API calls live in `src/api/client.js`. It turns NestJS validation errors (`message: string[]`) into readable text.

## Components

`Navbar`, `Footer`, `CartDrawer`, `ProductCard`, `ProductImage`, `CandleArt` (SVG candle shown when a product has no working image), `QtyStepper`, `Field`, `Toasts`, `States` (skeletons, empty and error states).

## Colours

Cafe Noir `#4C3D19`, Kombu Green `#354024`, Moss Green `#889063`, Tan `#CFBB99`, Bone `#E5D7C4`. They are CSS variables at the top of `src/styles/index.css`.

## Things to know

- **Store name and contact details** are placeholders in `src/siteConfig.js` (name "Moss & Wick", email, phone, address). Change them there. The currency prefix is also there (`Rs`).
- **Checkout and the contact form are front-end only.** The backend has no orders or messages endpoint, so "Place order" shows a confirmation and clears the cart but saves nothing. To store orders, add an `orders` table and endpoint in NestJS, then call it from `pages/Cart.jsx`.
- **Gifts** have no table in the database. The gift builder uses your existing products and stores the gift note in the cart.
- **Product images:** the seed data uses `example.com` image URLs that don't exist, so the illustrated candle shows instead. Put real image URLs in the `img` column (or via `/admin`) and they appear automatically.
- **`/admin` has no real protection.** The backend has no roles, so any logged-in customer can open it, and the product endpoints are open to anyone who calls them directly.
- **Search is done in the browser.** The API's `?search=` uses `Like`, which is case-sensitive in PostgreSQL, so "coffee" would not find "Coffee House". Switching the service to `ILike` would fix it if you prefer server-side search.


## Admin access and order checkout

Product creation, editing and deletion are restricted by the backend to accounts with the `admin` role. The admin page and navigation link are also hidden from ordinary customers, but the backend remains the security boundary.

To create an administrator, first register a normal account in the app, then use pgAdmin on the backend database:
`UPDATE customers SET role = 'admin' WHERE email = 'admin@example.com';`
Set a strong `JWT_SECRET` in the backend `.env`, restart the backend, and sign out/in again so the new admin role is included in the session.

Checkout now requires a signed-in customer and submits the cart to the backend `POST /orders` endpoint. The backend calculates prices from PostgreSQL and stores the order and item snapshots in the `orders` table. Run the backend `database/postgres-schema.sql` script before using checkout.
