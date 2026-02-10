# Client — Documentation

This document describes the purpose and structure of the `client` folder. It explains the main files and what each part of the code does. Keep this file short and focused on actionable information for a developer who needs to understand and modify the frontend.

- **Project root**: `client/`
  - A Vite + React TypeScript application using Tailwind CSS and `zod` for schema validation.

Files explained below are located in `client/` and `client/src/`.

---

`package.json`
- Purpose: declares app metadata, scripts and dependencies used by the client app.
- Key scripts:
  - `dev`: runs the development server (Vite).
  - `build`: compiles TypeScript project and builds production assets with Vite.
  - `lint`: runs ESLint over the codebase.
- Key dependencies: `react`, `react-dom`, `react-router-dom`, `zod`, `tailwindcss`, `vite`.

`index.html`
- Purpose: HTML entrypoint used by Vite. It mounts the React application on the `<div id="root"></div>` element and loads `src/main.tsx`.

`src/main.tsx`
- Purpose: application bootstrap. It imports global CSS (`index.css`) and renders the top-level `App` component using ReactDOM's `createRoot`.
- Important: this file runs in strict mode and is the correct place to add global providers (i18n, auth, theme) if needed.

`src/App.tsx`
- Purpose: top-level application component. It:
  - Sets up routing (`react-router-dom`) with three routes: `/`, `/login`, `/register`.
  - Renders a global navigation bar containing the logo, `Login` and `Registrarse` links.
  - Hosts the `Routes` component where `LoginPage` and `RegisterPage` are mounted.
  - Renders a footer with copyright text.
- Notes for maintainers:
  - The navbar logo is loaded from the `public` folder (`/Click-credit-logo.png`).
  - Styling heavily uses Tailwind utility classes and CSS variables defined elsewhere (`App.css` / `index.css`).

`src/pages/LoginPage.tsx`
- Purpose: provides the UI and client-side validation for the login form.
- Main behavior:
  - Uses `useState` to manage form fields and validation errors.
  - Uses `zod` to validate the `email` and `password` fields (email format and minimum password length).
  - On submit, if validation passes the file currently triggers a simulated success (`alert('Login OK (simulado)')`). Replace this with a real API call to authenticate.
- Structure:
  - Two-column responsive layout: a welcome `aside` (hidden on small screens) and the auth panel with the form.
  - Form elements use Tailwind classes (`input`, `btn-primary`, etc.) — these are defined in the project CSS.

`public/` (assets)
- Purpose: static assets served at the root path in production and dev. For example `Click-credit-logo.png` is referenced with `/Click-credit-logo.png` in `App.tsx`.

Useful next steps for documentation:
- Add a short note about local development (`npm install` then `npm run dev` inside `client`).
- Document Tailwind custom utilities and CSS variables in `src/index.css` or `src/App.css` if you plan to modify theme tokens.
- Add a section listing common tasks (run dev, build, run linter, change logo path).

---

If you want, I can expand each section with code snippets (file headers, export lists), or add a `CONTRIBUTING.md` with setup steps and debugging tips.


