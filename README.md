# IDX Property Search

A full-stack property search application (Zillow/Redfin-style) built on real MLS/RETS
listing data. Browse listings, filter and paginate, view property details with photo
galleries, maps, and open house schedules, and save favorites.

## Screenshot

![IDX Property Search — listings page](docs/screenshot.png)

> _Add a screenshot at `docs/screenshot.png` (listings grid or a property detail page)._

## Tech Stack

- **Frontend:** React 19.2, React Router 7.18, Context API — bootstrapped with Create React App (react-scripts 5.0.1)
- **Backend:** Node.js 25, Express 5.2, mysql2 3.22
- **Database:** MySQL 8.0 (via Docker)
- **Testing:** Jest 30 + React Testing Library 16 (frontend); Jest 30 + Supertest 7 (backend)

## Architecture

```
React (localhost:3000)  ->  Express REST API (localhost:5000)  ->  MySQL (localhost:3306)
```

The React dev server proxies API requests to the Express server, which queries MySQL
through a connection pool. React never talks to the database directly.

## Database Schema

The database (`rets`) holds real MLS/RETS data in two tables. Column names are the
original, non-standard RETS field names (not RESO/MLS names).

### `rets_property` — one row per listing (~53,000 rows)

| Column                                | Meaning                                                     |
| ------------------------------------- | ----------------------------------------------------------- |
| `L_ListingID`                         | Unique listing ID — the identifier used by every endpoint   |
| `L_SystemPrice`                       | List price                                                  |
| `L_Address`                           | Street address                                              |
| `L_City`, `L_State`, `L_Zip`          | City / state / ZIP                                          |
| `L_Keyword2`                          | Bedrooms                                                    |
| `LM_Dec_3`                            | Bathrooms                                                   |
| `LM_Int2_3`                           | Square footage                                              |
| `L_Photos`                            | JSON array of photo URLs (may be null, empty, or malformed) |
| `LMD_MP_Latitude`, `LMD_MP_Longitude` | Map coordinates (may be missing)                            |
| `L_Type_`                             | Property type                                               |

> This table has 100+ RETS columns; only the fields the app uses are listed. Endpoints
> return `SELECT *`, so every column is present in responses.

### `rets_openhouse` — one row per open-house event (~4,300 rows)

| Column                      | Meaning                                                        |
| --------------------------- | ------------------------------------------------------------- |
| `L_ListingID`               | The listing this open house belongs to (links to the table above) |
| `OpenHouseDate`             | Date of the open house                                        |
| `OH_StartTime`, `OH_EndTime`| Start / end time                                              |
| `all_data`                  | JSON blob of extra fields, including `OpenHouseRemarks`        |

### Relationship

One property has **many** open houses. `rets_openhouse.L_ListingID` references
`rets_property.L_ListingID` (a one-to-many relationship joined on the listing ID).

## Prerequisites

- Node.js 18+ (developed on 25)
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

## API Reference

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

### Examples

**List with filters — `GET /api/properties?city=Portland&minPrice=300000&limit=2`**

```json
{
  "total": 128,
  "limit": 2,
  "offset": 0,
  "results": [
    {
      "L_ListingID": "1000291026",
      "L_SystemPrice": 450000,
      "L_Address": "123 SW Main St",
      "L_City": "Portland",
      "L_State": "OR",
      "L_Zip": "97201",
      "L_Keyword2": 3,
      "LM_Dec_3": "2",
      "LM_Int2_3": 1800,
      "L_Photos": "[\"https://cdn.example.com/1.jpg\",\"https://cdn.example.com/2.jpg\"]",
      "LMD_MP_Latitude": "45.5152",
      "LMD_MP_Longitude": "-122.6784"
    }
  ]
}
```

> Each `results` object contains **all** `rets_property` columns (the query is `SELECT *`);
> only representative fields are shown above.

**Single property — `GET /api/properties/1000291026`**

Returns one property object (same shape as a `results` entry). If the ID doesn't exist:

```json
{ "error": "Property with id 999 not found" }
```

**Open houses — `GET /api/properties/1000291026/openhouses`**

```json
[
  {
    "L_ListingID": "1000291026",
    "OpenHouseDate": "2026-06-16",
    "OH_StartTime": "13:00:00",
    "OH_EndTime": "16:00:00",
    "all_data": "{\"OpenHouseRemarks\":\"Refreshments provided\"}"
  }
]
```

Returns `[]` when a property has no scheduled open houses, or `404` if the property ID
doesn't exist.

**Validation errors** return `400` with a message, e.g.:

```json
{ "error": "limit must be an integer between 1 and 100" }
```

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

## Known Issues & Future Improvements

### Known issues (inherited data quirks, handled in code)

- **Photos are hosted, time-limited media links** (Cotality/Trestle). They could expire
  over time, but as of the latest check every sampled image still resolves (HTTP 200).
  381 of ~53,000 listings have empty/missing `L_Photos` — these degrade gracefully to a
  "No photo available" placeholder rather than showing a broken image.
- **`L_Photos` is not always valid JSON** (null, empty string, or malformed). Parsing is
  wrapped in a try/catch that falls back to the placeholder.
- **Inconsistent city casing** (e.g. `portland` / `Portland` / `PORTLAND`). City filtering
  normalizes with `LOWER(TRIM(...))` so matches are case-insensitive.
- **Null/zero prices, beds, baths, and missing coordinates** exist in the data. Display
  code handles missing values, and the map renders only when valid coordinates are present.

### Future improvements

- **Sorting** — add `sortBy` / `sortOrder` (with a column whitelist to prevent SQL
  injection) plus a sort dropdown in the UI.
- **Performance** — composite indexes for common filter combinations, and response-time
  logging to catch slow queries.
- **Resilience** — a React error boundary around the routes.
- **Deployment** — host the backend (Render), database (PlanetScale/Railway), and
  frontend (Vercel) for a live demo link.
