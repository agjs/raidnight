# Security

## Reporting a vulnerability

Please do not open a public issue or pull request for a security problem.

Report it privately through a GitHub security advisory:
<https://github.com/agjs/raidnight/security/advisories/new>

Include what you found, the steps to reproduce it, and the version or commit you tested. You will get an
acknowledgement, and the maintainer will agree a fix and a disclosure date with you.

## Supported versions

Only the latest release, and the current `main` branch, receive fixes.

## Secrets

Keys and tokens (Discord, Blizzard, Warcraft Logs, OpenRouter, the database) are read from the environment and
must never be committed. The repository's secret scan (gitleaks, in CI) checks every push and pull request.
If you find a credential in the repository or its history, report it the same way.
