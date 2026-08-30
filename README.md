# IDX Property Search

A full-stack property search application (Zillow/Redfin-style) built on real MLS/RETS
listing data. Browse listings, filter and paginate, view property details with photo
galleries, maps, and open house schedules, and save favorites.

## Tech Stack

- **Frontend:** React (Create React App), React Router, Context API
- **Backend:** Node.js, Express 5, mysql2
- **Database:** MySQL 8 (via Docker)
- **Testing:** Jest + React Testing Library (frontend), Jest + Supertest (backend)

## Architecture

```
React (localhost:3000)  ->  Express REST API (localhost:5000)  ->  MySQL (localhost:3306)
```

The React dev server proxies API requests to the Express server, which queries MySQL
through a connection pool.

## Prerequisites

- Node.js 18+
- Docker Desktop
- Git

## Getting Started

### 1. Database (MySQL in Docker)

Start a MySQL 8 container:

```bash
docker run --name idx-mysql-local \
  -e MYSQL_ROOT_PASSWORD=<your-password> \
  -e MYSQL_DATABASE=rets \
  -p 3306:3306 \
  -d mysql:8
```

Load the listing data. The dumps in `sql/` are large (hundreds of MB) and are **not
committed** to the repo — obtain them separately, then import:

```bash
docker exec -i idx-mysql-local mysql -uroot -p<your-password> rets < sql/rets_property.sql
docker exec -i idx-mysql-local mysql -uroot -p<your-password> rets < sql/rets_openhouse.sql
```

### 2. Backend

```bash
cd backend
npm install
```

Create a `backend/.env` file:

```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=<your-password>
DB_NAME=rets
```

Start the server:

```bash
npm run dev     # nodemon with auto-reload
# or
npm start
```

The API runs at http://localhost:5000. Verify it with the health check:
http://localhost:5000/api/health

### 3. Frontend

```bash
cd frontend
npm install
```

Create a `frontend/.env` file:

```
REACT_APP_GOOGLE_MAPS_API_KEY=<your-google-maps-embed-api-key>
```

Start the dev server:

```bash
npm start
```

The app runs at http://localhost:3000 and proxies API calls to the backend on :5000.

## API Endpoints

| Method | Endpoint                          | Description                              |
| ------ | --------------------------------- | ---------------------------------------- |
| GET    | `/api/health`                     | Database connectivity check              |
| GET    | `/api/properties`                 | List properties with filters + paging    |
| GET    | `/api/properties/:id`             | A single property by listing ID          |
| GET    | `/api/properties/:id/openhouses`  | Open house events for a property         |

**Query parameters** for `GET /api/properties`:

| Param      | Description                              |
| ---------- | ---------------------------------------- |
| `city`     | Filter by city (case-insensitive)        |
| `zipcode`  | Filter by ZIP code                       |
| `minPrice` | Minimum price                            |
| `maxPrice` | Maximum price                            |
| `beds`     | Minimum bedrooms                         |
| `baths`    | Minimum bathrooms                        |
| `limit`    | Results per page (1–100, default 20)     |
| `offset`   | Rows to skip for pagination (default 0)  |

## Testing

**Backend** (Jest + Supertest, mocked DB):

```bash
cd backend
npm test
npm run test:coverage
```

**Frontend** (Jest + React Testing Library):

```bash
cd frontend
CI=true npm test -- --coverage --watchAll=false
```

## Project Structure

```
IDX/
├── backend/
│   ├── __tests__/        # Jest + Supertest API tests
│   ├── middleware/       # request logger
│   ├── routes/           # properties routes
│   ├── db.js             # MySQL connection pool
│   └── index.js          # Express app + health check
├── frontend/
│   └── src/
│       ├── api/          # API client (fetch wrappers)
│       ├── components/   # reusable UI (cards, filters, pagination, map, gallery)
│       ├── hooks/        # useFavorites context
│       ├── pages/        # Listings, PropertyDetail, Favorites
│       └── utils/        # formatters
└── sql/                  # MySQL data dumps (not committed)
```

## Features

- Search and filter by city, ZIP, price range, beds, and baths
- Paginated results
- Property detail page: photo carousel, lightbox gallery, Google Map, open house schedule
- Favorites, persisted to `localStorage`
