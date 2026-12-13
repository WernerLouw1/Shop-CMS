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

The product portal starts without AWS. The retail metrics scripts in the next section need a local AWS profile.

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
| `pnpm aws:create-table` | Create the real metrics table and enable TTL |
| `pnpm aws:seed`        | Write 30 fictional sales points and one inventory snapshot |
| `pnpm aws:query`       | Read the latest metrics with a DynamoDB query |
| `pnpm aws:deploy-writer` | Deploy the Lambda writer and one-minute schedule |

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

## Retail metrics table

The scripts call DynamoDB with the AWS SDK credential chain. They do not embed access keys. Copy `.env.example` to `.env` and set `AWS_PROFILE` and `AWS_REGION`. `.env` is gitignored.

The profile needs these actions on `arn:aws:dynamodb:REGION:ACCOUNT:table/retail-dashboard-metrics` only:

- `dynamodb:CreateTable`
- `dynamodb:DescribeTable`
- `dynamodb:UpdateTimeToLive`
- `dynamodb:DescribeTimeToLive`
- `dynamodb:PutItem`
- `dynamodb:BatchWriteItem`
- `dynamodb:Query`

Run `pnpm aws:create-table`, then `pnpm aws:seed`, then `pnpm aws:query`. The query reads by partition key and sort key. It does not scan the table.

`pnpm dev` and `pnpm preview` serve `GET /api/dashboard/metrics` on the same origin. The handler reads this table with the credential chain. The browser does not receive AWS credentials. A failed read stays an error.

`pnpm aws:deploy-writer` creates the Lambda writer, its role, the scheduler role, and the one-minute EventBridge schedule. Each run writes three sales rows, twenty seconds apart. When the UTC minute is a multiple of 5, that run also writes three inventory rows. The schedule keeps invoking the function while it is enabled, including when the site is closed.

To pause it, open Amazon EventBridge in the same region, choose Schedules, open `retail-metrics-every-minute`, and choose Disable. Choose Enable to start it again.

To remove the AWS resources, run these commands with the profile and region from `.env`, in this order:

```bash
aws scheduler delete-schedule --name retail-metrics-every-minute
aws iam delete-role-policy --role-name retail-metrics-scheduler-role --policy-name invoke-writer
aws iam delete-role --role-name retail-metrics-scheduler-role
aws lambda delete-function --function-name retail-metrics-generator
aws iam delete-role-policy --role-name retail-metrics-generator-role --policy-name write-metrics
aws iam delete-role --role-name retail-metrics-generator-role
aws dynamodb delete-table --table-name retail-dashboard-metrics
```
