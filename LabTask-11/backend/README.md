# Candle Store – NestJS Lab Task 08

NestJS REST API for the existing candle e-commerce store. The application uses TypeScript, NestJS controllers/services/modules, DTO validation, TypeORM and a local SQL.js database.

## Run

```bash
npm install
npm run start:dev
```

The API runs at `http://localhost:3006` by default. The SQL.js database is saved in the `database` location.

## Request lifecycle

`Client -> HTTP route -> Controller -> DTO validation (global ValidationPipe) -> Service -> TypeORM Repository -> Entity/Database -> HTTP response`

- **Controller:** maps HTTP methods and URL paths to application methods.
- **DTO:** defines and validates the request body.
- **ValidationPipe:** transforms input, strips no unknown properties (rejects them), and returns 400 for invalid requests.
- **Service:** contains business logic and handles errors.
- **Repository:** performs database operations.
- **Entity:** defines the database table structure.
- **Module:** registers controllers, providers and repositories.

## Products API

Base URL: `http://localhost:3006/products`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/products` | List products |
| GET | `/products?search=matcha` | Search by product name |
| GET | `/products?tag=drink` | Filter by tag |
| GET | `/products/:id` | Get one product |
| POST | `/products` | Create a product |
| PATCH | `/products/:id` | Update product fields |
| DELETE | `/products/:id` | Delete a product |

Example POST body:

```json
{
  "name": "Vanilla Latte Candle",
  "desc": "A warm coffee-inspired scented candle.",
  "price": 18,
  "tag": "coffee",
  "img": "https://example.com/vanilla-latte.jpg"
}
```

## Customers API

Base URL: `http://localhost:3006/customers`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/customers/register` | Register a customer |
| POST | `/customers/login` | Verify customer credentials |
| GET | `/customers` | List customers |
| GET | `/customers/:id` | Get customer |
| PATCH | `/customers/:id` | Update customer profile |
| DELETE | `/customers/:id` | Delete customer |

Registration body:

```json
{
  "name": "Ayesha",
  "email": "ayesha@example.com",
  "password": "password123",
  "phone": "03001234567",
  "address": "Islamabad"
}
```

Login body:

```json
{
  "email": "ayesha@example.com",
  "password": "password123"
}
```

Passwords are hashed with bcrypt before storage and are never included in customer API responses. Login currently verifies credentials and returns the customer profile; JWT sessions and route authorization are not included in this lab implementation.

## Test requests

Use Postman, Thunder Client or curl. Example:

```bash
curl http://localhost:3006/products
```

Create a product:

```bash
curl -X POST http://localhost:3006/products -H "Content-Type: application/json" -d "{"name":"Iced Coffee Candle","desc":"Coffee scented candle","price":16,"tag":"coffee"}"
```

Invalid request bodies return HTTP 400. Missing records return HTTP 404. Duplicate customer email returns HTTP 409. Invalid login returns HTTP 401.

## Important note

This is a lab/demo implementation. It keeps the existing SQL.js database configuration. For a deployed multi-user store, use PostgreSQL, configure environment variables, add JWT authentication/authorization and protect administrative/customer routes.


## Roles, product administration and orders

- Public visitors can browse products. Creating, editing and deleting products requires an authenticated account with the `admin` role; the API enforces this (not just the React page).
- New registrations always receive the `customer` role. Customers cannot assign themselves the admin role.
- After registering the account that should administer the shop, run this in pgAdmin against `candle_store` (replace the email):
  `UPDATE customers SET role = 'admin' WHERE email = 'admin@example.com';`
- Set `JWT_SECRET` in `.env` to a long random value of at least 32 characters. Restart the API after changing it, then sign out and sign in again to receive a role-bearing session token.
- Run `database/postgres-schema.sql` in pgAdmin to create/upgrade the customer and order tables. Orders are saved in PostgreSQL with a unique reference, customer, delivery details, item/price snapshots, total, gift options, status and timestamp.
- Checkout requires a signed-in customer. The server calculates order totals from current database product prices rather than trusting prices sent by the browser. Customers can view only their own orders at `GET /orders`; admins can view all orders at `GET /orders/admin/all`.
