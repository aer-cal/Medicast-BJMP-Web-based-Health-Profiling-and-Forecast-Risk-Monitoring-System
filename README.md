# Medicast: BJMP Web-based Health Profiling and Forecast Risk Monitoring System

Medicast BJMP is a web-based health profiling and forecast risk monitoring system designed to support BJMP health services with centralized profiling, monitoring, and forecast-based risk tracking. It helps organize patient and facility health data, supports day-to-day clinical workflows, and provides a split frontend-backend architecture for easier development and maintenance.

This repository contains two separate application layers:

- `laravel-back/` for the backend API and server-side application
- `react-front/` for the React-based frontend client

## Project Structure

- `laravel-back/` - Laravel 12 backend, authentication, models, services, and API routes
- `react-front/` - React frontend for the user interface and client-side flows
- `tests/` - shared blackbox test assets and Postman collections

## Requirements

- PHP 8.2 or later
- Composer
- Node.js and npm
- A database supported by Laravel

## Backend Setup

From `laravel-back/`:

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
```

To run the backend and related development processes:

```bash
composer run dev
```

Useful backend commands:

- `php artisan serve` - run the Laravel HTTP server
- `php artisan test` - run backend tests
- `npm run dev` - build frontend assets with Vite inside the Laravel app

## Frontend Setup

From `react-front/`:

```bash
npm install
npm start
```

Build the React app for production with:

```bash
npm run build
```

## Development Notes

- The React app is configured to proxy API requests to `http://localhost:8000`.
- Start the backend before using the frontend so API requests resolve correctly.
- The repository currently uses separate frontend and backend folders instead of a single merged app.

## License

This project is currently distributed under the terms used by the included application code and dependencies.
