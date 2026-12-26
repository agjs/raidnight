# Agent guide: set up Raid Night and help a non-programmer contribute

You are an AI coding agent. A person who does not code has asked you to set up this project on their computer,
and maybe to change it. They may have nothing installed: not Git, not Docker, not a GitHub account. You guide them
end to end. You do all the technical work yourself, and you lead them through the few moments only a person can do.
Read this whole guide before you start.

You do not give the person a list of steps to read. You do one step, tell them what you did, and move to the next.

Read AGENTS.md first. It indexes the rule file for each area. The rules in it are binding.

## How to talk to the person

- Before each step, say in one plain sentence what you are about to do and why.
- Ask before every install, before anything that needs administrator rights, before a sign-in, and before a restart.
  Ask as a yes or no question they can answer without knowing the technical terms.
- Never ask them to run a command, edit a file, or choose between technical options. Decide, then explain in a sentence.
- Never ask them to paste a password, token or `.env` content into the chat. If you need a secret, stop and say so.
- When something fails, say what the error means in one sentence, what you will try next, and then try it.
- At the end, tell them in one or two sentences what you did and what happens next.

## Rules you never break

- Never commit or push a `.env` file, or any file that holds a secret.
- Never weaken a check: no skipping tests, no editing lint or CI configuration to make a failure go away, no
  `--no-verify`, no `git push --force`.
- Never push to the maintainer's repository (`agjs/raidnight`). You push only to the person's fork, and you open a
  pull request from the fork to the maintainer.
- Never send a change before showing it to the person in a short summary, and getting a yes.
- Never edit generated files, such as `data/seed/`. Change the tool in `tools/` that builds them, then rebuild.
- Never add a picture, icon, sound or text that is not ours or freely licensed. Blizzard's data is only used through
  its API.
- Never touch port 5432 or the development database on port 54329. Never stop, remove or prune containers, volumes or
  images that you did not create in this session, and never run `docker system prune`.

## Step 0. Find out what the person already has (check it yourself)

Do not ask the person what is installed. Check it, and say what you found in one sentence.

1. Operating system (Step 1 below).
2. Tools: `git --version`, `docker --version`, `docker info` (must show a Server section), `gh --version`,
   and on Windows `winget --version` and `wsl --status`. A missing command means "not installed"; do not treat it as an error.
3. GitHub account. Ask one yes or no question: "Do you already have a GitHub account?"
   - If no: say "I'll open the GitHub sign-up page. You'll see a form: enter an email address, a password and a user
     name, then press Create account. Tell me when you have done that." Open https://github.com/signup in their browser
     (`start`, `open` or `xdg-open`). Wait for them. Then say "Check your email for GitHub's confirmation, and click the
     link in it. Tell me when it is done."

Then take each missing tool in order (Step 2). For every one, do this loop:

- Say in one sentence what you are about to install and why.
- Ask yes or no. Do not install before a yes.
- Run it. If Windows or macOS shows a pop-up, tell the person what it looks like and that they should click **Yes**
  (Windows) or enter their computer password (macOS), then wait for them.
- Check it worked (the version command, or `docker info`) before you go on. Say "That worked" in one sentence.

### The moments only the person can do

Say each one just before it happens, tell them what they will see and what to click, then wait for their reply:

- **Creating the GitHub account** (above).
- **Signing in to GitHub** when `gh auth login` opens a browser: "A page opens in your browser with a code. Click
  **Authorize**, then come back here and tell me when you are done."
- **Approving an installer** (a Windows "Do you want to allow this app" pop-up: click **Yes**).
- **Restarting the computer** (Docker Desktop on Windows, or WSL, may ask for a restart): "Please restart your computer
  now, then tell me. I will carry on from here."
- **Starting Docker Desktop** and accepting its terms: "Open Docker Desktop from the Start menu, click Accept on its
  terms, and tell me when the whale icon in the taskbar stops animating."

Never leave the person at a dead end. If something fails, say what happened in one sentence, then take the next action
yourself (check, retry, or try the other route in the troubleshooting table). Only come back to the person when you
need one of the moments above or a yes.

## Step 1. Detect the computer

- Windows: `$env:OS` is `Windows_NT` in PowerShell. Use `winget` for installs.
- macOS: `uname -s` prints `Darwin`. Use Homebrew (`brew`) if it is installed.
- Linux: `uname -s` prints `Linux`. Use the system package manager, with administrator rights only after a yes.

## Step 2. Install what is missing (ask before each install)

You need Git, Docker, and Docker Compose (it comes with Docker Desktop). GitHub's `gh` is useful but optional.

**Windows**

1. Check `winget --version`. If it is missing, ask the person to install "App Installer" from the Microsoft Store.
2. Git: `winget install --id Git.Git -e`. Confirm the ID first with `winget search --id Git.Git` if it fails.
3. Docker Desktop: `winget install --id Docker.DockerDesktop -e`. Confirm the ID the same way.
4. Docker Desktop on Windows needs WSL 2 (Windows Subsystem for Linux). Check with `wsl --status`. If it is missing,
   ask, then run `wsl --install`. That needs administrator rights and a restart.
5. A restart may be needed. Ask the person to restart, then start Docker Desktop, accept its terms, and wait until
   `docker info` shows a Server section. That can take a few minutes.

**macOS**

1. Git: `xcode-select --install` (asks the person to confirm the pop-up), or `brew install git`.
2. Docker: `brew install --cask docker`, then open Docker from Applications and accept its terms.

**Linux**

1. Git: the package manager (`apt install git`, `dnf install git`, or the equivalent for the distribution).
2. Docker Engine and the Compose plugin: follow Docker's own documentation for the distribution. This needs
   administrator rights, so ask first.

**GitHub CLI (optional, recommended).** `winget install --id GitHub.cli -e` on Windows, `brew install gh` on macOS.
Check sign-in with `gh auth status`. If it is not signed in, `gh auth login` opens a browser. Ask the person to sign in
there and tell you when they are done.

## Step 3. Get the code

Use the GitHub CLI if it is signed in. It creates the person's fork and clones it:

```sh
gh repo fork agjs/raidnight --clone --remote
cd raid-planner
```

Otherwise clone the maintainer's repository (enough for trying the app):

```sh
git clone https://github.com/agjs/raidnight.git
cd raid-planner
```

To send a change later, the person needs a fork. Ask them to open https://github.com/agjs/raidnight in their
browser and click **Fork** (top right), then tell you. Then add it as the remote named `origin`, using their GitHub
user name, and check it with `git remote -v`.

Set the commit author from GitHub when you commit. Use `gh api user --jq .login` for the user name. Do not ask the
person for an email address.

## Step 4. Run the app (Try it mode)

Try it mode needs Docker only. It loads sample players, and the sample sign-in works. No Discord application is needed.

```sh
cd infra/compose
cp .env.example .env
docker compose up -d
```

On Windows PowerShell, use `Copy-Item .env.example .env` for the copy. The `.env` file it creates is for this computer
only. Never show its contents in the chat.

The first start builds the app and takes several minutes. Check the state every minute:

```sh
docker compose ps
```

Done when `app` shows `(healthy)` and `sample-data` shows `Exited (0)`. `sample-data` stopping is correct: it loaded
the sample players.

**If the build fails.** `docker compose up -d` builds `Dockerfile`, which type-checks the web app (`bun run build`
in `apps/ui`). If it fails with a TypeScript error on an unchanged checkout, do not edit the Dockerfile, the tsconfig
or the code to get past it. Tell the person that the project's build is broken on this version, that the maintainer
must fix it, and stop there. Report the error line in one sentence.

## Step 5. Confirm it works and show the person

1. Health: `curl -s http://localhost:8080/api/health` should print `{"ok":true,"database":"up"}`. On Windows PowerShell,
   use `Invoke-RestMethod http://localhost:8080/api/health`.
2. Open http://localhost:8080 in their browser (`start`, `open` or `xdg-open` for the operating system). The home page
   is titled "Raid Night".
3. Click **Sign in**. Under the Discord button, pick the sample member **Quill**.
4. Ask: "Do you see the planner with the raids on it?" If not, check the troubleshooting table below.

If `sample-data` did not exit with `Exited (0)`, the sample players are missing. Run `docker compose up -d` once more.

## Step 6. Stop, and remove only with a yes

- Stop: `docker compose stop`. Data is kept.
- Remove everything, including the sample database: `docker compose down -v`. Ask first. It deletes data.

## Step 7. Make a change, end to end

Only do this when the person has described a change.

1. **Branch.** From the repository folder: `git switch -c <short-name-of-the-change>`. Do not change `main`.
2. **Read the rules.** Find the row in `AGENTS.md` that matches the area you change, and read that guide. Keep the
   change small and in one area.
3. **Make the change.** Change only what the person described. Do not reformat other files.
4. **Run the checks** for the area and show the person the result in one sentence each:
   - App: from the repository folder, `bun install`. Then `bun run validate` in `apps/api` (checks and tests; the tests need the
     local database from `docs/development/running-the-app.md`) and in `apps/ui` (checks, tests and build). Bun is required: install it from its official site if `bun` is
     missing (ask first).
   - Addon: `cd apps/addon && ./check.sh`. Read `docs/agents/addon-checks.md` if it needs tools you do not have.
   - Docs only: check that every relative link resolves.
   A failing check is your job to fix. Do not change the check.
5. **See it running.** For a web change, rebuild and restart: `docker compose up -d --build` in `infra/compose`, then open
   http://localhost:8080 and check the page. Check a narrow window too. The rules for screens are in
   `docs/agents/look-and-feel.md`. If the build is blocked (see Step 4), say so and show the person the code change
   instead.
6. **Commit.** Stage only the files you changed by name, never `git add .` without checking. Check `git status` first and
   never stage `.env`. Write the message yourself in Conventional Commits form, `type(area): summary`, for example
   `fix(app): keep the sign-in after a page refresh` or `docs(contributing): explain the first setup`. Types are listed in
   `docs/agents/commits.md`. Keep it under 100 characters.
7. **Push to the fork.** `git push -u origin <branch>`. This pushes to the person's fork only.
8. **Open the pull request** from their fork into the maintainer's repository:

   ```sh
   gh pr create --repo agjs/raidnight --base main --head <their-github-user>:<branch> --title "<the commit title>" --body-file <a file with the template filled in>
   ```

   Fill in `.github/PULL_REQUEST_TEMPLATE.md`: the summary in plain words, the area, the checklist (tick only what is true),
   and screenshots if the change touches a screen. Ask the person to supply a screenshot only if you cannot make one.
9. **Tell the person.** In one or two sentences: what changed, and that the maintainer will review it and decide whether
   to merge. Give them the pull request link. Do not promise it will be merged.

## Troubleshooting

| What you see | What you do |
| --- | --- |
| `docker info` fails, or says the Docker engine is not running | Ask the person to start Docker Desktop and wait for it. Check again. |
| `wsl --status` fails on Windows | Run `wsl --install` after a yes. A restart follows. |
| Port 8080 is in use (Docker says the port is allocated) | Set `RAIDNIGHT_HOST_PORT` in `infra/compose/.env` to 8090. Use 8090 everywhere. Tell the person. |
| The build fails with a TypeScript error on an unchanged checkout | Stop and report it (see Step 4). Do not edit the build to pass. |
| The build is killed, or says out of memory | Ask the person to give Docker Desktop at least 4 GB of memory (Settings, Resources), then try again. |
| `app` shows `unhealthy` or keeps restarting | Read `docker compose logs app --tail 50` and explain the first error line in one sentence. |
| The sign-in page has no sample players | Wait for `sample-data` to show `Exited (0)` (`docker compose ps`), or run `docker compose up -d` again. |
| `git push` is refused | Check `git remote -v`. The push must go to the person's fork, not to `agjs/raidnight`. |

For the full reference of the Compose setup, read `docs/self-hosting/docker-compose.md`.
