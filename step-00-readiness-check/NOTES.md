# Step 00: Readiness check notes

Done when I have passed all 7 checks and documented them here.

## Tool versions

Checked on 2026-12-09, on Windows 10 in PowerShell.

| Tool | Version |
| --- | --- |
| Node.js | v26.13.0 (meets "24.22.1 or later") |
| npm | 11.20.0 |
| Git | 2.39.0.windows.2 |
| Wrangler (`npx wrangler --version`) | 4.172.1 |

## The seven checks

| Check | Passed? | What I read |
| --- | --- | --- |
| 1. Git and GitHub | Yes, when this file is committed, tagged `step-00-done` and pushed in GitHub Desktop | Nothing |
| 2. The terminal | Yes, on the second try. I didn't know why a new PowerShell window doesn't see `$env:STOCKROOM_ENV` | [Field guide F0, Keys on your computer](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/field-guide-connectors/#f0-keys-on-your-computer) |
| 3. Reading TypeScript | Yes | Nothing |
| 4. HTTP, JSON and APIs | Yes (with a hint to find `default_branch`) | Nothing |
| 5. SQL basics | Yes (with a hint that `GROUP BY` folds the rows into one) | Nothing |
| 6. Keeping secrets safe | Yes | Nothing |
| 7. Working with Claude in a Claude project | Yes. The thread runs in auto mode, and my rules in `.claude/settings.local.json` block Claude from `git commit`, `git tag`, `git push` and reading `.dev.vars`, and make it ask before `npm install`, `wrangler deploy` and `wrangler secret put` | Nothing |

## Reflection

- **What I learned:** I have learned to read TypeScript, call an API and use terminal commands.
- **What was hard, and how I got past it:** Terminal commands and TypeScript were difficult. Also I didn't know why a new window lost STOCKROOM_ENV, so I read F0 and explained it back in my own words.
- **What I will learn next on my own:** I will read the TypeScript lessons and then start the next steps.
