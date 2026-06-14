# BookStore Management App

Full-stack CRUD application — Spring Boot 3 backend + React (Vite) frontend.

## Tech Stack

- **Backend**: Java 17, Spring Boot 3, Spring Security (JWT), MySQL, Swagger/OpenAPI
- **Frontend**: React 18, TypeScript, Vite, Bootstrap 5, Axios, React Router v6, Redux Toolkit

## Running the App

### Backend

```bash
cd backend
mvn spring-boot:run
```

Runs on http://localhost:8080

Swagger UI: http://localhost:8080/swagger-ui.html

> **MySQL required**: Make sure MySQL is running locally on port 3306. The database `bookstoredb` is created automatically. Update credentials in `backend/src/main/resources/application.properties` if needed.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on http://localhost:3000

## Default Credentials

| Username | Password | Role  |
| -------- | -------- | ----- |
| admin    | admin123 | ADMIN |
| user     | user123  | USER  |

## Features

- JWT authentication with role-based access (ADMIN / USER)
- ADMIN: full CRUD on books
- USER: read-only access
- Pagination (8 books per page)
- Search by title/author, filter by category
- Form validation (frontend + backend)
- Toast notifications for all actions
