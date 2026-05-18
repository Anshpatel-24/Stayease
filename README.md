# StayEase

StayEase is a MERN stack house rental system consisting of a React frontend and an Express/MongoDB backend. The frontend is built with Vite, Tailwind CSS, React Router, and Axios. The backend uses Express, Mongoose, sessions, file upload handling, and user authentication routes.

## Repository Structure

- `backend/` - Express API server
  - `app.js` - main backend server entrypoint
  - `config/` - database, session, and upload config
  - `controllers/` - route handlers for auth, hosts, bookings, and listings
  - `middleware/` - reusable middleware such as auth checks
  - `models/` - Mongoose schemas for users, homes, and bookings
  - `routes/` - API routing modules
  - `uploads/` - static upload destination for images/files

- `frontend/` - React client application
  - `src/` - React components, pages, and app entrypoint
  - `public/` - public assets
  - `vite.config.js` - Vite config
  - `package.json` - frontend dependencies and scripts

## Prerequisites

- Node.js (version 18+ recommended)
- npm or yarn
- MongoDB instance running locally or remotely

## Environment Setup

### Backend

1. Create a `.env` file in `backend/`.
2. Add the MongoDB connection string:

```env
DBPath=mongodb://localhost:27017/stayease
PORT=8000
```

3. If you run MongoDB on a different host/port or require authentication, update `DBPath` accordingly.

### Frontend

The frontend does not require any additional environment variables by default. It expects the backend API to be accessible at `http://localhost:8000` and is configured to allow CORS from `http://localhost:3000`.

## Install Dependencies

From the repository root, install both backend and frontend dependencies separately.

```bash
cd backend
npm install

cd ../frontend
npm install
```

## Run the App

### Backend

```bash
cd backend
npm run dev
```

The backend listens on `http://localhost:8000` by default.

### Frontend

```bash
cd frontend
npm run dev
```

The frontend will start with Vite, typically on `http://localhost:5173`.

## Notes

- Uploaded files are served from the backend `uploads/` folder via `/uploads`.
- Sessions are stored in MongoDB using `connect-mongo`.
- CORS is configured in `backend/app.js` to allow requests from the React app origin.

## Development Workflow

1. Start MongoDB.
2. Run the backend with `npm run dev` in `backend/`.
3. Run the frontend with `npm run dev` in `frontend/`.
4. Open the Vite URL shown in the terminal to use the app.

## Useful Scripts

### Backend

- `npm run dev` - start the backend with `nodemon`

### Frontend

- `npm run dev` - start development server
- `npm run build` - build the production bundle
- `npm run preview` - preview the production build
- `npm run lint` - run ESLint checks

## Contact

If you want to customize the app further, inspect `backend/app.js` for API routing and `frontend/src/` for page/component structure.
