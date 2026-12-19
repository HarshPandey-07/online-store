# About the project 🏪

[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Java](https://img.shields.io/badge/Java-ED8B00.svg?style=flat&logo=openjdk&logoColor=white)](https://java.com)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F.svg?style=flat&logo=springboot&logoColor=white)](https://spring.io)
[![React](https://img.shields.io/badge/React-20232A.svg?style=flat&logo=react&logoColor=61DAFB)](https://react.dev)

A Store for managing products with a dashboard and ordering system for users.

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

## To run the project 🚀

### Configure `application-local.properties`

- Sample already provided to `application-local.properties.example` in the `firstSpring/src/main/resources` location.

### Database configuration

1. Create a database. example `online_store`.
2. Configure db credentials in `application-local.properties`.
3. Run the Spring Boot application once to automatically create the required database tables, roles, categories and an admin account as configured in application.properties.

### To run with dev profile for backend

```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=local,dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

Windows

```cmd
cd firstSpring
mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=local
```

MacOS/Linux

```bash
cd firstSpring
./mvnw spring-boot:run -Dspring-boot.run.profiles=local
```
