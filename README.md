# Mosaic Projects

A React project-management dashboard built with Vite and React Router. It includes a project list, project details, create/edit/delete forms, search, status filtering, sorting, and pagination.

The interface supports Bahasa Indonesia and English; use the language selector in the top bar to switch.

## Run locally

```sh
npm install
npm run dev
```

Use `npm run build` to create a production build and `npm run lint` to run ESLint.

## API

The demo loads sample records from JSONPlaceholder's `/posts` endpoint and uses its POST, PUT, and DELETE endpoints for CRUD requests. JSONPlaceholder is a mock API: successful mutations are reflected in the current browser session, but are not persisted by the service.

## Routes

- `/projects` — searchable, filterable, sortable, paginated project list
- `/projects/:projectId` — project details and edit actions
