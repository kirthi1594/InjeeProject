# BookShelf Manager

A full-featured **Book Library Management System** built with React. Supports two roles — **Admin** and **User** — with complete book CRUD, borrowing workflow, stock tracking, and role-based access control.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Setup & Installation](#setup--installation)
- [Running the Project](#running-the-project)
- [API Configuration](#api-configuration)
- [Routes](#routes)
- [Application Flow](#application-flow)
  - [Admin Flow](#admin-flow)
  - [User Flow](#user-flow)
- [Role-Based Access](#role-based-access)
- [API Endpoints](#api-endpoints)

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, React Router v7 |
| **Build Tool** | Vite 7 |
| **Backend / Database** | Injee (Docker) — instant REST database |
| **Styling** | Plain CSS (custom design system) |
| **State Management** | React Context API (Auth + Toast) |
| **HTTP Client** | Native `fetch` API |

---

## Project Structure

```
bookshelf-react/
├── public/
└── src/
    ├── api/
    │   └── api.js              # API client, helper functions, constants
    ├── components/
    │   ├── Layout.jsx           # Protected route wrapper + AdminGuard
    │   ├── Sidebar.jsx          # Navigation sidebar
    │   ├── Topbar.jsx           # Page header bar
    │   ├── BookCard.jsx         # Book grid/list card
    │   ├── StatCard.jsx         # Dashboard stat widget
    │   ├── Modal.jsx            # Reusable modal dialog
    │   └── Spinner.jsx          # Loading indicator
    ├── context/
    │   ├── AuthContext.jsx      # Global auth state (user, login, logout)
    │   └── ToastContext.jsx     # Global toast notifications
    ├── pages/
    │   ├── Auth.jsx             # Login & Register
    │   ├── Dashboard.jsx        # Stats + recent activity
    │   ├── Books.jsx            # Book listing with search/filter/sort
    │   ├── BookDetail.jsx       # Single book view + borrow/delete
    │   ├── BookForm.jsx         # Add / Edit book form (admin)
    │   ├── Borrows.jsx          # All borrow records manager (admin)
    │   └── MyBorrows.jsx        # Current user's borrow history
    ├── styles/
    ├── App.jsx                  # Router and route definitions
    └── main.jsx                 # React entry point
```

---

## Prerequisites

Before running this project, make sure you have:

- **Node.js** v18 or higher
- **npm** v9 or higher
- **Docker** (to run the Injee backend)

---

## Setup & Installation

### Step 1 — Start the Backend (Injee)

Injee is the backend REST database. Run it via Docker:

```bash
docker run -p 4125:4125 \
  -v $(pwd)/files:/app/files \
  -v $(pwd)/views:/app/views \
  -v $(pwd)/backups:/app/backups \
  -v $(pwd)/mocks:/app/mocks \
  mindaslab/injee:0.16.0
```

Verify the backend is running:
```bash
curl http://localhost:4125/
# Expected response: Hello World
```

### Step 2 — Install Frontend Dependencies

```bash
cd bookshelf-react
npm install
```

### Step 3 — Start the Frontend

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

---

## Running the Project

Both services must be running at the same time:

| Service | Command | URL |
|---|---|---|
| Backend (Injee) | `docker run ...` | `http://localhost:4125` |
| Frontend (Vite) | `npm run dev` | `http://localhost:5173` |

Other available npm scripts:

```bash
npm run build     # Production build
npm run preview   # Preview production build locally
npm run lint      # Run ESLint
```

---

## API Configuration

The API base URL is configured in [src/api/api.js](src/api/api.js):

```js
const BASE = 'http://localhost:4125/api';
```

All CRUD endpoints are prefixed with `/api/`. Authentication uses a client-side match against the users collection since Injee does not have a built-in auth endpoint.

Token (if any) is stored in `localStorage` under the key `bm_token`.
User object is stored under `bm_user`.

---

## Routes

| Path | Page | Access |
|---|---|---|
| `/auth` | Login / Register | Public |
| `/` | Dashboard | All logged-in users |
| `/books` | Browse Books | All logged-in users |
| `/books/:id` | Book Detail | All logged-in users |
| `/my-borrows` | My Borrow History | All logged-in users |
| `/books/new` | Add Book Form | Admin only |
| `/books/:id/edit` | Edit Book Form | Admin only |
| `/borrows` | Borrow Manager | Admin only |

Unauthenticated users are redirected to `/auth`.
Non-admin users accessing admin routes are redirected to `/`.

---

## Application Flow

### Admin Flow

```
Register (role: admin)
    │
    ▼
Login → Dashboard
    │
    ├── Add Books  (/books/new)
    │       └── Fill title, author, ISBN, genre, year, price, stock → Save
    │
    ├── Edit Books  (/books/:id/edit)
    │       └── Modify any field → Save
    │
    ├── Delete Books  (/books/:id)
    │       └── Click Delete → Confirm modal → Book removed
    │
    ├── Browse Books  (/books)
    │       └── Search by title/author (q=)
    │       └── Filter by genre
    │       └── Sort by title, year, price
    │       └── Grid / List view toggle
    │
    └── Borrow Manager  (/borrows)
            └── View all borrow records across all users
            └── Filter by status (Borrowed / Returned)
            └── Mark any active borrow as Returned (with return date)
```

**Admin cannot borrow books** — the Borrow button is hidden for admin accounts.

---

### User Flow

```
Register (role: user)
    │
    ▼
Login → Dashboard
    │
    ├── Browse Books  (/books)
    │       └── Search, filter by genre, sort
    │       └── Click book → Book Detail
    │
    ├── Borrow a Book  (/books/:id)
    │       └── Click "Borrow This Book"
    │       └── Borrow modal: confirm date → Confirm
    │       └── Borrow record created in DB
    │       └── Book stock decremented in DB
    │
    └── My Borrows  (/my-borrows)
            └── View own borrow history only
            └── Filter by Active / Returned
            └── Click Return → status updated to 'returned'
            └── Return date recorded
```

---

## Role-Based Access

### What Admin Can Do

| Feature | Admin |
|---|---|
| Register / Login | ✅ |
| View Dashboard | ✅ |
| Browse Books | ✅ |
| Add a Book | ✅ |
| Edit a Book | ✅ |
| Delete a Book | ✅ |
| Borrow a Book | ❌ |
| View all borrow records | ✅ |
| Mark any borrow as returned | ✅ |
| View My Borrows | ❌ (N/A) |

### What User Can Do

| Feature | User |
|---|---|
| Register / Login | ✅ |
| View Dashboard | ✅ |
| Browse Books | ✅ |
| Add / Edit / Delete a Book | ❌ |
| Borrow a Book | ✅ (if in stock) |
| View own borrow history | ✅ |
| Mark own borrow as returned | ✅ |
| View all users' borrows | ❌ |

---

## API Endpoints

All endpoints are served by Injee at `http://localhost:4125/api`.

### Books

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/books` | Get all books |
| `GET` | `/api/books?q=keyword` | Search books by title/author |
| `GET` | `/api/books/:id` | Get single book |
| `POST` | `/api/books` | Create a new book (admin) |
| `PUT` | `/api/books/:id` | Update a book (admin) |
| `DELETE` | `/api/books/:id` | Delete a book (admin) |

### Users & Auth

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/users` | Register a new user |
| `GET` | `/api/users` | Get all users (used for login match) |

> **Login** is handled client-side: all users are fetched and matched by `email` + `password`.

### Borrows

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/borrows` | Get all borrow records |
| `POST` | `/api/borrows` | Create a borrow record |
| `PUT` | `/api/borrows/:id` | Update borrow (mark returned) |

### Borrow Record Shape

```json
{
  "id": "uuid",
  "book_id": "uuid",
  "user_id": "uuid",
  "borrow_date": "2026-02-19",
  "return_date": "2026-02-25",
  "status": "borrowed | returned"
}
```

### Book Record Shape

```json
{
  "id": "uuid",
  "title": "Clean Code",
  "author": "Robert Martin",
  "isbn": "978-0132350884",
  "genre": "Tech",
  "year": 2008,
  "price": 500,
  "stock": 5,
  "cover_url": "https://...",
  "description": "...",
  "created_at": "2026-02-19T07:00:00Z",
  "updated_at": "2026-02-19T07:00:00Z"
}
```
