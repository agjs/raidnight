# Security

How to report a vulnerability in Raid Night, and which versions receive fixes.

## Reporting a vulnerability

Do not open a public issue or pull request for a security problem. Report it privately through a GitHub security
advisory:

<https://github.com/agjs/raidnight/security/advisories/new>

Include what you found, the steps to reproduce it, and the version or commit you tested. The maintainer will
acknowledge the report, then agree a fix and a disclosure date with you.

## Supported versions

| Version | Receives fixes |
| --- | --- |
| The latest release | Yes |
| The current `main` branch | Yes |
| Older releases | No |

## Secrets

Keys and tokens (Discord, Battle.net, Warcraft Logs, OpenRouter, the database) are read from the environment and
must never be committed. A secret scan (gitleaks) checks every push and pull request in CI, and the pre-push hook
runs the same scan locally.

If you find a credential in the repository or its history, report it the same way as a vulnerability.
