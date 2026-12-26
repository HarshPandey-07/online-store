# About the project 🏪

[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Java](https://img.shields.io/badge/Java-ED8B00.svg?style=flat&logo=openjdk&logoColor=white)](https://java.com)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F.svg?style=flat&logo=springboot&logoColor=white)](https://spring.io)
[![React](https://img.shields.io/badge/React-20232A.svg?style=flat&logo=react&logoColor=61DAFB)](https://react.dev)

A full-stack online store application built with React and Spring Boot, featuring user authentication, product management, and an admin dashboard.

## Screenshots 🖼️

### Landing Page

![Home Page](./frontend/public/Screenshot-Home_Page.png)

> _This page shows products available for users to purchase._

### Dashboard Admin

![Dashboard Admin](./frontend/public/Screenshot-Dashboard_Admin.png)

> _The main control center showing system stats and last orders for admins._

### Sidebar for Admin

![Sidebar for admin](./frontend/public/Screenshot-Sidebar_Admin.png)

> _This sidebar shows the admin navigation menu._

### Product Management Page Admin

![Product page admin](./frontend/public/Screenshot-Product_Page_Admin.png)

> _This page shows product management for admins._

## Features 💻

### User 👤

- User login & signup system
- Ordering system (cart)
- Search products

### Admin 🧑‍💻

- Admin panel
- Admin stats
- Add, edit, and delete products
- Refill stock
- Deliver and cancel orders
- Change user roles

## Frontend

- React
- Tailwind CSS
- Vite
- npm

## Backend

- Java 25
- Spring Boot
- Spring Security
- Spring Data JPA
- MySQL
- Maven

## Infrastructure/DevOps

- Docker
- Nginx

## To run the project 🚀

```bash
git clone https://github.com/HarshPandey-07/online-store.git
cd online-store
```

### Option 1: Run with Docker (Recommended)

#### Prerequisites

- Docker Desktop (Windows, macOS) or Docker Engine (Linux)

#### Start the application

Copy `.env.example` to `.env` and update your credentials.

```bash
docker compose up -d --build
```

> Once running, open **http://localhost** in your browser.

#### Stop the application

```bash
docker compose down
```

---

### Option 2: Run manually (Local development)

#### Prerequisites

- **Java 25**
- **Node.js** (v18+ recommended) & **npm**
- **MySQL**

#### Database configuration

1. Create a MySQL database (e.g., online_store).
2. Copy `firstSpring/src/main/resources/application-local.properties.example` to `application-local.properties` and update your database credentials.
3. Run the Spring Boot application once to automatically create the required database tables, roles, categories and an admin account as configured in application.properties.

#### Start the Backend

**Windows:**

```cmd
cd firstSpring
mvnw.cmd spring-boot:run
```

**macOS/Linux:**

```bash
cd firstSpring
./mvnw spring-boot:run
```

#### Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

**Optional for testing - Run with `dev` profile for backend (seeds 2,000-5,000 rows of sample data):**

```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=local,dev
```

> Once running, open **http://localhost:5173** in your browser.
