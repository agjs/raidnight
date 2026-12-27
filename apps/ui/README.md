# Web app

The site players and leaders open in a browser: raids, line-ups, loot, communities and settings.

| At a glance  |                                                                                          |
| ------------ | ---------------------------------------------------------------------------------------- |
| **Build**    | [Vite](https://vite.dev) 7, TypeScript                                                   |
| **UI**       | [React](https://react.dev) 19, React Router 7, [Tailwind CSS](https://tailwindcss.com) 4 |
| **Data**     | TanStack Query over a typed client generated from the server's OpenAPI document          |
| **Dev port** | 5173. Requests to `/api` are proxied to the server on port 3000.                         |

The web app always talks to a real server. There is no sample-data mode: run the server on the seeded local
database, or use Docker Compose.

## Layout

| Path                    | What it holds                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------------- |
| `src/app/`              | The entry point, the providers, the routes and the route guards.                                |
| `src/features/`         | One folder per area of the product: `raid`, `lead`, `communities`, `you` and others.            |
| `src/components/ui/`    | The interface primitives: `Button`, `Field`, `Select`, `Dialog`, `Table`, `Toolbar` and others. |
| `src/components/core/`  | Shared pieces built from the primitives: the app shell, page heading, profile, player list.     |
| `src/lib/api/`          | The typed API client. `schema.d.ts` is generated and never edited by hand.                      |
| `src/lib/`              | Shared helpers by topic: `time`, `format`, `raid`, `loot`, `session` and others.                |
| `src/assets/css/`       | `tailwind.css`: the one stylesheet and the theme.                                               |
| `public/`               | The painted art the app shows: page headings, profile covers, icon sheets.                      |
| `scripts/codegen/`      | Generates `src/lib/api/schema.d.ts` from the server's OpenAPI document.                         |
| `scripts/smoke-http.ts` | An end-to-end check against a running server.                                                   |
| `policy/`               | The locked lint baseline. The lint configuration may not become weaker than it.                 |

## Conventions

The lint configuration enforces each of these, so a change that breaks one does not pass the gate.

- **Styling is Tailwind 4 classes.** `src/assets/css/tailwind.css` holds the theme. There is no other CSS.
- **Primitives are closed.** A primitive in `src/components/ui/` has a fixed set of variants and sizes. It takes no
  `className` and no `style`: pick a variant, and let the parent place it.
- **Raw controls live in one place.** `button`, `input`, `select` and similar elements are written only in
  `src/components/ui/`. Everything else uses a primitive.
- **The API client is generated.** Features call the client in `src/lib/api/` directly. After a server route or
  schema changes, run `bun run generate:api`.

### Files in a feature

A feature folder is `src/features/<feature>/`. Its files are named `<Feature>[.<part>].<role>.ts`, and each
component has its own folder under `components/`.

| File                      | What it holds                                            |
| ------------------------- | -------------------------------------------------------- |
| `<Feature>.queries.ts`    | The reads, as TanStack Query hooks.                      |
| `<Feature>.mutations.ts`  | The writes, as TanStack Query hooks.                     |
| `<Feature>.utils.ts`      | Pure helpers, with a `.test.ts` beside them.             |
| `<Feature>.types.ts`      | Types.                                                   |
| `<Feature>.constants.ts`  | Literal values.                                          |
| `components/<Component>/` | `<Component>.tsx`, its types, constants, hooks and test. |

## Commands

Run these from `apps/ui`, or from the repository root with `bun run --cwd apps/ui <command>`. The root
`package.json` has shortcuts for some of them: `bun run dev:web`, `bun run build`, `bun run smoke`,
`bun run storybook` and `bun run build-storybook`.

| Command                              | What it does                                                               |
| ------------------------------------ | -------------------------------------------------------------------------- |
| `bun run dev`                        | Starts the web app on port 5173.                                           |
| `bun run build`                      | Typechecks, then builds into `dist/`, which the server serves.             |
| `bun run preview`                    | Serves the built app on port 4173.                                         |
| `bun run generate:api`               | Regenerates the typed API client's schema.                                 |
| `bun run generate:api:check`         | Fails when the generated schema is out of date.                            |
| `bun run lint:fix`, `bun run format` | Fix what Oxlint, ESLint and Prettier can fix.                              |
| `bun run check`                      | Oxlint, ESLint, lint-meta, Prettier, typecheck (twice), knip.              |
| `bun run test`                       | The unit and component tests under `src/`.                                 |
| `bun run smoke`                      | The end-to-end check. It needs a running server on a fresh dev seed.       |
| `bun run validate`                   | `generate:api:check`, `check`, `test`, then `build`. This is the web gate. |
| `bun run storybook`                  | Storybook on port 6006: every primitive on its own.                        |
| `bun run build-storybook`            | Builds Storybook into `storybook-static/`. CI runs it.                     |

## How it is gated

`bun run validate` must pass before a change is done, and CI runs it as the `web` job. Check any change to a screen
in a real browser too, including a phone-sized view. Tests sit beside the file they cover.

## Storybook

`bun run storybook` opens every primitive of `src/components/ui` on its own, at http://localhost:6006, with the
app's stylesheet and font. Use it to see and try a change to a control before it is approved.

- A story file sits beside its component: `Button/Button.stories.tsx`. Every primitive folder has one, and
  `src/components/ui/Stories.test.ts` fails when one is missing.
- Every story file exports `Default`. A new variant, size or state gets an example in the `All variants` story.
- A story is written like a screen: the primitives only, no raw `button` or `input`. Stories are linted and
  typechecked with the rest of `src/`.
- `Button`, `LinkButton`, `Row`, `SegButton` and `Switch` have `Pending` stories whose press starts a real mutation
  of two seconds, so the spinner and the disabled look can be watched.

[Storybook](../../docs/development/storybook.md) has the whole of it, with CI and the published site.

## See also

- [Running the app locally](../../docs/development/running-the-app.md)
- [Look and feel](../../docs/agents/look-and-feel.md) and [the actions toolbar](../../docs/agents/toolbar.md)
- [Storybook](../../docs/development/storybook.md)
- [Testing](../../docs/development/testing.md) and [quality gates](../../docs/development/quality-gates.md)
- [How the planner works](../../docs/product/design.md)
