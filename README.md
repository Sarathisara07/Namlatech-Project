# StayFinder - Hotel List Page CRUD Application

A full-stack Hotel Listing CRUD application built with React (Vite), Redux Toolkit, Node.js, Express, and MySQL (using SQL queries with `mysql2`).

## Demo

[Watch the demo video](<./DEMO VIDEO/Demo Video.mp4>)

## Features

- **Hotel List Page**: Responsive card layout showing hotel image, title, price, and description snippet.
- **Search & Filters**: Search hotels by title and filter by minimum and maximum price.
- **Pagination**: Offset and limit pagination backed by PostgreSQL queries.
- **Reusable Add/Edit Form**: Single form component for adding and editing hotels with image upload preview and validation.
- **Delete with Popup**: Deletes hotel records along with local image files and shows a confirmation/success popup.
- **Hotel Detail Page & Map**: Displays full hotel details and location on an interactive OpenStreetMap using Leaflet and Geolocation API.
- **SEO & Accessibility**: Dynamic `<Helmet>` page titles/meta descriptions and image `alt` attributes.

## Tech Stack

- **Frontend**: React.js (Vite), Redux Toolkit, React Router DOM, Axios, React Helmet Async, Leaflet, CSS
- **Backend**: Node.js, Express.js, MySQL (`mysql2`), Multer, CORS, dotenv

## Project Structure

```text
NAMLATECH PROJECT/
├── backend/
│   ├── config/db.js
│   ├── controllers/hotelController.js
│   ├── middleware/upload.js
│   ├── routes/hotelRoutes.js
│   ├── uploads/
│   ├── .env
│   ├── .env.example
│   ├── database.sql
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Footer.jsx
│   │   │   ├── HotelCard.jsx
│   │   │   ├── HotelForm.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── Pagination.jsx
│   │   │   └── PopupModal.jsx
│   │   ├── pages/
│   │   │   ├── HotelDetailPage.jsx
│   │   │   ├── HotelFormPage.jsx
│   │   │   └── HotelListPage.jsx
│   │   ├── redux/
│   │   │   ├── hotelSlice.js
│   │   │   └── store.js
│   │   ├── services/api.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Setup Instructions

### 1. Database Setup (MySQL)

1. Make sure MySQL is installed and running.
2. Update `backend/.env` with your MySQL credentials (use `backend/.env.example` as a guide):
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_password_here
   DB_NAME=hotel_db
   ```
3. Run `backend/database.sql` in MySQL to create the database and `hotels` table. The backend also creates them automatically when it starts.

### 2. Run the Backend

```bash
cd backend
npm install
npm run dev
```

Backend runs on `http://localhost:5000`.

### 3. Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

## Backend API Endpoints

- `POST /api/hotels` — Create a new hotel (`multipart/form-data` with `image`, `title`, `description`, `latitude`, `longitude`, `price`)
- `GET /api/hotels` — Get hotels with optional query params: `search`, `minPrice`, `maxPrice`, `limit`, `offset`
- `GET /api/hotels/:id` — Get a single hotel by ID
- `PUT /api/hotels/:id` — Update an existing hotel by ID (image optional)
- `DELETE /api/hotels/:id` — Delete a hotel by ID and remove its stored image file
