# Scent Stories — Full-Stack Fragrance Shop

**ReactJS + Spring Boot + Spring Data JPA + PostgreSQL**

Scent Stories is an online shop for a small perfume brand. Shoppers browse the collection, find a scent that matches their mood, create an account and order fragrances. The shop owner (admin) manages the catalog, scent families, orders and customer accounts from a dashboard. Every record is stored in a PostgreSQL database through a Spring Boot REST API.

---

## 1. Project definition

| | |
|---|---|
| **Problem** | Small fragrance brands often sell through social media messages and notebooks. Stock gets oversold, orders get lost, and customers cannot see what is available or follow their order. |
| **Solution** | One web app where the catalog, stock levels, customer accounts and orders all live in one database. Stock goes down automatically when someone orders and comes back when an order is cancelled. |
| **Intended users** | **Customers**: browse, filter and search fragrances, register and sign in, order from a shopping bag, follow and cancel their orders, edit their profile.<br>**Admin (shop owner)**: add, edit and delete fragrances and scent families, move orders through their statuses, see live sales and stock figures, manage customer accounts. |
| **Scope** | 5 JPA entities, 21 REST endpoints, full CRUD from React, validation on both sides, automated backend tests. Online payment is out of scope (orders are paid on delivery). |

## 2. Technologies

| Layer | Technology | Used for |
|---|---|---|
| Front end | React 19, JSX, functional components, hooks (`useState`, `useEffect`, `useContext`, custom `useApiData`) | All pages, forms, state and events |
| | React Router 7 | Page navigation (`/collection`, `/profile`, `/admin/dashboard`, …) |
| | `fetch` API (wrapper in `frontend/src/api/client.js`) | HTTP requests with JSON to the REST API |
| | CSS (`styles.css`, CSS variables) + Outfit font | One design system: collapsible sidebar, top bar, light / dark / high-contrast themes, adjustable text size, responsive layout (desktop, tablet, phone) |
| | Vite 8 · oxlint | Dev server/build · code checks |
| Back end | Java 21, Spring Boot 3.4.5 (`spring-boot-starter-web`) | REST controllers, JSON request/response |
| | Bean Validation (`spring-boot-starter-validation`) | `@NotBlank`, `@Email`, `@Size`, `@DecimalMin`, … on incoming data |
| | `spring-security-crypto` (BCrypt only) | Hashing passwords before they are saved |
| Persistence | Spring Data JPA + Hibernate | `@Entity` classes and `JpaRepository` interfaces |
| Database | PostgreSQL 18 (driver `org.postgresql`) | Stores all data |
| Testing | JUnit 5, MockMvc, H2 in-memory database | 21 automated API tests |

## 3. Architecture

```
 ┌──────────────────────────┐   HTTP + JSON    ┌──────────────────────────────────────────┐   JDBC/SQL   ┌──────────────────┐
 │  React app (Vite)        │ ───────────────▶ │  Spring Boot API                         │ ───────────▶ │  PostgreSQL      │
 │  http://localhost:5173   │ ◀─────────────── │  http://localhost:8080/api               │ ◀─────────── │  scent_stories_db│
 │                          │                  │  Controller → Service → Repository       │              │                  │
 └──────────────────────────┘                  └──────────────────────────────────────────┘              └──────────────────┘
```

The back end uses a **layered architecture**:

| Layer | Package | Job |
|---|---|---|
| Controller | `controller` | Receives HTTP requests, validates the body with `@Valid`, returns JSON and the right status code |
| Service | `service` | Business rules (stock checks, unique names, what may be deleted). `@Transactional` makes each change all-or-nothing |
| Repository | `repository` | Interfaces extending `JpaRepository`; Spring writes the SQL from method names like `existsByNameIgnoreCase` |
| Model | `model` | `@Entity` classes mapped to tables |
| DTO | `dto` | Shapes of incoming JSON (e.g. `FragranceRequest` with validation annotations) |
| Exception | `exception` | `GlobalExceptionHandler` turns every error into the same JSON format |
| Config | `config` | CORS for the React app, BCrypt bean, `DataSeeder` that inserts sample data on first start |

### Folder structure

```
webtech_react/
├── backend/                         Spring Boot API
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/scentstories/api/
│       │   ├── config/              WebConfig (CORS, BCrypt), DataSeeder
│       │   ├── controller/          ScentFamily, Fragrance, Auth, Customer, Order controllers
│       │   ├── dto/                 request records with validation rules
│       │   ├── exception/           ApiException, ErrorResponse, GlobalExceptionHandler
│       │   ├── model/               JPA entities + Role / OrderStatus enums
│       │   ├── repository/          Spring Data JPA repositories
│       │   └── service/             business logic
│       ├── main/resources/          application.properties, secrets.properties.example
│       └── test/                    MockMvc tests + H2 test configuration
├── database/
│   ├── 01_create_database.sql       creates scent_stories_db
│   └── 02_schema_and_sample_data.sql  tables, constraints and sample data
├── docs/                            demo guide, project guide, screenshots/
└── frontend/                        React front end (Vite)
    ├── src/
    │   ├── api/                     client.js (fetch wrapper) + scentApi.js (all endpoints)
    │   ├── components/              Layout (sidebar + top bar), BagDrawer, ProductCard, Modal, ConfirmDialog,
    │   │   │                        FormField, AccessibilityPanel, Icon, …
    │   │   └── admin/               dashboard tabs: Overview, Fragrance/Family/Order/Customer managers
    │   ├── context/                 AuthProvider (signed-in account), ToastProvider (messages),
    │   │                            PrefsProvider (theme + text size, saved in localStorage)
    │   ├── hooks/useApiData.js      loads API data with loading / error states
    │   ├── pages/                   one component per route
    │   ├── utils/                   form validation + formatting helpers
    │   ├── data/stories.js          journal articles (static editorial content)
    │   └── styles.css               the whole design system (themes, layout, components)
    ├── public/                      static files
    ├── index.html                   entry page
    ├── vite.config.js
    └── package.json                 npm scripts and dependencies
```

## 4. Data model (JPA entities)

```
ScentFamily 1 ───< * Fragrance 1 ───< * OrderItem * >─── 1 CustomerOrder * >─── 1 Customer
                        │
                        └── fragrance_notes (list of notes, @ElementCollection)
```

| Entity → table | Key fields and constraints | Relationships |
|---|---|---|
| `ScentFamily` → `scent_families` | `id` (IDENTITY PK), `name` unique, not null, max 40 | one-to-many `fragrances` |
| `Fragrance` → `fragrances` | `id`, `name` unique, `price` NUMERIC(10,2), `size`, `colorway`, `image`, `featured`, `stock`, `notes` (table `fragrance_notes`) | many-to-one `family` (`family_id` FK, required) |
| `Customer` → `customers` | `id`, `email` unique, `passwordHash` (BCrypt, never sent in JSON), `role` enum `CUSTOMER`/`ADMIN`, `createdAt` set by `@PrePersist` | one-to-many `orders` |
| `CustomerOrder` → `orders` | `id`, `status` enum (`PENDING`, `CONFIRMED`, `SHIPPED`, `DELIVERED`, `CANCELLED`), `total`, `shippingAddress`, `createdAt` | many-to-one `customer`; one-to-many `items` (cascade + orphan removal) |
| `OrderItem` → `order_items` | `id`, `quantity`, `unitPrice` (price at order time) | many-to-one `order`, many-to-one `fragrance` |

## 5. REST API

Base URL: `http://localhost:8080/api`. Requests and responses are JSON.

| Method | Endpoint | What it does | Success |
|---|---|---|---|
| GET | `/families` | List scent families with a fragrance count | 200 |
| GET | `/families/{id}` | One scent family | 200 |
| POST | `/families` | Create a scent family | 201 |
| PUT | `/families/{id}` | Update a scent family | 200 |
| DELETE | `/families/{id}` | Delete (refused if it still has fragrances) | 204 |
| GET | `/fragrances?familyId=&search=` | List, filter by family, or search by name | 200 |
| GET | `/fragrances/{id}` | One fragrance | 200 |
| POST | `/fragrances` | Create a fragrance | 201 |
| PUT | `/fragrances/{id}` | Update a fragrance | 200 |
| DELETE | `/fragrances/{id}` | Delete (refused if it was ever ordered) | 204 |
| POST | `/auth/register` | Create a customer account | 201 |
| POST | `/auth/login` | Check email and password | 200 / 401 |
| GET | `/customers` | List accounts | 200 |
| GET | `/customers/{id}` | One account | 200 |
| PUT | `/customers/{id}` | Update name and email | 200 |
| DELETE | `/customers/{id}` | Delete (refused for the admin or customers with orders) | 204 |
| GET | `/orders?customerId=` | All orders, or one customer's orders | 200 |
| GET | `/orders/{id}` | One order with its items | 200 |
| POST | `/orders` | Place an order (checks and reduces stock) | 201 |
| PUT | `/orders/{id}/status` | Change status (cancelling restores stock) | 200 |
| DELETE | `/orders/{id}` | Delete a cancelled or delivered order | 204 |

**Example: create a fragrance**

```http
POST /api/fragrances
Content-Type: application/json

{ "name": "Morning Pages", "description": "Neroli and white tea.", "price": 36.00, "size": "50 ml",
  "colorway": "green", "image": "https://…", "stock": 15, "featured": false,
  "notes": ["Neroli", "White tea"], "familyId": 2 }
```

**Every error has the same shape:**

```json
{ "timestamp": "2026-12-12T13:51:31", "status": 400,
  "message": "Please fix the highlighted fields",
  "errors": { "price": "Price must be at least 1.00", "colorway": "Colour must be amber, green or rose" } }
```

| Status | When |
|---|---|
| 400 Bad Request | Validation failed, invalid JSON, unknown status value, or a business rule was broken (e.g. not enough stock) |
| 401 Unauthorized | Wrong email or password |
| 404 Not Found | The record (or endpoint) does not exist |
| 409 Conflict | Duplicate name or email |
| 500 | Unexpected server error (details are logged, not shown) |

### Business rules (checked in the services)

- Scent family and fragrance names are unique, ignoring upper/lower case. Customer emails are unique too.
- A fragrance must belong to an existing scent family.
- An order needs at least one item, 1–10 bottles per fragrance, and enough stock. The **price and total come from the database**, never from the browser.
- Placing an order reduces stock. Cancelling an order puts the stock back.
- Cancelled orders cannot change again. Shipped or delivered orders cannot be cancelled.
- Only cancelled or delivered orders can be deleted.
- A family with fragrances, a fragrance that was ordered, a customer with orders, and the admin account cannot be deleted.

## 6. How to run

### Prerequisites

- **Java 21+** (tested with JDK 25) and **Maven 3.9+** (or use the included `mvnw` wrapper)
- **Node.js 20+** (tested with Node 24) and npm
- **PostgreSQL** (tested with PostgreSQL 18) running on `localhost:5432`

### Step 1: create the database

Choose one:

- **pgAdmin**: right-click *Databases* → *Create* → *Database…* → name it `scent_stories_db`.
- **psql**: `psql -U postgres -f database/01_create_database.sql`

The tables and sample data are created automatically when the back end starts (`spring.jpa.hibernate.ddl-auto=update` + `DataSeeder`). If you prefer to load them yourself, run `database/02_schema_and_sample_data.sql` inside `scent_stories_db` **before** the first start.

### Step 2: configure and start the back end

```bash
cd backend
# copy the example and put your PostgreSQL password in it (this file is git-ignored)
cp src/main/resources/secrets.properties.example src/main/resources/secrets.properties
mvn spring-boot:run          # or ./mvnw spring-boot:run  /  mvnw.cmd spring-boot:run on Windows
```

The API starts on **http://localhost:8080**. Check it at http://localhost:8080/api/fragrances.

Configuration lives in `backend/src/main/resources/application.properties`:

| Setting | Default | Change it when |
|---|---|---|
| `spring.datasource.url` | `jdbc:postgresql://localhost:5432/scent_stories_db` | your database has another host, port or name |
| `spring.datasource.username` | `postgres` (or the `DB_USERNAME` env variable) | you use another database user |
| `spring.datasource.password` | from `secrets.properties` (or the `DB_PASSWORD` env variable) | always: set your own password |
| `server.port` | `8080` | port 8080 is busy (then also update `VITE_API_URL`) |
| `app.cors.allowed-origins` | `http://localhost:5173` | the React app runs on another address |
| `app.seed.enabled` | `true` | you don't want sample data |

### Step 3: start the front end

```bash
# in a second terminal, from the project root (webtech_react/)
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. The React app calls `http://localhost:8080/api` by default. To use another URL, create a `frontend/.env.local` file containing `VITE_API_URL=http://your-host:port/api` (see `frontend/.env.example`).

### Accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@scentstories.com` | `admin123` (created by the back end on first start) |
| Customer | register your own at `/register` | at least 6 characters |

## 7. Pages

| Route | Page | API calls |
|---|---|---|
| `/` | Home: hero and featured fragrances | `GET /fragrances` |
| `/collection` | Collection with family filter chips and a search by name or note (also reachable from the top-bar search, e.g. `/collection?search=amber`) | `GET /fragrances` |
| `/scent-finder` | Pick a mood and get a matching fragrance that is in stock | `GET /fragrances` |
| `/journal` | Journal articles (static editorial content) | none |
| `/register`, `/login` | Create an account, sign in | `POST /auth/register`, `POST /auth/login` |
| Shopping bag (drawer) | Quantities limited by stock; checkout with a shipping address | `POST /orders` |
| `/profile` | Edit profile, display & accessibility settings, order history, cancel an order | `PUT /customers/{id}`, `GET /orders?customerId=`, `PUT /orders/{id}/status` |
| `/admin/login` | Admin sign-in (the account must have role ADMIN) | `POST /auth/login` |
| `/admin/dashboard` | Tabs: Overview · Fragrances (CRUD) · Scent families (CRUD) · Orders (status + delete) · Customers (list + delete) | all of the above |

### Layout and display settings

Every page shares one layout (`Layout.jsx`): a **sidebar menu** (collapsible on desktop, slide-in on phones) with the shop links and, after sign-in, "Profile & orders" or the admin "Dashboard"; and a **top bar** with a fragrance search, the **"Aa" display settings** and the shopping bag. The display settings offer **Light, Dark and High-contrast themes** and **text size from 80 % to 160 %**; the choice is stored in `localStorage` and also appears on the profile page.

## 8. Validation and user feedback

- **In the browser**: every form checks its fields before sending (required fields, email format, password length, price ≥ 1 with 2 decimals, whole-number stock ≥ 0, `50 ml` size format, `http(s)://` image URL, address length). Messages appear under each field.
- **On the server**: the same rules are checked again with Bean Validation and the services. If the server refuses a field, React shows the server's message under that field.
- **Feedback**: green toast messages after every successful save or delete, red toasts or inline messages for errors, "Loading…" spinners, "Try again" buttons when the API cannot be reached, confirmation pop-ups before deleting or cancelling, and disabled buttons for actions that the rules forbid.

## 9. Testing

### Automated back-end tests (21 tests)

```bash
cd backend
mvn test
```

The tests use an in-memory H2 database (`src/test/resources/application.properties`), so the real data is never touched.

| Test class | What it checks |
|---|---|
| `ScentFamilyApiTest` | full CRUD; blank name → 400; duplicate name (any case) → 409; family with fragrances cannot be deleted |
| `FragranceApiTest` | full CRUD with filter and search; 6 invalid fields → one message each; unknown family → 404; duplicate name → 409; text id → 400 |
| `AuthAndCustomerApiTest` | register + login; password hash never returned; wrong password → 401; invalid registration → 400; duplicate email → 409; update and delete a customer |
| `OrderApiTest` | total and stock calculated by the server; over-stock order refused; empty bag / quantity 0 → 400; cancelling restores stock and is final; unknown status → 400; only finished orders can be deleted; an ordered fragrance cannot be deleted |

### Manual test checklist (for the demonstration)

| # | Do this | Expected result |
|---|---|---|
| 1 | Stop the back end and open `/collection` | "Cannot reach the server…" message with a *Try again* button |
| 2 | Register with email `aline@bad` and password `123` | Inline error, nothing saved |
| 3 | Register with a real email, then register again with the same email | First works; second says "An account with this email already exists" |
| 4 | Add a fragrance to the bag more times than its stock | Red toast "Only N … in stock" |
| 5 | Check out with an empty address | "Enter a shipping address" |
| 6 | Check out with an address | Order appears in `/profile`; stock goes down in the admin Fragrances tab |
| 7 | Cancel the order in `/profile` | Status *Cancelled*; stock goes back up |
| 8 | Admin → Fragrances → *Add* with price 0, stock −2, image "abc" | A message under each invalid field |
| 9 | Admin → delete a fragrance that has been ordered | Red toast explaining why it cannot be deleted |
| 10 | Admin → Scent families → add "fresh" (already exists as "Fresh") | "A scent family called "fresh" already exists" |
| 11 | Change data in pgAdmin (e.g. a price), then refresh the shop | The new value appears: the app reads the database |

## 10. Screenshots

| | |
|---|---|
| Home (data from the API) ![Home](docs/screenshots/01-home.png) | Collection with filters ![Collection](docs/screenshots/02-collection.png) |
| Registration validation ![Register](docs/screenshots/03-register-validation.png) | Shopping bag and checkout ![Bag](docs/screenshots/04-bag-checkout.png) |
| Profile with saved order ![Profile](docs/screenshots/05-profile-orders.png) | Admin overview (live figures) ![Overview](docs/screenshots/06-admin-overview.png) |
| Fragrance form validation ![Validation](docs/screenshots/07-fragrance-form-validation.png) | Fragrance management ![Fragrances](docs/screenshots/08-admin-fragrances.png) |
| Scent families with duplicate-name error ![Families](docs/screenshots/09-admin-families.png) | Orders with status control ![Orders](docs/screenshots/10-admin-orders.png) |
| Customers ![Customers](docs/screenshots/11-admin-customers.png) | Phone layout ![Mobile](docs/screenshots/12-mobile-collection.png) |
| Dark theme from the "Aa" display settings ![Dark](docs/screenshots/13-dark-theme.png) | |

## 11. Known limitations

- **Sign-in is kept in the browser only.** The API checks the password at login, but it does not issue a token, so the API endpoints themselves are not protected; the admin pages are hidden by the React route guard only. A production version would add Spring Security with sessions or JWT and check the ADMIN role on the server.
- There is no online payment; orders are paid on delivery.
- Journal articles are static content in `frontend/src/data/stories.js`.
