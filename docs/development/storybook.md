# Storybook

Storybook shows every primitive of the web app (`apps/ui/src/components/ui`) on its own, in each of its looks and
states, so a change to a control can be seen and tried before it is approved. It uses the app's own stylesheet and
font, so a story looks as the control does in the app.

## Run it

From the repository root:

```sh
bun run storybook         # Storybook on http://localhost:6006
bun run build-storybook   # the static site, into apps/ui/storybook-static
```

The same two commands exist in `apps/ui`. No server and no database are needed: a story has no API behind it.

## Where stories live

A story file sits beside its component and is named after it: `Button/Button.stories.tsx`. Its `title` puts it in a
section of the sidebar.

| Section | What is in it |
| --- | --- |
| `UI` | One entry per folder of `src/components/ui`: every variant, size and state of the primitive. |
| `Core` | Composed pieces from `src/components/core` that are hard to reach in the app, such as the Battle.net buttons. |

What the stories share is in `apps/ui/src/lib/stories/`: sample names (`Sample.constants.ts`), the layout of a page of
examples (`Specimen.tsx`) and the slow action behind the pending stories (`PressDemo.*`). The frame round every
story (a query client and a router kept in memory) is in `apps/ui/.storybook/`.

## The rules

- **Every primitive has a story.** Each folder of `src/components/ui` has a `<Name>.stories.tsx`, and
  `src/components/ui/Stories.test.ts` fails when one is missing. A new variant, size or state gets an example in it.
- **Every story file exports `Default`**, the primitive as it is most often used. The rest are named for what they
  show. An `All variants` story lays every look side by side.
- **A story is written like a screen.** It uses the primitives: no raw `button` or `input`, no `className` on a
  primitive. The lint rules for screens apply to stories, and stories are typechecked.
- **Nothing leaves the page.** A story that needs an action uses `usePressDemo`: a real TanStack mutation with a
  timer where the request would be. A link goes to the router in memory.

## Pending states

`Button`, `LinkButton`, `Row`, `SegButton` and `Switch` show for themselves that their action is under way. Each has
four stories for it:

| Story | What the press starts | What to look for |
| --- | --- | --- |
| Pending: a slow mutation | A mutation that takes two seconds. | The brass spinner in the icon's place, the disabled look, the same width, a second press ignored. |
| Pending: done at once | A mutation that is done at once. | No spinner and no flicker. |
| Pending: a mutation that fails | A mutation that fails after two seconds. | The control comes back and can be pressed again. |
| Pending: a promise, no mutation | A promise the handler returns. | The same as the slow mutation. |

The line under each control says how many times its handler ran, so an ignored press can be counted.

## In CI and on the web

- The `storybook` job in `ci.yml` builds Storybook on every pull request and every push to `main`. A story that no
  longer builds fails it, and `merge-gate` waits for it.
- The job keeps the build as the artifact `storybook`. That artifact is the preview of a pull request: download it
  from the run's page, unpack it and serve the folder (`bunx serve <folder>`), or check the branch out and run
  `bun run storybook`.
- `storybook.yml` publishes the build of `main` with GitHub Pages, once Pages is switched on (see
  [the repository settings](../maintainers/repository-settings.md)). Pages holds one site per repository, so pull
  requests are not published there.

## See also

- [The web app](../../apps/ui/README.md)
- [Quality gates](quality-gates.md)
- [Look and feel](../agents/look-and-feel.md)
