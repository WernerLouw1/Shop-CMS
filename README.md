# Product Management Portal

A small retail product management portal built with React, TypeScript, Tailwind CSS, React Hook Form, Zod, and Storybook.

## Requirements

- macOS, Linux, or Windows
- Node.js 22 or later
- pnpm 10 or later

The required versions are also recorded in `.mise.toml` for developers using [mise](https://mise.jdx.dev/).

## Run locally on macOS

1. Install Node.js and pnpm. With Homebrew:

   ```bash
   brew install node pnpm
   ```

2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Start the application:

   ```bash
   pnpm dev
   ```

4. Open [http://localhost:5173](http://localhost:5173).

No environment variables, external services, database, or `.figma` directory are required.

## Available commands

| Command                | Purpose                                   |
| ---------------------- | ----------------------------------------- |
| `pnpm dev`             | Start the local Vite development server   |
| `pnpm build`           | Create a production build in `dist/`      |
| `pnpm preview`         | Preview the production build on port 4173 |
| `pnpm typecheck`       | Run strict TypeScript checks              |
| `pnpm lint`            | Run ESLint                                |
| `pnpm test`            | Run component unit tests                  |
| `pnpm commit`          | Choose a commit type, then commit         |
| `pnpm storybook`       | Start Storybook on port 6006              |
| `pnpm build-storybook` | Build a static Storybook                  |
| `pnpm format`          | Format the source with oxfmt              |

`pnpm commit` asks for a conventional commit type, then creates the commit. Typecheck, ESLint, and unit tests run first and block the commit if any of them fail. The same checks run for `git commit`.

## Project structure

```text
src/
  app/
    App.tsx
    routes.tsx
    root-layout.tsx
    products-context.tsx
  components/
    atoms/
    molecules/
    organisms/
  pages/
    dashboard/
    products/
  data.ts
  index.css
  main.tsx
  types.ts
```

Reusable components follow Atomic Design. Complex organisms separate functional logic, presentation, types, messages, tests, stories, and component-specific partials.

## Application routes

| Route                       | Screen                               |
| --------------------------- | ------------------------------------ |
| `/dashboard`                | Product dashboard                    |
| `/products`                 | Searchable and sortable product list |
| `/products/new`             | Create product                       |
| `/products/:productId/edit` | Edit product                         |

React Router uses its data-router API. `src/app/App.tsx` only mounts `RouterProvider`; page composition belongs in `src/pages`, while the reusable application shell and shared mock product state belong in `src/app`.
