# Repository settings checklist

The repository's settings are not in the code. Set them by hand in GitHub, in this order. Each item says where to click
(Settings, then the section named). Items marked **decide** need a choice first.

## General

1. **Features**: keep Issues on. Turn Wiki and Discussions off unless they are used.
2. **Pull requests**: allow **squash merging only**. Untick merge commits and rebase merging.
   Default the squash commit message to **pull request title**.
3. **Pull requests**: tick **Automatically delete head branches**.
4. **Pull requests**: tick **Allow auto-merge** only if you want it. It is off by default.

Also under General, **Social preview**: upload `docs/assets/social-preview.png`.

## Collaborators and access

5. **Collaborators**: the maintainer's account is the only account with write access. Add nobody else unless the
   repository needs a second maintainer (**decide**).
6. **Forking**: leave forks allowed (the default) unless you want to block them (**decide**).

## Rulesets

Settings, then **Rules**, then **Rulesets**, then **New branch ruleset**.

7. **Ruleset `main`**, target: the default branch.
   - Restrict deletions; block force pushes.
   - Require a pull request before merging. Required approvals: 1. **Decide:** a sole maintainer cannot approve their own
     pull request, so either add the maintainer as a bypass actor for pull requests, or set approvals to 0 and rely on the
     code-owners review (see 8). Record the choice here.
   - Require review from Code Owners (`.github/CODEOWNERS`).
   - Require conversation resolution before merging.
   - Require linear history.
   - Require status checks to pass, and require branches to be up to date. The only required check is `merge-gate`
     (the job in `ci.yml`). It fails when any other job of `ci.yml` fails, so the rest need not be listed. Its exact
     name is in `.github/desired-repo-settings.json`.
   - **Decide:** require signed commits.
8. **Ruleset `tags`**, target: tags, patterns `v*.*.*` and `addon-v*.*.*`.
   - Restrict updates and deletions; block force pushes.
   - Restrict creations to the maintainer for `addon-v*.*.*` only. `v*.*.*` tags are created by the `release`
     workflow, which runs only on `main`.

## Environments

Settings, then **Environments**.

9. **Create the environment `publish`**.
   - Deployment branches and tags: **selected tags** only, `addon-v*.*.*`.
   - Required reviewers: the maintainer. Tick **Prevent self-review** only if a second reviewer exists; otherwise leave it off, or the maintainer cannot approve their own release.
10. **In the `publish` environment, add the environment secret `CF_API_KEY`** (CurseForge) and the environment variable
    `CURSEFORGE_PROJECT_ID`. Delete any repository-level copies of these. They are needed only for the addon release.

11. **Create the environment `production`**, used by the `release` workflow on every merge to `main`.
    - Deployment branches and tags: **selected branches** only, `main`.
    - No required reviewers: merging the pull request is the approval.
    - Optional, to deploy as well: variables `DEPLOY_REPOSITORY` and `DEPLOY_FILE`, secret `DEPLOY_REPO_KEY`
      (see the self-hosting guide, Releases).

## Actions

Settings, then **Actions**, then **General**.

11. **Actions permissions**: allow **select actions**. Allow GitHub's own actions, plus these verified creators:
    `oven-sh/setup-bun`, `docker/*`, `google/osv-scanner-action`, `github/codeql-action`, `ossf/scorecard-action`,
    `actions/attest-build-provenance`, `actions/dependency-review-action`, `actions/upload-artifact`.
    The Pages actions (`actions/upload-pages-artifact`, `actions/deploy-pages`) are GitHub's own.
12. Tick **Require actions to be pinned to a full-length commit SHA** (the workflows are already pinned).
13. **Fork pull request workflows**: **Require approval for all outside collaborators**. Leave "Send write tokens" and secrets for forks off.
14. **Workflow permissions**: **Read repository contents** by default. Leave **Allow GitHub Actions to create and approve pull requests** off.

## Security

Settings, then **Advanced Security** (or **Code security**).

15. **Secret scanning**: enable. Then enable **Push protection**.
16. **Private vulnerability reporting**: enable. `SECURITY.md` points reporters at it.
17. **Dependabot alerts**: enable. **Dependabot security updates**: enable.
    Version updates come from `.github/dependabot.yml`; nothing to click.
18. **Code scanning (CodeQL)**: the `codeql` job in `ci.yml` uploads results here. Nothing to enable beyond the default
    setup being off: the workflow does the scan.

## Packages

19. **GHCR package `raidnight`**, once the first release is pushed: under the package settings, link it to this
    repository and set its visibility. **Decide:** public (anyone can pull the image; the deploy overlay needs no pull secret) or private.
    Public is what a self-hosting reader needs.

## Pages

20. **Pages**, **Build and deployment**, **Source**: choose **GitHub Actions**. `storybook.yml` then publishes
    Storybook (the web app's primitives) from every push to `main`. Until this is set the workflow builds Storybook
    and skips the deployment. GitHub creates the environment `github-pages` by itself; leave its rule that only the
    default branch deploys. A site on Pages is public even when the repository is private (**decide**).

## After the first run

21. Open one pull request with a Conventional Commits title. Confirm `merge-gate` appears in the picker, then select it in
    the `main` ruleset (item 7). The jobs it waits for are listed in `ci.yml`.
22. Check the `secrets` job log: it must pass the gitleaks version and checksum step. If the checksum fails, check the
    value in `.github/workflows/ci.yml` against the release's published archive, then fix it.
23. The Postgres service image in `ci.yml` is pinned by digest. When `postgres:17-alpine` moves, update the digest in
    `ci.yml` and in `infra/compose/compose.yaml` (the same image), and check the `server` job after the change.

## Deliberately not in the checklist

- Changing the repository's visibility, its history or its remote is a separate decision. Make it before publishing.
