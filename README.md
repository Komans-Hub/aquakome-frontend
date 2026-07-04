# Aquakome Frontend — Fish Traceability Platform MVP

React + Vite + Tailwind frontend for the Aquakome MVP.

This workspace contains the frontend application only. It is built to consume an API at `VITE_API_URL` and display batch traceability data, authentication, and public QR trace pages.

## Stack

- **Frontend:** React + Vite + Tailwind CSS
- **Routing:** React Router DOM
- **HTTP:** Axios
- **Styling:** Tailwind CSS

## Project structure

```
index.html
package.json
postcss.config.js
tailwind.config.js
vite.config.js
.env.example
src/
  App.jsx
  index.css
  main.jsx
  api/
    client.js
  components/
    Layout.jsx
    ProvenanceSeal.jsx
    StatusBadge.jsx
  context/
    AuthContext.jsx
  pages/
    BatchDetail.jsx
    Dashboard.jsx
    Login.jsx
    NewBatch.jsx
    Signup.jsx
    TracePage.jsx
```

## Key app areas

- `src/App.jsx` — main routes and application shell
- `src/main.jsx` — app bootstrap for Vite
- `src/api/client.js` — Axios API client configured with `VITE_API_URL`
- `src/context/AuthContext.jsx` — authentication state and protected route support
- `src/pages/` — page-level views for login, signup, dashboard, batch creation, batch detail, and public trace pages
- `src/components/` — shared UI pieces such as layout, status badges, and provenance seals

## Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

Then open `http://localhost:5173`.

### Environment variables

- `VITE_API_URL` — base URL for the backend API, e.g. `http://localhost:4000/api`

## Scripts

- `npm run dev` — start the local Vite dev server
- `npm run build` — build the production bundle
- `npm run preview` — preview the production build locally

## Notes

This repository currently contains only the frontend application. Backend services, database migrations, and deployment configuration are not included in this workspace.

