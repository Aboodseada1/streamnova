# StreamNova

![StreamNova Banner](./banner-final.png)

A personal media library for browsing, playing and sharing video and image files. React single-page frontend, small PHP backend, dark UI.

![Library view](./2-library.png)

*Library view running locally with sample data (no real files).*

## What it does

- Grid and list views of a media folder, with search, sort and type filters
- Built-in video player and image viewer
- Upload (drag and drop), create folders, move and delete items
- Share links with an expiry, plus a screen to manage active shares

## Tech stack

| Layer | Tools |
|-------|-------|
| Frontend | React 19, TypeScript 5, Vite 6, Tailwind CSS 4, Zustand, Framer Motion |
| Backend | PHP (single `api.php` endpoint) |
| Build | `vite-plugin-singlefile` bundles the app into one HTML file |

## Requirements

- Node.js 18 or newer (developed on Node 22) and npm
- PHP 8.x on Nginx or Apache, only for the backend

## Setup

```bash
git clone https://github.com/Aboodseada1/streamnova.git
cd streamnova
npm install --legacy-peer-deps   # lucide-react 0.395 declares a React 18 peer range
npm run dev                      # http://localhost:5173
```

`npm install` without the flag fails with an `ERESOLVE` peer dependency error.

Without a PHP server the app calls `/api.php`, gets no JSON, and shows a small built-in demo library instead.

### Production build

```bash
npm run build
```

Copy the project to your PHP host and make `files/` and `shares.json` writable by the web server user only (for example `chown -R www-data files shares.json`, directories `755`, files `644`). Avoid `chmod 777`.

## Configuration

There are no environment variables and no secrets. The only setting is `API_BASE` (default `/api.php`) in `src/hooks/useApi.ts`.

## Backend note

The `api.php` in this repo is a minimal endpoint that returns sample library data and acknowledges write actions. Wire it to your own storage before using it for real files.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Vite dev server |
| `npm run build` | Type-check and production build |
| `npm run lint` | ESLint |
| `npm run preview` | Preview the production build |

## Tests

There is no automated test suite yet. `npm run build` type-checks the project.
