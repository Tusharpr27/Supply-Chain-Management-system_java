# Supply Chain & Logistics Tracking System

A full-stack Java Spring Boot + React application for managing suppliers,
warehouses, inventory, orders, shipments, and real-time logistics tracking.

---

## Quick Start (5 minutes)

### Prerequisites
| Tool | Version | Download |
|------|---------|----------|
| Java | 17+ | https://adoptium.net |
| Maven | 3.8+ | https://maven.apache.org (or use `mvnw`) |
| Node.js | 18+ | https://nodejs.org |
| VS Code | Any | https://code.visualstudio.com |

---

### Step 1 — Open in VS Code
Double-click `supply-chain.code-workspace`
> Or: `code supply-chain.code-workspace`

---

### Step 2 — Start the Backend

Open a terminal in VS Code → select **Backend (Spring Boot)** folder:

```bash
cd backend
mvn spring-boot:run
```

Wait for: `Started SupplyChainApplication` (~20–30 seconds)

The backend runs at: **http://localhost:8080**

> **Uses H2 in-memory database by default — no database setup needed!**
> Data is auto-seeded on startup (users, suppliers, products, orders, shipments).

---

### Step 3 — Start the Frontend

Open a **second terminal** → select **Frontend (React)** folder:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at: **http://localhost:3000**

---

## Login Credentials

| Username | Password | Role |
|----------|----------|------|
| `admin` | `admin123` | Administrator |
| `manager` | `manager123` | Warehouse Manager |
| `driver1` | `driver123` | Driver |

---

## Modules

| Module | Features |
|--------|----------|
| **Dashboard** | Stats overview, charts, recent orders & shipments |
| **Suppliers** | Full CRUD — manage supplier contacts & locations |
| **Warehouses** | Manage storage locations with capacity tracking |
| **Products** | Product catalog with SKU, category, pricing |
| **Inventory** | Stock levels with low-stock alerts & reorder levels |
| **Orders** | Create orders with line items, status management |
| **Shipments** | Create shipments, assign drivers/vehicles, update status |
| **Tracking** | Search by tracking number, view full event timeline |
| **Vehicles** | Fleet management — trucks, vans, motorcycles |
| **Drivers** | Driver registry with vehicle assignments |
| **Manager Alerts** | Automatic manager notifications when inventory falls below threshold |

---

## API Endpoints

Base URL: `http://localhost:8080/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Login, returns JWT |
| GET | `/dashboard/stats` | Dashboard statistics |
| GET/POST | `/suppliers` | List / create suppliers |
| PUT/DELETE | `/suppliers/{id}` | Update / delete |
| GET/POST | `/warehouses` | List / create warehouses |
| GET/POST | `/products` | List / create products |
| GET/POST | `/inventory` | List / create inventory |
| GET | `/inventory/low-stock` | Low stock alerts |
| GET/POST | `/orders` | List / create orders |
| PATCH | `/orders/{id}/status` | Update order status |
| GET/POST | `/vehicles` | List / create vehicles |
| GET/POST | `/drivers` | List / create drivers |
| GET/POST | `/shipments` | List / create shipments |
| GET | `/shipments/track/{number}` | Public tracking lookup |
| PATCH | `/shipments/{id}/status` | Update shipment status |
| POST | `/shipments/{id}/tracking` | Add tracking event |
| GET | `/notifications/managers/{username}` | Manager notifications (all/unread) |
| GET | `/notifications/managers/{username}/unread-count` | Manager unread notification count |
| PATCH | `/notifications/{id}/read` | Mark a notification as read |

All endpoints (except `/auth/login`) require `Authorization: Bearer <token>` header.

---

## Low Inventory Auto-Notification

- Default low inventory threshold is `5` (`app.inventory.low-threshold=5`).
- When inventory quantity crosses from above-threshold to threshold-or-lower, managers are notified automatically.
- A notification record is stored in the database for each active manager.
- Optional email forwarding can be enabled by setting:
  - `LOW_STOCK_EMAIL_ENABLED=true`
  - SMTP environment variables (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`)

### Real Email Setup (Recommended)

Use `backend/email-config.example.env` as your configuration template.

1. Configure the manager email address used by seeded manager account:
    - `MANAGER_EMAIL=real.manager@yourcompany.com`
2. Configure SMTP credentials:
    - `SMTP_HOST=smtp.gmail.com`
    - `SMTP_PORT=587`
    - `SMTP_USERNAME=your-email@gmail.com`
    - `SMTP_PASSWORD=your-app-password`
3. Enable low-stock email alerts:
    - `LOW_STOCK_EMAIL_ENABLED=true`
4. (Optional) customize subject prefix:
    - `LOW_STOCK_EMAIL_SUBJECT_PREFIX=[SupplyChain-Prod]`

Windows CMD example before starting backend:

```bat
set MANAGER_EMAIL=real.manager@yourcompany.com
set LOW_STOCK_EMAIL_ENABLED=true
set SMTP_HOST=smtp.gmail.com
set SMTP_PORT=587
set SMTP_USERNAME=your-email@gmail.com
set SMTP_PASSWORD=your-app-password
set LOW_STOCK_EMAIL_SUBJECT_PREFIX=[SupplyChain-Prod]
cd backend
mvn spring-boot:run
```

Then lower any inventory item from `>5` to `<=5` to trigger a real-time email.

---

## Switch to MySQL (Optional)

Edit `backend/src/main/resources/application.properties`:

```properties
# Comment out the H2 block and uncomment MySQL:
spring.datasource.url=jdbc:mysql://localhost:3306/supply_chain?useSSL=false&serverTimezone=UTC
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.datasource.username=root
spring.datasource.password=yourpassword
spring.jpa.database-platform=org.hibernate.dialect.MySQL8Dialect

# Comment out H2 lines:
# spring.datasource.url=jdbc:h2:mem:supplychain...
```

Create the database first:
```sql
CREATE DATABASE supply_chain;
```

---

## H2 Database Console (dev only)

While backend is running: http://localhost:8080/h2-console
- JDBC URL: `jdbc:h2:mem:supplychain`
- User: `sa` / Password: *(leave blank)*

---

## Project Structure

```
supply-chain/
├── supply-chain.code-workspace    ← Open this in VS Code
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/supplychain/
│       ├── SupplyChainApplication.java
│       ├── config/        SecurityConfig, DataSeeder
│       ├── controller/    REST controllers
│       ├── dto/           Request/Response DTOs
│       ├── entity/        JPA entities
│       ├── repository/    Spring Data repos
│       ├── security/      JWT, UserDetails
│       └── service/       Business logic
└── frontend/
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── context/       AuthContext
        ├── services/      api.js (axios)
        ├── components/    Layout, UI helpers
        └── pages/         All 10 pages
```

---

## Tech Stack

**Backend:** Java 17, Spring Boot 3.2, Spring Security, JWT, Spring Data JPA, H2/MySQL, Lombok, Maven

**Frontend:** React 18, Vite, React Router 6, Axios, Recharts, Lucide Icons
